#!/usr/bin/env node
// Pacote das normas com bases de acesso controlado (OFFLINE): o único resultado que pode sair do computador
// de quem tem os termos. Confere que não há dado por pessoa e que os agradecimentos exigidos estão escritos;
// com qualquer problema, não grava nada.
//
//   node tools/normas_pacote.mjs <normas.json> <pasta de saída> <manifesto_*.json…>
//
// Sai: normas_candidatas.json (só coeficientes) e resumo.md (contagens e largura do IC). O relatório de
// tools/normas_relatorio.py NÃO entra: ele traz a idade mínima e máxima de cada sítio.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { relatorio } from './normas_ic.mjs'

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const CONTROLADAS = ['oasis1', 'oasis3', 'adni', 'hcpa']
export const MIN_SITIO = 5
// código de pessoa das três bases
const CODIGO = /OAS3\d{4}|OAS1_\d{4}|\d{3}_S_\d{4}|HCA\d{7}/

/** problemas que impedem o arquivo de sair (lista vazia = pode) */
export function problemas (normas, manifestos) {
  const p = []; const txt = JSON.stringify(normas)
  if (CODIGO.test(txt)) p.push('há código de pessoa no arquivo de normas')
  const ex = manifestos.flat()
  // o código da pessoa e o caminho do exame, onde quer que apareçam
  if (ex.some(e => txt.includes(JSON.stringify(e.id)) || (e.sujeito && String(e.sujeito).length >= 4 && txt.includes(String(e.sujeito))) || (e.arquivo && txt.includes(JSON.stringify(e.arquivo).slice(1, -1))))) p.push('há identificador ou caminho de exame do manifesto no arquivo de normas')
  for (const [s, v] of Object.entries(normas.sitios || {})) if (CONTROLADAS.includes(v.base) && v.n < MIN_SITIO) p.push(`sítio ${s} com menos de ${MIN_SITIO} pessoas`)
  for (const [b, v] of Object.entries(normas.bases || {})) {
    if (!CONTROLADAS.includes(b)) continue
    if (!v.agradecimento || /PENDENTE/.test(v.agradecimento)) p.push(`falta o agradecimento exigido pelo termo de ${v.nome}: escreva-o em agradecimentos.json e rode o ajuste de novo`)
  }
  if (!Object.keys(normas.bases || {}).some(b => CONTROLADAS.includes(b))) p.push('o arquivo não tem nenhuma base de acesso controlado')
  if (!Object.values(normas.fenotipos || {}).every(f => f.calibracao)) p.push('há medida sem os componentes de variância (etapa variancia)')
  // mínimo e máximo de idade exatos são a idade de uma pessoa
  const inteira = (x) => Number.isInteger(x) && (x % 10 === 0 || x === normas.idades[0])
  for (const [s, v] of Object.entries(normas.sitios || {})) if (CONTROLADAS.includes(v.base) && !(v.faixa || []).every(inteira)) p.push(`idade exata na faixa do sítio ${s}`)
  return p
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [arq, saida, ...mans] = process.argv.slice(2)
  if (!arq || !saida || !mans.length) { console.error('uso: node tools/normas_pacote.mjs <normas.json> <saída> <manifesto_*.json…>'); process.exit(2) }
  const ler = (f) => JSON.parse(fs.readFileSync(f, 'utf8'))
  const normas = ler(arq); const p = problemas(normas, mans.map(ler))
  if (p.length) { console.error('PACOTE NÃO GERADO:\n' + p.map(x => '  - ' + x).join('\n')); process.exit(1) }
  fs.mkdirSync(saida, { recursive: true })
  fs.writeFileSync(path.join(saida, 'normas_candidatas.json'), JSON.stringify(normas, null, 1) + '\n')
  const atual = ler(path.join(RAIZ, 'models/normative/normas_segmentarm_ampliadas.json'))
  const bases = Object.values(normas.bases).map(b => `- ${b.nome}: ${b.n} exames; ${b.licenca}${b.agradecimento ? `. ${b.agradecimento}` : ''}`).join('\n')
  fs.writeFileSync(path.join(saida, 'resumo.md'), relatorio(['normas em uso (ampliadas)', 'normas candidatas'], [atual, normas]) + '\n## Bases\n\n' + bases + '\n')
  console.log(`pacote conferido, sem dado por pessoa → ${saida}\n`)
  console.log(fs.readFileSync(path.join(saida, 'resumo.md'), 'utf8'))
}
