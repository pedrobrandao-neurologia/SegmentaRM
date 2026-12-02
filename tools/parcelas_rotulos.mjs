#!/usr/bin/env node
// Rótulos em português e ordem de leitura das medidas das normas das parcelas (ctx-*, lobo-*,
// esp-*), para os relatórios feitos em R (tools/normas_centis.R, variável NORMAS_ROTULOS).
// Os nomes saem de lib/labels.js, os mesmos da tela do app.
//
//   node tools/parcelas_rotulos.mjs <normas das parcelas .json> > rotulos.csv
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

if (process.argv[1] && process.argv[1].endsWith('parcelas_rotulos.mjs')) {
  const arq = process.argv[2]
  if (!arq) { console.error('uso: node tools/parcelas_rotulos.mjs <normas das parcelas .json>'); process.exit(2) }
  const chaves = Object.keys(JSON.parse(fs.readFileSync(arq, 'utf8')).fenotipos)
  const esc = (s) => /[",]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
  console.log(['chave,rotulo', ...rotulosDasParcelas(chaves).map(([k, r]) => `${esc(k)},${esc(r)}`)].join('\n'))
}
