#!/usr/bin/env node
// Rótulos em português e ordem de leitura das medidas das normas das parcelas (ctx-*, lobo-*,
// esp-*), para os relatórios feitos em R (tools/normas_centis.R, variável NORMAS_ROTULOS).
// Os nomes saem de lib/labels.js, os mesmos da tela do app.
//
//   node tools/parcelas_rotulos.mjs <normas das parcelas .json> > rotulos.csv
//   node tools/parcelas_rotulos.mjs --assimetria <tabela.csv de reteste_preparar --parcelas> > rotulos_ia.csv
//
// Com --assimetria, rotula as colunas IA_lobo_* e IA_ctx_* da tabela (sem lado), para
// tools/referencia_assimetria_dkt.R (variável REF_ROTULOS).
//
// Saída: CSV com as colunas chave e rotulo, na ordem: lobos, espessura por hemisfério, volume
// das parcelas (por lobo, E e D juntos) e espessura das parcelas (na mesma ordem).
import fs from 'node:fs'
import { ptNameOf, lobeOf, LOBE_PT } from '../lib/labels.js'

export function rotulosDasParcelas (chaves) {
  const tem = new Set(chaves)
  const semLado = (s) => s.replace(/ — (esquerdo|direito)$/, '')
  const nomeLobo = (l) => LOBE_PT[l] || LOBE_PT[l === 'insula' ? 'ínsula' : l] || l
  const base = (re) => [...new Set(chaves.map(k => (k.match(re) || [])[1]).filter(Boolean))]
  const lobos = base(/^lobo-[lr]h-(.+)$/).sort()
  const parcelas = [...new Set([...base(/^ctx-[lr]h-(.+)$/), ...base(/^esp-[lr]h-(.+)$/)])]
    .sort((a, b) => (lobeOf('ctx-lh-' + a) + a).localeCompare(lobeOf('ctx-lh-' + b) + b))
  const out = []
  const par = (prefixo, nome, rotulo) => { for (const [h, l] of [['lh', 'E'], ['rh', 'D']]) { const k = `${prefixo}-${h}${nome ? '-' + nome : ''}`; if (tem.has(k)) out.push([k, `${rotulo} ${l}`]) } }
  for (const l of lobos) par('lobo', l, nomeLobo(l))
  par('esp', '', 'Espessura: hemisfério')
  for (const p of parcelas) par('ctx', p, semLado(ptNameOf('ctx-lh-' + p)))
  for (const p of parcelas) par('esp', p, 'Espessura: ' + semLado(ptNameOf('ctx-lh-' + p)))
  for (const k of chaves) if (!out.some(([c]) => c === k)) out.push([k, k])
  return out
}

/** colunas IA_lobo_<lobo> e IA_ctx_<parcela> → [[coluna, rótulo sem lado]], lobos antes das parcelas */
export function rotulosDaAssimetria (colunas) {
  const semLado = (s) => s.replace(/ — (esquerdo|direito)$/, '')
  const nomeLobo = (l) => LOBE_PT[l] || LOBE_PT[l === 'insula' ? 'ínsula' : l] || l
  const lobos = colunas.filter(c => /^IA_lobo_/.test(c)).sort()
  const parcelas = colunas.filter(c => /^IA_ctx_/.test(c)).sort((a, b) => { const pa = a.slice(7); const pb = b.slice(7); return (lobeOf('ctx-lh-' + pa) + pa).localeCompare(lobeOf('ctx-lh-' + pb) + pb) })
  return [...lobos.map(c => [c, nomeLobo(c.slice(8))]), ...parcelas.map(c => [c, semLado(ptNameOf('ctx-lh-' + c.slice(7)))])]
}

if (process.argv[1] && process.argv[1].endsWith('parcelas_rotulos.mjs')) {
  const args = process.argv.slice(2)
  const ia = args[0] === '--assimetria'
  const arq = ia ? args[1] : args[0]
  if (!arq) { console.error('uso: node tools/parcelas_rotulos.mjs <normas das parcelas .json> | --assimetria <tabela.csv>'); process.exit(2) }
  const esc = (s) => /[",]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
  const pares = ia
    ? rotulosDaAssimetria(fs.readFileSync(arq, 'utf8').split(/\r?\n/, 1)[0].split(',').map(c => c.replace(/"/g, '')))
    : rotulosDasParcelas(Object.keys(JSON.parse(fs.readFileSync(arq, 'utf8')).fenotipos))
  console.log(['chave,rotulo', ...pares.map(([k, r]) => `${esc(k)},${esc(r)}`)].join('\n'))
}
