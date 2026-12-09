#!/usr/bin/env node
// Lote OFFLINE da medula cervical: para cada exame de um manifesto (o das normas, dados/normas/manifesto.json,
// ou outro com os mesmos campos), baixa o T1 do endereço público, mede a medula com o MESMO núcleo do app
// (tools/medula_node.mjs → lib/medula.js), grava só os números e APAGA a imagem. Entradas com "arquivo"
// são lidas no lugar e nunca apagadas. Nada disso roda no app; nenhuma imagem fica guardada.
//
//   NODE_PATH=<node_modules com @tensorflow/tfjs-node> \
//   node tools/medula_lote.mjs manifesto.json <pasta de saída> [--fatia k/n] [--jsonl <pasta>] [--limite s]
//
//   --fatia k/n   só os exames de posição ≡ k (mod n): n processos em paralelo, sem colisão;
//   --jsonl pasta registro DURÁVEL: uma linha por exame em <pasta>/medula_f<k>de<n>.jsonl (versione-o). A
//                 retomada considera feito o que já está nele;
//   --limite s    para de pegar exames novos depois de s segundos (o lote é retomável).
//
// Cada linha traz: id, base, sítio, idade, sexo, aparelho; estado ('ok', 'sem-pmj', 'sem-medula'); a junção
// pontomedular (voxel e valor do detector); o alcance da medula (mm abaixo da junção); a área média nas
// janelas do app; e o PERFIL inteiro (corte, distância, área, voxels), para que outras janelas possam ser
// calculadas sem medir de novo. Falhas vão para <saída>/erros.jsonl.
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import { spawn } from 'node:child_process'
import { lerNifti, RAIZ } from './synthseg_node.mjs'
import { carregarMedula, medula } from './medula_node.mjs'
import { VERSION } from '../lib/versao.js'

const args = process.argv.slice(2)
const opcao = (nome) => { const i = args.indexOf(nome); if (i < 0) return null; const v = args[i + 1]; args.splice(i, 2); return v }
const fatia = opcao('--fatia'); const JSONL = opcao('--jsonl'); const LIMITE = +(opcao('--limite') || 0)
const [FK, FN] = fatia ? fatia.split('/').map(Number) : [0, 1]
const [MAN, RES] = args
if (!MAN || !RES) { console.error('uso: node tools/medula_lote.mjs manifesto.json <saída> [--fatia k/n] [--jsonl pasta] [--limite s]'); process.exit(2) }
fs.mkdirSync(RES, { recursive: true }); if (JSONL) fs.mkdirSync(JSONL, { recursive: true })
const TMP = path.join(RES, '.t1'); fs.mkdirSync(TMP, { recursive: true })
const man = JSON.parse(fs.readFileSync(MAN, 'utf8'))

const h = crypto.createHash('sha256')
for (const f of fs.readdirSync(path.join(RAIZ, 'models/medula')).sort()) h.update(fs.readFileSync(path.join(RAIZ, 'models/medula', f)))
const SHA_PESOS = h.digest('hex')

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
  if (e.arquivo) return Promise.resolve({ arq: e.arquivo, local: true })
  const dest = path.join(TMP, e.id + '_T1w.nii.gz')
  if (!pendentes.has(e.id)) pendentes.set(e.id, fs.existsSync(dest) ? Promise.resolve(dest) : baixar(e.url, dest).catch(err => { pendentes.delete(e.id); throw err }))
  return pendentes.get(e.id).then(arq => ({ arq, local: false }))
}

const feitos = new Set()
if (JSONL) for (const f of fs.readdirSync(JSONL).filter(f => /^medula_f\d+de\d+\.jsonl$/.test(f))) {
  for (const l of fs.readFileSync(path.join(JSONL, f), 'utf8').split('\n')) { try { const o = JSON.parse(l); if (o && o.id && o.medula && o.medula.estado) feitos.add(o.id) } catch { /* linha cortada */ } }
}
const ARQ = JSONL ? path.join(JSONL, `medula_f${FK}de${FN}.jsonl`) : path.join(RES, `medula_f${FK}de${FN}.jsonl`)
if (fs.existsSync(ARQ)) { const t = fs.readFileSync(ARQ); if (t.length && t[t.length - 1] !== 10) fs.appendFileSync(ARQ, '\n') }
if (!JSONL && fs.existsSync(ARQ)) for (const l of fs.readFileSync(ARQ, 'utf8').split('\n')) { try { const o = JSON.parse(l); if (o && o.id && o.medula) feitos.add(o.id) } catch { /* linha cortada */ } }
const todo = man.filter((e, i) => i % FN === FK && !feitos.has(e.id))
console.log(`${man.length} no manifesto, ${todo.length} a fazer; pesos ${SHA_PESOS.slice(0, 12)}; versão ${VERSION}`)
const rede = await carregarMedula()
const inicio = Date.now(); let nOk = 0; let nErro = 0
const r3 = (v) => v == null ? null : +v.toFixed(3)
for (let i = 0; i < todo.length; i++) {
  if (LIMITE && (Date.now() - inicio) / 1000 > LIMITE) { console.log('ESTADO: CONTINUAR (limite de tempo)'); break }
  const e = todo[i]
  for (const f of todo.slice(i + 1, i + 3)) obter(f).catch(() => {})
  let arq = null; let local = false
  try {
    ({ arq, local } = await obter(e))
    const nat = lerNifti(arq)
    const r = await medula(rede, nat)
    const reg = {
      id: e.id, base: e.base, sujeito: e.sujeito, sitio: e.sitio, idade: e.idade, sexo: e.sexo, fabricante: e.fabricante ?? null, modelo: e.modelo ?? null, campo: e.campo ?? null, licenca: e.licenca,
      dims: nat.dims,
      medula: {
        estado: r.estado, versao: VERSION, pesos: SHA_PESOS.slice(0, 12), s: +r.s.toFixed(1),
        pmj: r.pmj && r.pmj.detectada ? { voxel: r.pmj.voxel, valor: r3(r.pmj.valor), corte: [r.pmj.corteInicial, r.pmj.corteDeSimetria] } : null,
        pmjInicial: r.pmjInicial || null, pmjInstavel: r.pmjInstavel || null,
        ...(r.estado === 'ok' ? {
          mm: r.medida.mm.map(r3), voxels: r.voxels, voxelsPasso1: r.voxelsPasso1, componentes: r.componentes, tocadas: r.tocadas, caixa: r.caixas[1],
          alcance: { de: r3(r.alcance.de), ate: r3(r.alcance.ate) },
          janelas: Object.fromEntries(r.janelas.map(j => [j.id, j.area == null ? null : r3(j.area)])),
          perfil: r.medida.cortes.map(c => [c.z, r3(c.dist), r3(c.area), c.voxels, +c.anguloAP.toFixed(2), +c.anguloRL.toFixed(2)])
        } : {})
      }
    }
    fs.appendFileSync(ARQ, JSON.stringify(reg) + '\n'); nOk++
    console.log(`${i + 1}/${todo.length} ${e.id} ${r.estado}${r.alcance ? ` ${r.alcance.de.toFixed(0)}–${r.alcance.ate.toFixed(0)} mm` : ''} ${r.s.toFixed(0)} s`)
  } catch (err) {
    nErro++
    fs.appendFileSync(path.join(RES, 'erros.jsonl'), JSON.stringify({ id: e.id, erro: String(err && err.message ? err.message : err), quando: new Date().toISOString() }) + '\n')
    console.log(`${i + 1}/${todo.length} ${e.id} ERRO ${String(err && err.message).slice(0, 120)}`)
  } finally {
    if (arq && !local) { try { fs.unlinkSync(arq) } catch {} pendentes.delete(e.id) }
  }
}
const restam = man.filter((e, i) => i % FN === FK && !feitos.has(e.id)).length - nOk
console.log(`feitos agora ${nOk}, erros ${nErro}, restam ${restam}${restam ? '' : ' — ESTADO: COMPLETO'}`)
