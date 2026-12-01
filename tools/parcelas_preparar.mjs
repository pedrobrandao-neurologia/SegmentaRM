#!/usr/bin/env node
// Tabela das parcelas corticais para o ajuste das normas (tools/normas_ajuste.R) a partir dos
// registros do lote com --dkt (tools/normas_lote.mjs). OFFLINE: só lê números.
//
//   node tools/parcelas_preparar.mjs <pasta com resultados_*.jsonl (ou subpastas)> tabela.csv
//
// Colunas, além de id, base, sítio, idade, sexo e equipamento:
//   ctx-lh-<parcela>, ctx-rh-<parcela>   volume principal da parcela, mm³ (córtex suave do
//                                        hemisfério redistribuído na proporção do volume rígido)
//   lobo-lh-<lobo>, lobo-rh-<lobo>       soma das parcelas do lobo (lib/labels.js, lobeOf)
//   esp-lh-<parcela>, esp-rh-<parcela>   espessura média da parcela, mm
//   esp-lh, esp-rh                       espessura média do hemisfério, mm
// e, para conferência: cortexSemParcela (mm³ de córtex que ficou sem parcela), porteIgual (a
// conformação do NiiVue foi igual à do porte) e extremosDiferem (o mínimo ou o máximo do bloco
// central difere do da imagem inteira: docs/validacao/parcelacao_node.md, seção 3).
// Exame sem `parcelas` é contado e fica fora; o mesmo id não entra duas vezes.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { lobeOf } from '../lib/labels.js'

const SEM_ACENTO = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '')

/** medidas de um registro do lote com --dkt: volume principal por parcela, soma por lobo,
 *  espessura por parcela e por hemisfério, e as colunas de conferência */
export function medidasDasParcelas (r) {
  const o = {}
  const lobos = {}
  for (const [nome, v] of Object.entries(r.parcelas)) {
    o[nome] = v.p
    const m = nome.match(/^ctx-(lh|rh)-/)
    const lobo = m && lobeOf(nome)
    if (lobo) { const k = `lobo-${m[1]}-${SEM_ACENTO(lobo)}`; lobos[k] = (lobos[k] || 0) + v.p }
  }
  Object.assign(o, lobos)
  for (const [nome, e] of Object.entries(r.espessura || {})) o[nome.replace(/^ctx-/, 'esp-')] = Array.isArray(e) ? e[0] : e
  const h = r.espessuraHemisferios || {}
  if (h.lh) o['esp-lh'] = h.lh.espessura_media_mm
  if (h.rh) o['esp-rh'] = h.rh.espessura_media_mm
  o.cortexSemParcela = Object.values(r.cortexSemParcela || {}).reduce((a, e) => a + (e.p || 0), 0)
  const d = r.dkt || {}
  o.porteIgual = d.conformacaoPorteIgual == null ? null : (d.conformacaoPorteIgual ? 1 : 0)
  const e = d.escala
  // tolerância relativa de 1e-6: nos registros dos primeiros lotes os extremos da imagem inteira
  // foram medidos em precisão simples e os do bloco, em dupla; iguais a menos do arredondamento
  const dif = (a, b) => Math.abs(a - b) > 1e-6 * Math.max(Math.abs(a), Math.abs(b), 1)
  o.extremosDiferem = e && e.minimoImagem != null ? ((dif(e.minimoImagem, e.minimoBloco) || dif(e.maximoImagem, e.maximoBloco)) ? 1 : 0) : null
  o.razaoMaximos = e && e.maximoImagem != null && e.maximoBloco ? e.maximoImagem / e.maximoBloco : null
  return o
}

/** registros do lote → linhas da tabela (objetos) e contagens */
export function tabelaDasParcelas (registros) {
  const linhas = []; const vistos = new Set(); let semParcelas = 0; let repetidos = 0
  for (const r of [...registros].sort((a, b) => String(a.id).localeCompare(String(b.id)))) {
    if (!r || !r.id) continue
    if (!r.parcelas || !(r.idade > 0)) { semParcelas++; continue }
    if (vistos.has(r.id)) { repetidos++; continue }
    vistos.add(r.id)
    linhas.push({ id: r.id, base: r.base, sitio: r.sitio, idade: r.idade, sexo: r.sexo, fabricante: r.fabricante, modelo: r.modelo, campo: r.campo, ...medidasDasParcelas(r) })
  }
  return { linhas, semParcelas, repetidos }
}

/** lê resultados_*.jsonl da pasta e das subpastas diretas */
export function lerRegistros (pasta) {
  const arquivos = []
  for (const f of fs.readdirSync(pasta).sort()) {
    const p = path.join(pasta, f)
    if (/^resultados_.*\.jsonl$/.test(f)) arquivos.push(p)
    else if (fs.statSync(p).isDirectory()) for (const g of fs.readdirSync(p).sort()) if (/^resultados_.*\.jsonl$/.test(g)) arquivos.push(path.join(p, g))
  }
  const registros = []; let ilegiveis = 0
  for (const a of arquivos) for (const l of fs.readFileSync(a, 'utf8').split('\n')) { if (l.trim()) { try { registros.push(JSON.parse(l)) } catch { ilegiveis++ } } }
  return { registros, arquivos, ilegiveis }
}

export function paraCsv (linhas) {
  const fixas = ['id', 'base', 'sitio', 'idade', 'sexo', 'fabricante', 'modelo', 'campo']
  const resto = [...new Set(linhas.flatMap(Object.keys))].filter(c => !fixas.includes(c)).sort()
  const cols = [...fixas, ...resto]
  const esc = (x) => x == null ? 'NA' : typeof x === 'string' ? `"${x.replace(/"/g, '""')}"` : (typeof x === 'number' && !isFinite(x)) ? 'NA' : String(x)
  return [cols.join(','), ...linhas.map(l => cols.map(c => esc(l[c])).join(','))].join('\n') + '\n'
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const [RES, SAIDA] = process.argv.slice(2)
  if (!RES || !SAIDA) { console.error('uso: node tools/parcelas_preparar.mjs <resultados> <tabela.csv>'); process.exit(2) }
  const { registros, arquivos, ilegiveis } = lerRegistros(RES)
  const { linhas, semParcelas, repetidos } = tabelaDasParcelas(registros)
  fs.writeFileSync(SAIDA, paraCsv(linhas))
  const n = (k) => linhas.filter(l => l[k] === 1).length
  console.log(`${linhas.length} exames com parcelas, de ${arquivos.length} arquivo(s); sem parcelas: ${semParcelas}; repetidos: ${repetidos}; linhas ilegíveis: ${ilegiveis}`)
  console.log(`conformação igual à do porte: ${n('porteIgual')} de ${linhas.filter(l => l.porteIgual != null).length}; extremos do bloco central diferentes dos da imagem inteira: ${n('extremosDiferem')} de ${linhas.filter(l => l.extremosDiferem != null).length}; com córtex sem parcela: ${linhas.filter(l => l.cortexSemParcela > 0).length}`)
}
