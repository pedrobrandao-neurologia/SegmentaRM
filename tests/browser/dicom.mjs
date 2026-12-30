// Exportação DICOM SEG + SR (C13) no app real, com uma série DICOM sintética na entrada e a
// inferência simulada: o SEG tem de cair nas mesmas coordenadas do paciente que o NIfTI da
// segmentação da mesma sessão, citar o estudo de origem e levar a identificação do paciente; o SR
// tem de trazer os volumes que o app mostra. Com SEGMENTARM_DICOM_SAIDA=<pasta>, grava seg.dcm,
// sr.dcm e a "verdade" do app para a conferência com bibliotecas de terceiros
// (tools/dicom_validar.py; docs/validacao/dicom_seg_sr.md).
import fs from 'node:fs'
import path from 'node:path'
import zlib from 'node:zlib'
import { RAIZ, TMP, servidor, navegador, relator, niftiSintetico, clicar } from './comum.mjs'
import { VOLUME_SUAVE } from '../../lib/versao.js'
import { arquivoDicom, lerArquivoDicom, valorDe } from '../../lib/dicom-escrita.js'
import { CLASSE_SEG } from '../../lib/dicom-seg.js'
import { C } from '../../lib/dicom-codigos.js'

const ESTUDO = '2.25.900001'; const SERIE = '2.25.900002'; const QUADRO = '2.25.900003'
const latin1 = (s) => Uint8Array.from([...s].map(c => c.charCodeAt(0)))
// centro do "encéfalo" sintético nas coordenadas do paciente (LPS, mm): fora do zero e diferente em
// cada eixo, para uma troca de eixo ou de sinal aparecer
const CENTRO = [7, -11, 5]

// série axial de RM, 1 mm, com o mesmo "crânio" do NIfTI sintético; nome com acento em ISO_IR 100
function serieSintetica (dims = [96, 112, 90]) {
  const [nx, ny, nz] = dims
  const dir = path.join(TMP, 'dicom'); fs.mkdirSync(dir, { recursive: true })
  const arquivos = []
  for (let z = 0; z < nz; z++) {
    const px = new Uint16Array(nx * ny)
    for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
      const d = Math.hypot((x - nx / 2) / (nx / 2.3), (y - ny / 2) / (ny / 2.3), (z - nz / 2) / (nz / 2.3))
      px[x + nx * y] = d < 0.7 ? 120 : d < 0.85 ? 80 : d < 1 ? 40 : 0
    }
    const uid = `2.25.91${String(z).padStart(4, '0')}`
    const bytes = arquivoDicom({
      classe: '1.2.840.10008.5.1.4.1.1.4',
      instancia: uid,
      elementos: [
        ['00080005', 'CS', 'ISO_IR 100'], ['00080008', 'CS', ['ORIGINAL', 'PRIMARY']],
        ['00080016', 'UI', '1.2.840.10008.5.1.4.1.1.4'], ['00080018', 'UI', uid],
        ['00080020', 'DA', '20261130'], ['00080030', 'TM', '093000'], ['00080050', 'SH', 'ACESSO42'], ['00080060', 'CS', 'MR'],
        ['00080070', 'LO', 'Fabricante Sintetico'], ['0008103E', 'LO', 'T1 3D sintetico'], ['00081030', 'LO', latin1('RM de crânio')],
        ['00100010', 'PN', latin1('Conceição^João')], ['00100020', 'LO', 'PAC-0042'], ['00100030', 'DA', '19560815'], ['00100040', 'CS', 'M'],
        ['00180050', 'DS', '1'], ['00180023', 'CS', '3D'],
        ['0020000D', 'UI', ESTUDO], ['0020000E', 'UI', SERIE], ['00200010', 'SH', 'EST1'], ['00200011', 'IS', '3'], ['00200013', 'IS', String(z + 1)],
        ['00200032', 'DS', [String(CENTRO[0] - nx / 2), String(CENTRO[1] - ny / 2), String(CENTRO[2] - nz / 2 + z)]],
        ['00200037', 'DS', ['1', '0', '0', '0', '1', '0']], ['00200052', 'UI', QUADRO],
        ['00280002', 'US', 1], ['00280004', 'CS', 'MONOCHROME2'], ['00280010', 'US', ny], ['00280011', 'US', nx], ['00280030', 'DS', ['1', '1']],
        ['00280100', 'US', 16], ['00280101', 'US', 16], ['00280102', 'US', 15], ['00280103', 'US', 0],
        ['7FE00010', 'OW', new Uint8Array(px.buffer)]
      ]
    })
    const arq = path.join(dir, `IM${String(z).padStart(4, '0')}.dcm`)
    fs.writeFileSync(arq, bytes); arquivos.push(arq)
  }
  return { dir, arquivos, uids: arquivos.map((_, z) => `2.25.91${String(z).padStart(4, '0')}`) }
}

// zip sem compressão (lib/zip.js) → { nome: bytes }
function abrirZip (b) {
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength); const out = {}
  let p = 0
  while (p + 30 <= b.length && dv.getUint32(p, true) === 0x04034b50) {
    const tam = dv.getUint32(p + 18, true); const n = dv.getUint16(p + 26, true); const ex = dv.getUint16(p + 28, true)
    out[new TextDecoder().decode(b.subarray(p + 30, p + 30 + n))] = b.subarray(p + 30 + n + ex, p + 30 + n + ex + tam)
    p += 30 + n + ex + tam
  }
  return out
}

function lerNifti (gz) {
  const b = zlib.gunzipSync(gz); const dv = new DataView(b.buffer, b.byteOffset, b.byteLength)
  const dims = [dv.getInt16(42, true), dv.getInt16(44, true), dv.getInt16(46, true)]
  const linha = (o) => [0, 1, 2, 3].map(i => dv.getFloat32(o + 4 * i, true))
  const affine = [linha(280), linha(296), linha(312), [0, 0, 0, 1]]
  const off = dv.getFloat32(108, true)
  return { dims, affine, dados: new Uint8Array(b.buffer, b.byteOffset + off, dims[0] * dims[1] * dims[2]) }
}

const inv3 = (m) => {
  const [a, b, c, d, e, f, g, h, i] = [m[0][0], m[0][1], m[0][2], m[1][0], m[1][1], m[1][2], m[2][0], m[2][1], m[2][2]]
  const det = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g)
  return [[(e * i - f * h) / det, (c * h - b * i) / det, (b * f - c * e) / det], [(f * g - d * i) / det, (a * i - c * g) / det, (c * d - a * f) / det], [(d * h - e * g) / det, (b * g - a * h) / det, (a * e - b * d) / det]]
}

export async function testeDicom () {
  const R = relator('DICOM')
  const { srv, url } = await servidor()
  const b = await navegador()
  const ctx = await b.newContext({ acceptDownloads: true, viewport: { width: 1500, height: 950 } })
  const p = await ctx.newPage()
  const errs = []
  p.on('pageerror', e => errs.push(e.message))
  p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) errs.push(m.text()) })
  ctx.on('request', r => { const u = r.url(); if (!u.startsWith(url) && !/^(data|blob):/.test(u)) errs.push('pedido para fora do app: ' + u) })
  await p.addInitScript({ path: path.join(RAIZ, 'tests/browser/workers-simulados.js') })
  await p.addInitScript((m) => { window.__fakeVolumeSuave = m }, VOLUME_SUAVE)
  const baixar = async (k) => { const [d] = await Promise.all([p.waitForEvent('download', { timeout: 120000 }), clicar(p, `[data-export="${k}"]`)]); return new Uint8Array(fs.readFileSync(await d.path())) }
  const rodar = async () => {
    await p.waitForSelector('#run:not([disabled])', { timeout: 120000, state: 'attached' })
    await clicar(p, '#run'); await p.waitForFunction(() => window.__segrm.stats && !window.__segrm.running, null, { timeout: 600000 })
  }
  try {
    await p.goto(url + '/index2.html?mockbet')
    await p.waitForFunction(() => /pronto/.test(document.getElementById('console').textContent))

    // entrada NIfTI: não há estudo DICOM a citar, o botão fica desligado
    await p.setInputFiles('#file-nifti', niftiSintetico('sem_dicom.nii.gz'))
    await rodar()
    R.ok(await p.$eval('[data-export="dicom"]', e => e.disabled) && await p.evaluate(() => window.__segrm.origemDicom === null), 'entrada NIfTI: exportação DICOM desligada')

    // entrada DICOM
    const serie = serieSintetica()
    await p.setInputFiles('#file-dicom', serie.dir) // a entrada de pasta (webkitdirectory) recebe a pasta
    await p.waitForFunction(() => /DICOM/.test(window.__segrm.inputDesc || '') && window.__segrm.origemDicom, null, { timeout: 120000 })
    R.ok(await p.$eval('[data-export="dicom"]', e => e.disabled), 'série DICOM aberta, sem segmentação: exportação DICOM ainda desligada')
    await rodar()
    R.ok(!(await p.$eval('[data-export="dicom"]', e => e.disabled)), 'série DICOM segmentada: exportação DICOM ligada')

    const zip = abrirZip(await baixar('dicom'))
    const nomes = Object.keys(zip)
    R.ok(nomes.length === 2 && nomes.some(n => /\.seg\.dcm$/.test(n)) && nomes.some(n => /\.sr\.dcm$/.test(n)), 'pacote com um SEG e um SR: ' + nomes.join(', '))
    const segB = zip[nomes.find(n => /\.seg\.dcm$/.test(n))]; const srB = zip[nomes.find(n => /\.sr\.dcm$/.test(n))]
    const seg = lerArquivoDicom(segB).dados; const sr = lerArquivoDicom(srB).dados
    const nii = lerNifti(await baixar('nii-seg'))
    const app = await p.evaluate(() => ({
      linhas: window.__segrm.stats.rows.map(r => ({ indice: r.index, nome: r.name, rigido: r.volHardMm3 != null ? r.volHardMm3 : r.volMm3, principal: r.volMm3, metodo: r.metodoVolume || 'rigido' })),
      rotulos: window.__segrm.labelsMap, voxVol: window.__segrm.stats.voxVol, metodoSuave: window.__segrm.stats.volumeSuave || 'top3',
      json: document.querySelector('[data-export="json"]') ? null : null
    }))

    // identificação e referências
    const itens = (els, tag) => valorDe(els, tag) || []
    R.ok(valorDe(seg, '00100010') === 'Conceição^João' && valorDe(seg, '00100020') === 'PAC-0042' && valorDe(seg, '00100030') === '19560815' && valorDe(seg, '00100040') === 'M', 'SEG: paciente copiado da série (nome com acento lido em ISO_IR 100 e gravado em UTF-8)')
    R.ok(valorDe(seg, '0020000D') === ESTUDO && valorDe(seg, '00200052') === QUADRO && valorDe(seg, '00080050') === 'ACESSO42' && valorDe(seg, '00081030') === 'RM de crânio', 'SEG: mesmo estudo e mesmo sistema de coordenadas da série')
    const ref = itens(seg, '00081115')[0]
    const citados = itens(ref, '0008114A').map(x => valorDe(x, '00081155')).sort()
    R.ok(valorDe(ref, '0020000E') === SERIE && citados.length === serie.uids.length && citados.every((u, i) => u === [...serie.uids].sort()[i]), `SEG: cita a série de origem e as ${citados.length} imagens`)
    R.ok(valorDe(seg, '0020000E') !== SERIE && valorDe(sr, '0020000E') !== SERIE && valorDe(seg, '0020000E') !== valorDe(sr, '0020000E') && valorDe(sr, '0020000D') === ESTUDO, 'SEG e SR em séries novas do mesmo estudo')

    // geometria: cada bit do SEG, levado às coordenadas do paciente e de volta pela matriz do NIfTI, cai no voxel do mesmo rótulo
    const comp = itens(seg, '52009229')[0]
    const iop = valorDe(itens(comp, '00209116')[0], '00200037').split('\\').map(Number)
    const ps = valorDe(itens(comp, '00289110')[0], '00280030').split('\\').map(Number)
    const linhas = valorDe(seg, '00280010')[0]; const colunas = valorDe(seg, '00280011')[0]
    const px = valorDe(seg, '7FE00010'); const quadros = itens(seg, '52009230')
    const segmentos = itens(seg, '00620002').map(s => ({ numero: valorDe(s, '00620004')[0], nome: valorDe(s, '00620005'), rastreio: valorDe(s, '00620021') }))
    const indiceDoNome = Object.fromEntries(Object.entries(app.rotulos).map(([k, n]) => [n, +k]))
    const A = nii.affine; const Ai = inv3(A)
    const [nx, ny, nz] = nii.dims
    const rec = new Uint8Array(nii.dados.length); let fora = 0
    const soma = [0, 0, 0]; let bits = 0
    quadros.forEach((q, f) => {
      const n = valorDe(itens(q, '0062000A')[0], '0062000B')[0]
      const ind = indiceDoNome[segmentos.find(s => s.numero === n).nome]
      const pos = valorDe(itens(q, '00209113')[0], '00200032').split('\\').map(Number)
      for (let r = 0; r < linhas; r++) for (let c = 0; c < colunas; c++) {
        const bit = f * linhas * colunas + r * colunas + c
        if (!(px[bit >> 3] & (1 << (bit & 7)))) continue
        const lps = [0, 1, 2].map(k => pos[k] + c * ps[1] * iop[k] + r * ps[0] * iop[3 + k])
        soma[0] += lps[0]; soma[1] += lps[1]; soma[2] += lps[2]; bits++
        const ras = [-lps[0] - A[0][3], -lps[1] - A[1][3], lps[2] - A[2][3]]
        const v = [0, 1, 2].map(k => Math.round(Ai[k][0] * ras[0] + Ai[k][1] * ras[1] + Ai[k][2] * ras[2]))
        if (v[0] < 0 || v[1] < 0 || v[2] < 0 || v[0] >= nx || v[1] >= ny || v[2] >= nz) { fora++; continue }
        rec[v[0] + nx * (v[1] + ny * v[2])] = ind
      }
    })
    let dif = 0; let marcados = 0
    for (let i = 0; i < rec.length; i++) { if (nii.dados[i]) marcados++; if (rec[i] !== nii.dados[i]) dif++ }
    R.ok(fora === 0 && dif === 0 && marcados > 1000, `SEG × NIfTI da segmentação: ${marcados} voxels rotulados, ${dif} diferentes, ${fora} fora da grade (${segmentos.length} segmentos, ${quadros.length} quadros de ${linhas}×${colunas})`)
    // posição absoluta: o centro dos voxels segmentados tem de cair no centro do "encéfalo" da série DICOM,
    // calculado só pelas posições das imagens de origem (não depende do NIfTI do app)
    const cen = soma.map(x => x / bits)
    const desvio = Math.hypot(cen[0] - CENTRO[0], cen[1] - CENTRO[1], cen[2] - CENTRO[2])
    R.ok(desvio < 0.75, `SEG nas coordenadas do paciente da série de origem: centro em (${cen.map(x => x.toFixed(2)).join('; ')}) mm, esperado (${CENTRO.join('; ')}); desvio ${desvio.toFixed(2)} mm`)
    R.ok(+valorDe(seg, '00280008') === quadros.length && valorDe(seg, '00620001') === 'BINARY' && valorDe(seg, '00080005') === 'ISO_IR 192', 'SEG binário, com o número de quadros declarado')

    // SR: um grupo por segmento, com os volumes do app; nenhum z
    const filhos = (it) => itens(it, '0040A730')
    const nome = (it) => valorDe(itens(it, '0040A043')[0], '00080100')
    const medidas = filhos(sr).find(x => nome(x) === C.medidas[0])
    const grupos = filhos(medidas)
    let okGrupos = grupos.length === segmentos.length
    const todos = (it, out = []) => { out.push(it); for (const f of filhos(it)) todos(f, out); return out }
    grupos.forEach((g, i) => {
      const fs_ = filhos(g)
      const s = segmentos[i]
      const linha = app.linhas.find(l => l.nome === s.nome)
      const refSeg = itens(fs_.find(x => nome(x) === C.segmento[0]), '00081199')[0]
      const nums = fs_.filter(x => nome(x) === C.volume[0]).map(x => +valorDe(itens(x, '0040A300')[0], '0040A30A'))
      const ok = linha && valorDe(fs_.find(x => nome(x) === C.rastreio[0]), '0040A160') === s.nome && valorDe(fs_.find(x => nome(x) === C.rastreioUid[0]), '0040A124') === s.rastreio &&
        valorDe(refSeg, '00081155') === valorDe(seg, '00080018') && valorDe(refSeg, '00081150') === CLASSE_SEG && valorDe(refSeg, '0062000B')[0] === s.numero &&
        valorDe(fs_.find(x => nome(x) === C.serieDeOrigem[0]), '0040A124') === SERIE &&
        Math.abs(nums[0] - linha.rigido) < 1e-3 && (linha.metodo === 'rigido' ? nums.length === 1 : nums.length === 2 && Math.abs(nums[1] - linha.principal) < 1e-3)
      if (!ok) okGrupos = false
    })
    R.ok(okGrupos, `SR: ${grupos.length} grupos, cada um cita o seu segmento do SEG e traz o volume da contagem e o principal do app`)
    const nos = todos([['0040A730', 'SQ', filhos(sr)]])
    R.ok(nos.filter(x => valorDe(x, '0040A040') === 'NUM').every(x => nome(x) === C.volume[0]) && valorDe(sr, '0040A493') === 'UNVERIFIED' && valorDe(sr, '0040A496') === 'PRELIMINARY' && valorDe(sr, '0040A491') === 'PARTIAL', 'SR: só volumes (nenhum z ou percentil), marcado como preliminar e não verificado')
    R.ok(valorDe(sr, '00100010') === 'Conceição^João' && valorDe(itens(itens(itens(sr, '0040A375')[0], '00081115')[0], '00081199')[0], '00081155') === valorDe(seg, '00080018'), 'SR: mesmo paciente; a evidência citada é o SEG')

    // a identificação não vaza para as exportações comuns
    const json = new TextDecoder().decode(await baixar('json')); const csv = new TextDecoder().decode(await baixar('csv'))
    const proibidos = ['Conceição', 'PAC-0042', ESTUDO, QUADRO, 'ACESSO42', '19560815']
    R.ok(proibidos.every(x => !json.includes(x) && !csv.includes(x)), 'JSON e CSV sem nome, ID, datas ou UIDs do exame de origem')

    // segmentação reprovada na inspeção visual: o DICOM não é gerado
    const recusa = await p.evaluate(async () => {
      const antes = window.__segrm.inspecao
      window.__segrm.inspecao = { nota: 'reprovada', avaliador: 'T', observacao: 'teste', cortesVistos: 8, cortesTotal: 8 }
      let baixou = false
      const ouvir = (e) => { if (e.target && e.target.tagName === 'A' && e.target.download) baixou = true }
      document.addEventListener('click', ouvir, true)
      document.querySelector('[data-export="dicom"]').click()
      await new Promise(r => setTimeout(r, 800))
      document.removeEventListener('click', ouvir, true)
      window.__segrm.inspecao = antes
      return { baixou, texto: document.getElementById('console').textContent }
    })
    R.ok(!recusa.baixou && /Inspeção visual reprovada: o DICOM SEG e o SR não são gerados/.test(recusa.texto), 'inspeção visual reprovada: exportação DICOM recusada, com a razão no registro')

    // material para a conferência com bibliotecas de terceiros
    const saida = process.env.SEGMENTARM_DICOM_SAIDA
    if (saida) {
      fs.mkdirSync(saida, { recursive: true })
      fs.writeFileSync(path.join(saida, 'seg.dcm'), segB); fs.writeFileSync(path.join(saida, 'sr.dcm'), srB); fs.writeFileSync(path.join(saida, 'rotulos.u8'), nii.dados)
      const tipoLado = (s) => { const t = itens(s, '0062000F')[0]; const m = itens(t, '00620011')[0]; const c = (x) => [valorDe(x, '00080100'), valorDe(x, '00080102'), valorDe(x, '00080104')]; return { tipo: c(t), lado: m ? c(m) : null } }
      fs.writeFileSync(path.join(saida, 'verdade.json'), JSON.stringify({
        dims: nii.dims, affine: nii.affine, segArquivo: 'rotulos.u8',
        segmentos: itens(seg, '00620002').map(s => ({ numero: valorDe(s, '00620004')[0], indice: indiceDoNome[valorDe(s, '00620005')], nome: valorDe(s, '00620005'), rastreio: valorDe(s, '00620021'), ...tipoLado(s) })),
        medidas: app.linhas.map(l => ({ indice: l.indice, rigidoMm3: l.rigido, principalMm3: l.principal, metodo: l.metodo })),
        origem: { paciente: { nome: 'Conceição^João', id: 'PAC-0042' }, estudo: { uid: ESTUDO }, serie: { uid: SERIE }, quadroDeReferencia: QUADRO, instancias: serie.uids.map(u => ({ uid: u })) }
      }))
      console.log(`  arquivos para conferência em ${saida}`)
    }
    R.ok(errs.length === 0, 'sem erros de página nem pedidos para fora do app' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''))
  } catch (e) {
    R.ok(false, 'exceção: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' ') : e))
  } finally {
    await b.close(); srv.close()
  }
  return R.fim()
}
