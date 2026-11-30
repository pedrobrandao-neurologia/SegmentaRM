// Mede a nitidez (lib/nitidez.js: largura efetiva das bordas) dos exames de um manifesto, sem
// rodar a rede: baixa, aplica a degradação do manifesto se houver (tools/degradar.mjs), faz o
// mesmo pré-processamento do app (1 mm, intensidade de 0 a 1, recorte da cabeça) e mede.
// Só números saem daqui; a imagem baixada é apagada depois de medida (menos com --manter, usado
// quando o mesmo exame aparece em várias condições).
//
//   node tools/nitidez_lote.mjs manifesto.json saida.jsonl [--fatia k/n] [--cache pasta] [--manter]
//
// Uma linha por exame: { id, exame, condicao, sitio, base, res, caixa, larguraMm, razao, porEixo, amostras }.
// Erros vão para saida.jsonl.erros. Retomável: ids já presentes na saída são pulados.
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
import { lerNifti } from './synthseg_node.mjs'
import { degradar } from './degradar.mjs'
import { officialPreprocess, robustRescale, boundingBox, alignBoxToGrid, extractBox } from '../lib/synthseg-core.js'
import { nitidezDaImagem } from '../lib/nitidez.js'

/** A medida do app para um volume nativo { data, dims, affine }: mesmo pré-processamento do runSynthSeg. */
export function nitidezDoVolume (v) {
  const pre = officialPreprocess(v.data, v.dims, v.affine)
  const norm = robustRescale(pre.data, { inPlace: true })
  const box = alignBoxToGrid(boundingBox(norm, pre.dims, 0.02, 16), pre.dims)
  const crop = extractBox(norm, pre.dims, box)
  return { res: pre.res, caixa: box.size, ...(nitidezDaImagem(crop, box.size, pre.res) || { larguraMm: null, razao: null, porEixo: null, amostras: 0 }) }
}

// ---------- linha de comando ----------
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  const pos = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && ['--fatia', '--cache'].includes(args[i - 1])))
  const opc = (nome) => { const i = args.indexOf(nome); return i >= 0 ? args[i + 1] : null }
  const [manifesto, saida] = pos
  if (!manifesto || !saida) { console.error('uso: node tools/nitidez_lote.mjs manifesto.json saida.jsonl [--fatia k/n] [--cache pasta] [--manter]'); process.exit(2) }
  const [k, n] = (opc('--fatia') || '0/1').split('/').map(Number)
  const cache = opc('--cache') || fs.mkdtempSync(path.join(os.tmpdir(), 'nitidez-'))
  const manter = args.includes('--manter')
  fs.mkdirSync(cache, { recursive: true })

  const man = JSON.parse(fs.readFileSync(manifesto, 'utf8')).filter((_, i) => i % n === k)
  const feitos = new Set(fs.existsSync(saida) ? fs.readFileSync(saida, 'utf8').split('\n').filter(Boolean).map(l => { try { return JSON.parse(l).id } catch { return null } }) : [])
  let ok = 0; let erros = 0
  for (const e of man) {
    if (feitos.has(e.id)) continue
    let arq = null; let baixado = false
    try {
      if (e.arquivo) arq = e.arquivo
      else {
        arq = path.join(cache, (e.exame || e.id).replace(/[^\w.-]/g, '_') + (/\.nii$/.test(e.url) ? '.nii' : '.nii.gz'))
        if (!fs.existsSync(arq)) {
          // nome temporário por processo: várias fatias podem pedir o mesmo exame ao mesmo tempo
          const tmp = `${arq}.${process.pid}.part`
          execFileSync('curl', ['-fsSL', '--retry', '3', '--max-time', '900', '-o', tmp, e.url])
          fs.renameSync(tmp, arq)
        }
        baixado = true
      }
      let v = lerNifti(arq)
      if (e.degradacao && e.degradacao.tipo && e.degradacao.tipo !== 'nenhuma') v = degradar(v, e.degradacao)
      const m = nitidezDoVolume(v)
      fs.appendFileSync(saida, JSON.stringify({ id: e.id, exame: e.exame || e.id, condicao: e.condicao || null, sitio: e.sitio || null, base: e.base || null, ...m }) + '\n')
      ok++
    } catch (err) {
      erros++
      fs.appendFileSync(saida + '.erros', JSON.stringify({ id: e.id, erro: String(err.message || err).slice(0, 300) }) + '\n')
    } finally {
      if (baixado && !manter && arq) { try { fs.unlinkSync(arq) } catch {} }
    }
  }
  console.log(`fatia ${k}/${n}: ${ok} medidos, ${erros} com erro`)
}
