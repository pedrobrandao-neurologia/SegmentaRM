#!/usr/bin/env node
// Reduz o arquivo de z exato do R (tools/normas_ajuste.R grava val/normas_segmentarm_exato_R.json:
// 40 pontos por medida = 2 sexos × 4 idades × 5 valores) para servir de fixture de teste quando as
// medidas são muitas (normas das parcelas: 136). Fica com 12 pontos por medida, escolhidos pela
// posição: nas idades 1 e 3, os valores extremos (as caudas, onde a SHASH mais difere da normal);
// nas idades 2 e 4, o valor do meio. Nada é recalculado.
//
//   node tools/fixture_reduzir.mjs <exato_R.json> <fixture.json>
import fs from 'node:fs'

export function reduzirFixture (pontos) {
  const porMedida = new Map()
  for (const p of pontos) { const k = p.fen + '|' + p.sexo; if (!porMedida.has(k)) porMedida.set(k, []); porMedida.get(k).push(p) }
  const out = []
  for (const lista of porMedida.values()) {
    const idades = [...new Set(lista.map(p => p.idade))].sort((a, b) => a - b)
    idades.forEach((id, i) => {
      const v = lista.filter(p => p.idade === id).sort((a, b) => a.v - b.v)
      if (i % 2 === 0) out.push(v[0], v[v.length - 1]); else out.push(v[(v.length - 1) >> 1])
    })
  }
  return out
}

if (process.argv[1] && process.argv[1].endsWith('fixture_reduzir.mjs')) {
  const [entrada, saida] = process.argv.slice(2)
  if (!entrada || !saida) { console.error('uso: node tools/fixture_reduzir.mjs <exato_R.json> <fixture.json>'); process.exit(2) }
  const pontos = JSON.parse(fs.readFileSync(entrada, 'utf8'))
  const r = reduzirFixture(pontos)
  fs.writeFileSync(saida, JSON.stringify(r) + '\n')
  console.log(`${pontos.length} pontos de ${new Set(pontos.map(p => p.fen)).size} medidas → ${r.length} pontos em ${saida}`)
}
