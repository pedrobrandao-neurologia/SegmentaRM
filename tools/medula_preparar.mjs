#!/usr/bin/env node
// Tabela da medula cervical para o ajuste das normas (tools/normas_ajuste.R) a partir dos registros do lote
// (tools/medula_lote.mjs). OFFLINE: só lê números.
//
//   node tools/medula_preparar.mjs <pasta com medula_*.jsonl> tabela.csv [--janelas 40:20,64:20,84:20]
//        [--margem mm] [--manifesto manifesto.json]
//
//   --margem mm      a janela só vale quando a máscara segue pelo menos mm além da borda inferior dela
//                    (padrão: MARGEM_DA_JANELA de lib/medula.js, a regra do app)
//   --manifesto arq  junta os campos do manifesto pelo id (teste-reteste: sessao, run, acq, rec, condicao,
//                    nota_qualidade), para a tabela de tools/reteste_analise.R
//
// Colunas, além de id, base, sítio, idade, sexo e equipamento:
//   med-pmj<centro>   área de seção transversa média (mm²) na janela de distância à junção pontomedular
//                     centrada em <centro> mm, calculada do PERFIL por corte com a regra do app
//                     (lib/medula-medida.js: mediaNaJanela). NA quando a janela não cabe no exame.
// e, para conferência: medEstado, medDe e medAte (alcance, mm), medVoxels, medPmjInstavel (0/1), medTocadas (0/1).
// Exame sem medida (junção ou medula não encontradas) entra com as áreas em NA. O mesmo id não entra duas vezes.
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { paraCsv } from './parcelas_preparar.mjs'
import { mediaNaJanela } from '../lib/medula-medida.js'
import { JANELAS, MARGEM_DA_JANELA } from '../lib/medula.js'

export function lerRegistrosDaMedula (pasta) {
  const registros = []; let ilegiveis = 0; const arquivos = fs.readdirSync(pasta).filter(f => /^medula_.*\.jsonl$/.test(f)).sort().map(f => path.join(pasta, f))
  for (const a of arquivos) for (const l of fs.readFileSync(a, 'utf8').split('\n')) { if (l.trim()) { try { registros.push(JSON.parse(l)) } catch { ilegiveis++ } } }
  return { registros, arquivos, ilegiveis }
}

/** perfil gravado pelo lote ([z, dist, área, voxels, ânguloAP, ânguloRL]) → cortes do app */
export const cortesDoPerfil = (perfil) => (perfil || []).map(([z, dist, area, voxels]) => ({ z, dist, area, voxels }))

export function tabelaDaMedula (registros, janelas = JANELAS.map(j => [j.centro, j.extensao]), margem = MARGEM_DA_JANELA, manifesto = null) {
  const vistos = new Set(); const linhas = []; let repetidos = 0; const estados = {}
  for (const r of registros) {
    if (!r || !r.id || !r.medula) continue
    if (vistos.has(r.id)) { repetidos++; continue }
    vistos.add(r.id)
    const m = r.medula; estados[m.estado] = (estados[m.estado] || 0) + 1
    const cortes = cortesDoPerfil(m.perfil); const ent = manifesto ? manifesto.get(r.id) || {} : null
    const o = { id: r.id, base: r.base, ...(ent ? { sujeito: ent.sujeito ?? r.sujeito ?? null, sessao: ent.sessao ?? null, run: ent.run ?? null, acq: ent.acq ?? null, rec: ent.rec ?? null } : {}), sitio: r.sitio, idade: r.idade, sexo: r.sexo, fabricante: r.fabricante ?? null, modelo: r.modelo ?? null, campo: r.campo ?? null, ...(ent ? { condicao: ent.condicao ?? null, nota_qualidade: ent.nota_qualidade ?? null } : {}) }
    for (const [c, e] of janelas) { const j = m.estado === 'ok' ? mediaNaJanela(cortes, c, e, margem) : null; o['med-pmj' + c] = j ? +j.media.toFixed(3) : null }
    o.medEstado = m.estado; o.medDe = m.alcance ? m.alcance.de : null; o.medAte = m.alcance ? m.alcance.ate : null; o.medVoxels = m.voxels ?? null
    o.medPmjInstavel = m.pmjInstavel ? 1 : 0; o.medTocadas = m.tocadas && m.tocadas.length ? 1 : 0
    linhas.push(o)
  }
  return { linhas, repetidos, estados }
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const args = process.argv.slice(2); const i = args.indexOf('--janelas')
  const janelas = i >= 0 ? args.splice(i, 2)[1].split(',').map(t => t.split(':').map(Number)) : undefined
  const im = args.indexOf('--margem'); const margem = im >= 0 ? +args.splice(im, 2)[1] : undefined
  const ia = args.indexOf('--manifesto'); const manifesto = ia >= 0 ? new Map(JSON.parse(fs.readFileSync(args.splice(ia, 2)[1], 'utf8')).map(e => [e.id, e])) : null
  const [RES, SAIDA] = args
  if (!RES || !SAIDA) { console.error('uso: node tools/medula_preparar.mjs <pasta com medula_*.jsonl> tabela.csv [--janelas 40:20,64:20,84:20] [--margem mm] [--manifesto manifesto.json]'); process.exit(2) }
  const { registros, arquivos, ilegiveis } = lerRegistrosDaMedula(RES)
  const { linhas, repetidos, estados } = tabelaDaMedula(registros, janelas, margem, manifesto)
  fs.writeFileSync(SAIDA, paraCsv(linhas))
  const cols = Object.keys(linhas[0] || {}).filter(c => /^med-pmj/.test(c))
  console.log(`${arquivos.length} arquivo(s), ${registros.length} registros (${ilegiveis} ilegíveis, ${repetidos} repetidos) → ${linhas.length} exames; estados ${JSON.stringify(estados)}`)
  for (const c of cols) { const v = linhas.map(l => l[c]).filter(x => x != null); console.log(`  ${c}: ${v.length} exames com a janela (${(100 * v.length / linhas.length).toFixed(0)}%), ${new Set(linhas.filter(l => l[c] != null).map(l => l.sitio)).size} sítios; média ${(v.reduce((a, b) => a + b, 0) / v.length).toFixed(1)} mm²`) }
}
