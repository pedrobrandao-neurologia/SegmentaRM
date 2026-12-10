#!/usr/bin/env node
// Gera models/normative/erro_medida.json com o erro MEDIDO no teste-reteste do próprio app, no lugar
// do erro tomado da literatura (docs/validacao/protocolo_desempenho_tecnico.md, seções 6 e 8):
//
//   intraPct = wCV (%) da combinação entre bases na condição "outro dia, mesmo scanner"
//   entrePct = wCV (%) da combinação entre bases na condição "outro scanner"
//
// com o intervalo de 95% (bootstrap de sujeitos), o número de pessoas e de exames e as bases de
// cada um. Entrada: a pasta que tools/reteste_analise.R escreve (combinado.csv e resumo.json).
//
//   node tools/erro_medida_gerar.mjs <pasta da análise> --volume top3|exato [--saida arquivo.json] [--parcelas]
//
// --parcelas gera o arquivo das medidas do passo DKT (models/normative/erro_medida_parcelas.json):
// volume por parcela e por lobo e espessura por parcela e por hemisfério, a partir da análise feita
// com RETESTE_FENOTIPOS='^(ctx|lobo|esp)\.' sobre a tabela de tools/reteste_preparar.mjs --parcelas.
// As chaves são todas as medidas ctx-, lobo- e esp- que a análise traz.
//
// --cerebelo gera o arquivo das medidas do CerebNet (models/normative/erro_medida_cerebelo.json), a
// partir da análise feita com RETESTE_FENOTIPOS='^cbm\\.' sobre a tabela de tools/reteste_preparar.mjs
// --cerebelo; não usa --volume (o volume do cerebelo tem um método só).
//
// --medula gera o arquivo das janelas da medula cervical (models/normative/erro_medida_medula.json), a
// partir da análise feita com RETESTE_FENOTIPOS='^med\\.' sobre a tabela de tools/medula_preparar.mjs
// --manifesto dados/reteste/manifesto.json; não usa --volume.
//
// --volume diz com que volume suave a tabela da análise foi feita (tools/reteste_preparar.mjs
// --volume); vai para o campo volumeSuave do arquivo. Sem --saida, só imprime a tabela.
// Não há regra de arredondamento além de 3 algarismos significativos; nenhum valor é descartado.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const CONDICAO_INTRA = 'mesmo_scanner_outro_dia'
export const CONDICAO_ENTRE = 'entre_scanners'
// chaves do app que têm z (normas) ou entram na comparação com exame anterior
const PARES = ['Thalamus', 'Caudate', 'Putamen', 'Pallidum', 'Hippocampus', 'Amygdala', 'Accumbens-area', 'Inf-Lat-Vent', 'Lateral-Ventricle']
export const CHAVES = ['TCV', 'CortexVol', 'CerebralWhiteMatterVol', 'SubCortGrayVol', 'VentricleVol', 'CerebellumVol', 'BrainStemVol',
  ...PARES.flatMap(p => [`Left-${p}`, `Right-${p}`]), 'vic']

/** CSV simples (campos entre aspas, sem vírgula dentro dos que importam aqui) → objetos */
export function lerCsv (txt) {
  const linhas = txt.split(/\r?\n/).filter(Boolean)
  const campos = (l) => { const o = []; let c = ''; let q = false; for (const ch of l) { if (ch === '"') q = !q; else if (ch === ',' && !q) { o.push(c); c = '' } else c += ch } o.push(c); return o }
  const cab = campos(linhas[0])
  return linhas.slice(1).map(l => { const v = campos(l); return Object.fromEntries(cab.map((k, i) => [k, v[i]])) })
}

const num = (x) => (x == null || x === '' || x === 'NA' ? null : +x)
const s3 = (x) => (x == null || !isFinite(x) ? null : +x.toPrecision(3))

/**
 * @param combinado  linhas de combinado.csv (tools/reteste_analise.R)
 * @param opts       { volume: 'top3'|'exato', resumo: conteúdo de resumo.json, gerado: 'aaaa-mm-dd' }
 * @returns conteúdo do arquivo de erro de medida
 */
export function gerarErroDeMedida (combinado, { volume = 'top3', resumo = null, gerado = new Date().toISOString().slice(0, 10), parcelas = false, cerebelo = false, medula = false } = {}) {
  // a análise em R troca "-" por "." no nome das colunas: Left.Inf.Lat.Vent → Left-Inf-Lat-Vent
  const chaveDe = (m) => String(m).replace(/\./g, '-')
  const por = {}
  for (const l of combinado) {
    const k = chaveDe(l.medida)
    ;(por[k] = por[k] || {})[l.condicao] = l
  }
  const lado = (l) => l && num(l.wcv_pct) != null
    ? { pct: s3(num(l.wcv_pct)), ic95: num(l.wcv_inf) != null && num(l.wcv_sup) != null ? [s3(num(l.wcv_inf)), s3(num(l.wcv_sup))] : null, pessoas: num(l.n_pessoas), exames: num(l.n_exames), bases: String(l.bases || '').split('+').filter(Boolean) }
    : null
  const estruturas = {}; const semMedida = []
  // medidas do passo DKT: as que a análise traz, na ordem volume por parcela, lobo, espessura
  const ordemP = (k) => (/^ctx-/.test(k) ? 0 : /^lobo-/.test(k) ? 1 : 2)
  const chaves = medula
    ? Object.keys(por).filter(k => /^med-/.test(k)).sort((x, y) => x.localeCompare(y))
    : cerebelo
      ? Object.keys(por).filter(k => /^cbm-/.test(k)).sort((x, y) => x.localeCompare(y))
      : parcelas
        ? Object.keys(por).filter(k => /^(ctx|lobo|esp)-/.test(k)).sort((x, y) => ordemP(x) - ordemP(y) || x.localeCompare(y))
        : CHAVES
  for (const k of chaves) {
    const intra = lado(por[k] && por[k][CONDICAO_INTRA]); const entre = lado(por[k] && por[k][CONDICAO_ENTRE])
    if (!intra && !entre) { semMedida.push(k); continue }
    estruturas[k] = {
      ...(intra ? { intraPct: intra.pct, intraIc95: intra.ic95, intraN: { pessoas: intra.pessoas, exames: intra.exames, bases: intra.bases } } : {}),
      ...(entre ? { entrePct: entre.pct, entreIc95: entre.ic95, entreN: { pessoas: entre.pessoas, exames: entre.exames, bases: entre.bases } } : {}),
      fonte: 'medido',
      aproximado: false
    }
  }
  const semEntre = Object.keys(estruturas).filter(k => estruturas[k].intraPct != null && estruturas[k].entrePct == null)
  if (medula) {
    return {
      versao: '1.0',
      gerado,
      descricao: 'Erro de medida da área de seção transversa da medula cervical do CUCA (média por janela de distância à junção pontomedular), medido em exames repetidos de bases abertas (docs/validacao/desempenho_tecnico_medula.md; protocolo em docs/validacao/protocolo_desempenho_tecnico.md). intraPct = coeficiente de variação intrassujeito (%) entre exames do mesmo scanner em dias diferentes; entrePct = entre scanners diferentes. Combinação entre bases pela variância intrassujeito agrupada, ponderada pelos graus de liberdade. IC de 95% por bootstrap de sujeitos.',
      fontes: { medido: `Teste-reteste do CUCA com o passo da medula em bases abertas${resumo ? ` (${resumo.exames} exames de ${resumo.pessoas} pessoas na análise)` : ''}; tools/medula_lote.mjs → tools/medula_preparar.mjs --manifesto → tools/reteste_analise.R → tools/erro_medida_gerar.mjs --medula` },
      semMedida,
      estruturas
    }
  }
  if (cerebelo) {
    return {
      versao: '1.0',
      gerado,
      descricao: 'Erro de medida das medidas do cerebelo do CUCA (volume das 27 estruturas do CerebNet e dos três agregados), medido em exames repetidos de bases abertas (docs/validacao/desempenho_tecnico_cerebelo.md; protocolo em docs/validacao/protocolo_desempenho_tecnico.md). intraPct = coeficiente de variação intrassujeito (%) entre exames do mesmo scanner em dias diferentes; entrePct = entre scanners diferentes. Volume com correção de volume parcial sobre a imagem conformada.',
      fontes: { medido: `Teste-reteste do CUCA com o passo do cerebelo em bases abertas${resumo ? ` (${resumo.exames} exames de ${resumo.pessoas} pessoas na análise)` : ''}; tools/normas_lote.mjs --cerebnet → tools/cerebelo_juntar.mjs → tools/reteste_preparar.mjs --cerebelo → tools/reteste_analise.R → tools/erro_medida_gerar.mjs --cerebelo` },
      semMedida,
      estruturas
    }
  }
  if (parcelas) {
    return {
      versao: '1.0',
      gerado,
      volumeSuave: volume,
      descricao: 'Erro de medida das medidas do passo DKT do SegmentaRM (volume por parcela cortical e por lobo, espessura por parcela e por hemisfério), medido em exames repetidos de bases abertas (docs/validacao/desempenho_tecnico_parcelas.md; protocolo em docs/validacao/protocolo_desempenho_tecnico.md). intraPct = coeficiente de variação intrassujeito (%) entre exames do mesmo scanner em dias diferentes; entrePct = o mesmo entre scanners. Para a espessura, o coeficiente é o da espessura em mm, na escala do logaritmo. Combinação entre bases pela variância intrassujeito agrupada, ponderada pelos graus de liberdade. IC de 95% por bootstrap de sujeitos.',
      fontes: { medido: `Teste-reteste do SegmentaRM com o passo DKT em bases abertas${resumo ? ` (${resumo.exames} exames de ${resumo.pessoas} pessoas na análise)` : ''}; tools/normas_lote.mjs --dkt → tools/reteste_preparar.mjs --parcelas → tools/reteste_analise.R → tools/erro_medida_gerar.mjs --parcelas` },
      semMedida,
      estruturas
    }
  }
  return {
    versao: '2.0',
    gerado,
    volumeSuave: volume,
    descricao: 'Erro de medida do SegmentaRM medido em exames repetidos de bases abertas (docs/validacao/desempenho_tecnico.md; protocolo em docs/validacao/protocolo_desempenho_tecnico.md). intraPct = coeficiente de variação intrassujeito (%) entre exames do mesmo scanner em dias diferentes; entrePct = o mesmo entre scanners. Combinação entre bases pela variância intrassujeito agrupada, ponderada pelos graus de liberdade. IC de 95% por bootstrap de sujeitos.',
    fontes: { medido: `Teste-reteste do SegmentaRM em bases abertas${resumo ? ` (${resumo.exames} exames de ${resumo.pessoas} pessoas na análise)` : ''}; tools/reteste_analise.R → tools/erro_medida_gerar.mjs` },
    // razão entre o erro entre scanners e o do mesmo scanner, herdada da versão 1.0 do arquivo
    // (literatura): só entra se alguma estrutura tiver o erro do mesmo scanner e não o entre scanners
    ...(semEntre.length ? { fatorEntreSemMedida: 1.77, notaFatorEntre: `Valor da literatura (versão 1.0 deste arquivo), usado só nas estruturas sem erro entre scanners medido: ${semEntre.join(', ')}.` } : {}),
    semMedida,
    estruturas
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2)
  const opc = (k) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : null }
  const volume = opc('--volume'); const saida = opc('--saida')
  const parcelas = args.includes('--parcelas'); if (parcelas) args.splice(args.indexOf('--parcelas'), 1)
  const cerebelo = args.includes('--cerebelo'); if (cerebelo) args.splice(args.indexOf('--cerebelo'), 1)
  const medula = args.includes('--medula'); if (medula) args.splice(args.indexOf('--medula'), 1)
  const [pasta] = args
  if (!pasta || (!cerebelo && !medula && !['top3', 'exato'].includes(volume))) { console.error('uso: node tools/erro_medida_gerar.mjs <pasta da análise> --volume top3|exato [--saida arquivo.json] [--parcelas]'); process.exit(2) }
  const comb = lerCsv(fs.readFileSync(path.join(pasta, 'combinado.csv'), 'utf8'))
  const resumo = fs.existsSync(path.join(pasta, 'resumo.json')) ? JSON.parse(fs.readFileSync(path.join(pasta, 'resumo.json'), 'utf8')) : null
  const j = gerarErroDeMedida(comb, { volume, resumo, parcelas, cerebelo, medula })
  if (saida) fs.writeFileSync(saida, JSON.stringify(j, null, 1) + '\n')
  const f = (x) => (x == null ? '—' : String(x).replace('.', ','))
  console.log(`volume ${volume}: ${Object.keys(j.estruturas).length} estruturas com erro medido${j.semMedida.length ? `; sem medida: ${j.semMedida.join(', ')}` : ''}${saida ? ' → ' + saida : ''}`)
  for (const [k, e] of Object.entries(j.estruturas)) console.log(`  ${k.padEnd(26)} mesmo scanner ${f(e.intraPct)}% ${e.intraIc95 ? `[${f(e.intraIc95[0])}; ${f(e.intraIc95[1])}]` : ''} (${e.intraN ? e.intraN.pessoas : '—'} pessoas)   entre scanners ${f(e.entrePct)}% ${e.entreIc95 ? `[${f(e.entreIc95[0])}; ${f(e.entreIc95[1])}]` : ''} (${e.entreN ? e.entreN.pessoas : '—'} pessoas)`)
}
