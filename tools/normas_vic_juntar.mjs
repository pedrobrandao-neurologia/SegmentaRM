#!/usr/bin/env node
// Arquivo de normas com o tamanho da cabeça para o app, a partir das saídas de normas_ajuste.R com NORMAS_VIC=1.
//   node tools/normas_vic_juntar.mjs saida.json versao parte1.json [parte2.json …]
// Junta as partes (o ajuste pode ser dividido por medida), tira o que o app não usa (efeito de cada sítio, BIC,
// dados de cada sítio) e arredonda a curva. As partes têm de vir da mesma tabela.
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'

export function juntarNormasVic (partes, versao) {
  const a = partes[0]
  for (const p of partes) {
    if (!p.vic || p.n !== a.n || p.nSitios !== a.nSitios || p.vic.ref !== a.vic.ref || p.vic.nSemVic !== a.vic.nSemVic) throw new Error('as partes não são da mesma tabela')
  }
  const fen = {}
  const arred = (x, k) => x.map(v => +v.toFixed(k))
  for (const p of partes) {
    for (const [k, f] of Object.entries(p.fenotipos)) {
      if (fen[k]) throw new Error('medida repetida: ' + k)
      const { blup, bic, sigmaSitioGamlss, excluidos, ...resto } = f
      for (const s of ['F', 'M']) resto[s] = { ...f[s], mu: arred(f[s].mu, 5), sigma: arred(f[s].sigma, 5) }
      if (f.epMuZ) resto.epMuZ = { F: arred(f.epMuZ.F, 3), M: arred(f.epMuZ.M, 3) }
      fen[k] = resto
    }
  }
  const { fenotipos, sitios, ativoPorPadrao, ...geral } = a
  const faixaVic = [0, 1].map(i => Math.round(a.vic.faixa[i]))
  return { ...geral, versao, vic: { ...a.vic, faixa: faixaVic }, fenotipos: fen }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [SAIDA, VERSAO, ...PARTES] = process.argv.slice(2)
  if (!PARTES.length) { console.error('uso: node tools/normas_vic_juntar.mjs saida.json versao parte1.json [parte2.json …]'); process.exit(2) }
  const o = juntarNormasVic(PARTES.map(f => JSON.parse(fs.readFileSync(f, 'utf8'))), VERSAO)
  fs.writeFileSync(SAIDA, JSON.stringify(o) + '\n')
  console.log(`→ ${SAIDA}: ${Object.keys(o.fenotipos).length} medidas, n = ${o.n}, ${o.nSitios} sítios, ${(fs.statSync(SAIDA).size / 1024).toFixed(0)} kB`)
}
