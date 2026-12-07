#!/usr/bin/env node
// Lote OFFLINE das normas próprias (docs/normas-proprias.md): para cada exame do manifesto
// (tools/normas_selecao.py), baixa o T1 do S3 público, mede com o SynthSeg do app
// (tools/synthseg_node.mjs: bloco 128³, sobreposição 64, espelhamento E/D, volume suave) e o VIC
// do app (conformação do NiiVue vendorizado + lib/icv.js), grava só os números e APAGA a imagem.
// Nada disso roda no app; nenhuma imagem fica guardada. Entradas com "arquivo" (exames locais,
// tools/normas_local.py) são lidas no lugar, sem download, e nunca apagadas.
//
//   NODE_PATH=<node_modules com @tensorflow/tfjs-node@4.22.0> \
//   node tools/normas_lote.mjs manifesto.json <pasta de saída> [--previos <pasta>] [--t1 <pasta>] [--fatia k/n]
//
//   --previos: resultados antigos do tools/lote_synthseg_node.mjs (mesmo SynthSeg), por id sem o
//              prefixo da base — reaproveita os volumes e só mede o VIC;
//   --t1:      pasta com T1 já baixados (<id sem prefixo>_T1w.nii.gz), usados antes do download;
//   --fatia k/n: só os exames de posição ≡ k (mod n) — n processos em paralelo, sem colisão;
//   --jsonl <pasta>: além do <id>.json, acrescenta uma linha compacta por exame (volumes suaves,
//              VIC e metadados) em <pasta>/resultados_f<k>de<n>.jsonl. Esses arquivos são o
//              registro DURÁVEL (versione-os): a retomada considera feito o que já está neles,
//              mesmo numa máquina nova sem a pasta de saída. Falhas vão para <saída>/erros.jsonl.
//   --qc:      mede também, em cada exame, o que o app mostra como QC: o índice de confiança
//              interno por grupo tecidual (lib/segqc.js) e o nível de qualidade da entrada com o
//              contraste tecidual (lib/quality.js). Usado no lote de teste-reteste e de QC.
//   --ambos:   grava os dois volumes suaves: `soft` (3 maiores posteriores por voxel, o das normas
//              em uso) e `softExato` (registro por classes candidatas, a conta do --vol oficial), e
//              as medidas de qualidade da imagem (`iqm`). Com --ambos, só conta como feito o
//              registro que já tem `softExato`.
//   --dkt:     mede também a parcelação cortical DKT (FastSurferCNN restrito à fita cortical, com
//              o córtex suave redistribuído entre as parcelas) e a espessura por parcela, como o
//              app com o passo DKT (tools/fastsurfer_node.mjs). Grava `parcelas` (rígido e
//              principal por parcela, mm³), `espessura` (por parcela: média, mediana e DP em mm,
//              voxels e área da superfície média em mm²), `fusao`, e em `dkt` a versão do app, o
//              resumo dos pesos da rede, os extremos da escala de intensidade e se a conformação
//              do NiiVue foi igual à do porte (lib/conform.js). Cerca de 2 min a mais por exame.
//              Com --dkt, só conta como feito o registro que já tem `parcelas`.
//   --cerebnet: mede também a subsegmentação lobular do cerebelo pelo CerebNet, como o app com o
//              passo do cerebelo (tools/cerebnet_node.mjs): SynthSeg na grade conformada do
//              NiiVue, recorte pelo cerebelo do SynthSeg, três vistas, volume com correção de
//              volume parcial. Grava `cerebelo`: volume (mm³) e voxels de cada uma das 27
//              estruturas e dos três agregados, o canto do recorte, as contagens e o resumo dos
//              pesos. Cerca de 1 min a mais por exame. Não combina com --dkt nem com --previos.
//              Com --cerebnet, só conta como feito o registro que já tem `cerebelo`.
// Teste de robustez: uma entrada do manifesto com `degradacao: { tipo, nivel }` (tools/degradar.mjs)
// tem a imagem degradada depois do download e antes de qualquer medida; o campo vai para o registro.
// Campos extras do manifesto (sessao, run, condicao, nota_qualidade…) são copiados para o registro.
// O download vai 3 exames à frente (curl, respeita o proxy do ambiente). Pode parar e retomar.
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { spawn } from 'node:child_process'
import { carregarSynthSeg, segmentar, lerNifti, RAIZ } from './synthseg_node.mjs'
import { degradar } from './degradar.mjs'
import { writeNifti } from '../lib/nifti-writer.js'
import { VERSION } from '../lib/versao.js'

const args = process.argv.slice(2)
const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : null }
const PREVIOS = opt('--previos'); const T1LOCAL = opt('--t1')
const [FK, FN] = (opt('--fatia') || '0/1').split('/').map(Number)
const JSONL = opt('--jsonl')
const QC = (() => { const i = args.indexOf('--qc'); if (i < 0) return false; args.splice(i, 1); return true })()
const AMBOS = (() => { const i = args.indexOf('--ambos'); if (i < 0) return false; args.splice(i, 1); return true })()
const DKT = (() => { const i = args.indexOf('--dkt'); if (i < 0) return false; args.splice(i, 1); return true })()
const CEREB = (() => { const i = args.indexOf('--cerebnet'); if (i < 0) return false; args.splice(i, 1); return true })()
const feito = (o) => !!(o && o.soft && (!AMBOS || o.softExato) && (!DKT || o.parcelas) && (!CEREB || o.cerebelo))
const [MAN, RES] = args
if (!MAN || !RES) { console.error('uso: node tools/normas_lote.mjs manifesto.json <saída> [--previos dir] [--t1 dir]'); process.exit(2) }
fs.mkdirSync(RES, { recursive: true })
const TMP = path.join(RES, '.t1'); fs.mkdirSync(TMP, { recursive: true })
const man = JSON.parse(fs.readFileSync(MAN, 'utf8'))
const curto = (e) => e.id.slice(e.base.length + 1)

const pesos = crypto.createHash('sha256')
for (const f of fs.readdirSync(path.join(RAIZ, 'models/synthseg1')).sort()) pesos.update(fs.readFileSync(path.join(RAIZ, 'models/synthseg1', f)))
const SHA_PESOS = pesos.digest('hex')

function baixar (url, dest) {
  return new Promise((resolve, reject) => {
    const tmp = dest + '.part'
    const p = spawn('curl', ['-sSfL', '--retry', '4', '--retry-delay', '5', '-o', tmp, url], { stdio: ['ignore', 'ignore', 'pipe'] })
    let err = ''; p.stderr.on('data', d => { err += d })
    p.on('close', c => { if (c === 0) { fs.renameSync(tmp, dest); resolve(dest) } else { try { fs.unlinkSync(tmp) } catch {} reject(new Error('curl ' + c + ' ' + err.trim())) } })
  })
}
const pendentes = new Map()
function obter (e) {
  // exame local (OASIS-3, controles do serviço — tools/normas_local.py): lido no lugar, nunca apagado
  if (e.arquivo) return Promise.resolve({ arq: e.arquivo, local: true })
  if (T1LOCAL) { const l = path.join(T1LOCAL, curto(e) + '_T1w.nii.gz'); if (fs.existsSync(l)) return Promise.resolve({ arq: l, local: true }) }
  const dest = path.join(TMP, e.id + '_T1w.nii.gz')
  // download que falha sai da fila: o exame tenta de novo quando chegar a vez dele
  if (!pendentes.has(e.id)) pendentes.set(e.id, fs.existsSync(dest) ? Promise.resolve(dest) : baixar(e.url, dest).catch(err => { pendentes.delete(e.id); throw err }))
  return pendentes.get(e.id).then(arq => ({ arq, local: false }))
}

// VIC exatamente como no app: NVImage → conform(…, false, true, false, false) → estimaVIC
globalThis.require = globalThis.require || (await import('node:module')).createRequire(import.meta.url)
const { Niivue, NVImage } = await import(path.join(RAIZ, 'vendor/niivue.js'))
const { carregaTemplate, estimaVIC } = await import(path.join(RAIZ, 'lib/icv.js'))
const { computeSegQC } = QC ? await import(path.join(RAIZ, 'lib/segqc.js')) : {}
const { assessQuality } = QC ? await import(path.join(RAIZ, 'lib/quality.js')) : {}
const tpl = await carregaTemplate()
const silencio = console.log
async function medirVIC (arq) {
  const b = fs.readFileSync(arq)
  console.log = () => {} // o NiiVue registra cada reescala
  try {
    const v = await NVImage.new(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), path.basename(arq))
    const c = await Niivue.prototype.conform.call(Object.create(Niivue.prototype), v, false, true, false, false)
    const r = estimaVIC({ img: c.img, dims: c.hdr.dims.slice(1, 4), affine: c.hdr.affine, tpl })
    const saida = { vic: r.vic_mm3, vicAviso: r.aviso || null }
    // a parcelação DKT roda na imagem conformada do app: a do NiiVue, que já está aqui
    if (DKT || CEREB) saida.conformado = { img: c.img, dims: c.hdr.dims.slice(1, 4), affine: c.hdr.affine }
    if (QC) {
      // qualidade da entrada, como o app a avalia: na imagem bruta, com o voxel do cabeçalho
      const q = assessQuality({ dims: v.hdr.dims.slice(1, 4), pixDims: v.hdr.pixDims.slice(1, 4) }, v.img, null)
      saida.qualidade = { nivel: q.grade, pontos: q.score, voxel: q.voxel, anisotropia: q.aniso, cortes: q.nSlices, fov: q.fov, contraste: q.contrast ? { cjv: q.contrast.cjv, cnr: q.contrast.cnr, separacao: q.contrast.separation } : null }
    }
    return saida
  } finally { console.log = silencio }
}

const rede = await carregarSynthSeg()
const dkt = DKT ? await import('./fastsurfer_node.mjs') : null
const fsurf = DKT ? dkt.carregarFastSurfer() : null
const cb = CEREB ? await import('./cerebnet_node.mjs') : null
const cnet = CEREB ? cb.carregarCerebNet() : null
if (CEREB && (DKT || PREVIOS)) { console.error('--cerebnet não combina com --dkt nem com --previos'); process.exit(2) }
if (DKT && PREVIOS) { console.error('--dkt não combina com --previos: a parcelação precisa da segmentação do próprio exame'); process.exit(2) }
// feito = linha válida no registro durável (qualquer fatia) ou <id>.json íntegro; um JSON truncado
// por queda no meio da escrita NÃO conta (antes a retomada o pulava e a tabela quebrava depois)
const feitos = new Set()
if (JSONL) {
  fs.mkdirSync(JSONL, { recursive: true })
  for (const f of fs.readdirSync(JSONL).filter(f => /^resultados_.*\.jsonl$/.test(f))) {
    for (const l of fs.readFileSync(path.join(JSONL, f), 'utf8').split('\n')) {
      if (!l.trim()) continue
      try { const o = JSON.parse(l); if (o && o.id && feito(o)) feitos.add(o.id) } catch { /* linha cortada */ }
    }
  }
}
const integro = (p) => { try { return feito(JSON.parse(fs.readFileSync(p, 'utf8'))) } catch { return false } }
const todo = man.filter((e, i) => i % FN === FK && !feitos.has(e.id) && !integro(path.join(RES, e.id + '.json')))
const ARQ_JSONL = JSONL ? path.join(JSONL, `resultados_f${FK}de${FN}.jsonl`) : null
// processo morto no meio de um append deixa a última linha sem quebra: sem isto o próximo registro
// colaria nela e os dois se perderiam
if (ARQ_JSONL && fs.existsSync(ARQ_JSONL)) { const t = fs.readFileSync(ARQ_JSONL); if (t.length && t[t.length - 1] !== 10) fs.appendFileSync(ARQ_JSONL, '\n') }
let nOk = 0; const erros = []
console.log(`${man.length} no manifesto, ${todo.length} a fazer; pesos ${SHA_PESOS.slice(0, 12)}`)
for (let i = 0; i < todo.length; i++) {
  const e = todo[i]
  for (const f of todo.slice(i + 1, i + 4)) if (!(PREVIOS && fs.existsSync(path.join(PREVIOS, curto(f) + '.json')))) obter(f).catch(() => {})
  const t0 = Date.now()
  let arq = null; let local = false
  let arqDeg = null; let original = null
  try {
    ({ arq, local } = await obter(e))
    original = arq
    if (e.degradacao && e.degradacao.tipo && e.degradacao.tipo !== 'nenhuma') {
      // degrada a imagem baixada e mede a degradada; a original não é medida nesta entrada
      const v = degradar(lerNifti(arq), e.degradacao)
      const pix = [0, 1, 2].map(k => Math.hypot(v.affine[0][k], v.affine[1][k], v.affine[2][k]))
      arqDeg = path.join(RES, e.id + '_degradado.nii')
      fs.writeFileSync(arqDeg, Buffer.from(writeNifti({ dims: v.dims, pixDims: pix, affine: v.affine, datatype: 'float32', description: 'segmentarm degradado' }, v.data)))
      arq = arqDeg
    }
    const prev = PREVIOS && path.join(PREVIOS, curto(e) + '.json')
    let r
    if (prev && fs.existsSync(prev)) {
      const p = JSON.parse(fs.readFileSync(prev, 'utf8'))
      r = { soft: p.soft, hard: p.hard, voxGrid: p.voxGrid, dimsNat: p.dimsNat, nTiles: p.nTiles, reaproveitado: true }
    } else if (DKT) {
      // VIC primeiro: a conformação do NiiVue que ele faz é a entrada da parcelação
      const vicDkt = await medirVIC(arq)
      const p = await dkt.parcelar(rede, fsurf, arq, { ambos: AMBOS, volume: AMBOS ? undefined : 'top3', espessura: true, mapas: QC, conformado: vicDkt.conformado })
      delete vicDkt.conformado
      r = {
        ...p.synthseg,
        parcelas: Object.fromEntries(Object.entries(p.estruturas).filter(([k]) => /^ctx-/.test(k)).map(([k, e]) => [k, { r: e.rigidoMm3, p: e.principalMm3 }])),
        cortexSemParcela: Object.fromEntries(Object.entries(p.estruturas).filter(([k]) => /Cerebral-Cortex$/.test(k)).map(([k, e]) => [k, { r: e.rigidoMm3, p: e.principalMm3 }])),
        espessura: Object.fromEntries(p.espessura.regioes.map(x => [x.nome, [x.mediaMm, x.medianaMm, x.dpMm, x.voxels, x.areaMm2]])),
        espessuraHemisferios: p.espessura.hemisferios,
        fusao: p.fusao,
        dkt: { versao: VERSION, pesosFastSurfer: fsurf.sha256.slice(0, 12), vistas: p.rede.vistas, voxels: p.rede.voxelsParcelados, cortexNoArgmaxDaRede: p.rede.cortexNoArgmaxDaRede, volumeSuave: p.volumeSuave, conformacaoPorteIgual: p.conformacao.porteIgual, conformacaoVoxelsDiferentes: p.conformacao.voxelsDiferentes, escala: p.conformacao.escala, segundos: p.segundos },
        ...(QC ? { seg: p.synthsegSeg, conf: p.synthsegConf, dims: p.dims } : {}),
        vicJaMedido: vicDkt
      }
    } else if (CEREB) {
      // VIC primeiro: a conformação do NiiVue que ele faz é a imagem do CerebNet e a grade do SynthSeg
      const vicC = await medirVIC(arq)
      const c = await cb.cerebelo(rede, cnet, arq, { conformado: vicC.conformado })
      delete vicC.conformado
      const m3 = (v) => +v.toFixed(3)
      r = {
        ...c.synthseg,
        cerebelo: {
          v: Object.fromEntries(c.volumes.estruturas.map(x => [x.nome, m3(x.mm3)])),
          n: Object.fromEntries(c.volumes.estruturas.map(x => [x.nome, x.voxels])),
          ag: Object.fromEntries(c.volumes.agregados.map(x => [x.nome, m3(x.mm3)])),
          canto: c.cerebnet.canto, mascaraVox: c.cerebnet.mascaraVox, rotuladosVox: c.cerebnet.rotuladosVox, rotuladosNaMascara: c.cerebnet.rotuladosNaMascara, componentes: c.cerebnet.componentes,
          versao: VERSION, pesos: c.cerebnet.pesos, modelo: c.cerebnet.modelo, s: c.segundos.cerebnet + c.segundos.volumes
        },
        vicJaMedido: vicC
      }
    } else r = await segmentar(rede, arq, { tile: 128, mapas: QC, volume: AMBOS ? 'ambos' : 'top3', imagem: AMBOS })
    let qc = null
    if (QC && r.seg) {
      const q = computeSegQC({ seg: r.seg, conf: r.conf, dims: r.dims, labelsMap: rede.labels, voxVol: 1 })
      qc = { escoreMinimo: q.resumo.escoreMinimo, escoreMedio: q.resumo.escoreMedio, gruposEmAlerta: q.resumo.gruposEmAlerta, grupos: q.grupos.map(g => ({ grupo: g.grupo, voxels: g.voxels, confianca: g.confianca, coesao: g.coesao, simetria: g.simetria, escore: g.escore })) }
    }
    delete r.seg; delete r.conf; delete r.dims
    const vic = r.vicJaMedido || await medirVIC(arq)
    delete r.vicJaMedido
    // campos próprios do manifesto (reteste: sessao, run, condicao, nota_qualidade…) vão junto
    const { id: _id, url: _url, arquivo: _arq, bytes: _bytes, licenca: _lic, escala_nota: _esc, ...extras } = e
    const meta = { ...extras, base: e.base, sujeito: e.sujeito, sitio: e.sitio, idade: e.idade, sexo: e.sexo, fabricante: e.fabricante, modelo: e.modelo, campo: e.campo }
    const reg = { id: e.id, ...meta, ...r, ...vic, ...(qc ? { qc } : {}), tile: 128, pesos: SHA_PESOS, s: (Date.now() - t0) / 1000 }
    // escrita atômica: grava ao lado e renomeia
    const dest = path.join(RES, e.id + '.json')
    fs.writeFileSync(dest + '.tmp', JSON.stringify(reg)); fs.renameSync(dest + '.tmp', dest)
    if (ARQ_JSONL) { const { hard, ...compacto } = reg; fs.appendFileSync(ARQ_JSONL, JSON.stringify({ ...compacto, pesos: SHA_PESOS.slice(0, 12) }) + '\n') }
    nOk++
    console.log(e.id, 'ok', ((Date.now() - t0) / 1000).toFixed(0) + 's', 'VIC', (vic.vic / 1000).toFixed(0), vic.vicAviso ? '⚠ ' + vic.vicAviso : '')
  } catch (err) {
    console.log(e.id, 'ERRO', err.message)
    erros.push(e.id)
    fs.appendFileSync(path.join(RES, 'erros.jsonl'), JSON.stringify({ id: e.id, erro: String(err.message).slice(0, 300), url: e.url || null }) + '\n')
  } finally {
    if (arqDeg) { try { fs.unlinkSync(arqDeg) } catch {} }
    if (original && !local) { try { fs.unlinkSync(original) } catch {} }
    pendentes.delete(e.id)
  }
}
console.log(`fim: ${nOk} ok, ${erros.length} com erro${erros.length ? ' (' + erros.slice(0, 20).join(', ') + '; ver erros.jsonl)' : ''}`)
process.exit(erros.length ? 1 : 0)
