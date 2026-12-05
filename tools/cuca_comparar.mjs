#!/usr/bin/env node
// Compara dois arquivos de dados do relatório CUCA campo a campo e lista as diferenças, sem ajustar
// nada. Uso típico: o `_relatorio_dados.json` do pacote .zip de um exame contra um arquivo de
// referência. Roda no seu computador; nada é enviado. Imagens (data URL) são comparadas só pelo
// tamanho, e os valores não são impressos por inteiro quando longos.
//
//   node tools/cuca_comparar.mjs referencia.json exame_relatorio_dados.json
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const curto = (v) => {
  if (typeof v === 'string' && v.startsWith('data:')) return `[imagem, ${v.length} caracteres]`
  const s = JSON.stringify(v)
  return s === undefined ? 'ausente' : s.length > 90 ? s.slice(0, 87) + '…' : s
}

/** chave estável dos itens de lista (id, ref, rotulo, nome ou k), para parear por conteúdo e não por posição */
const chaveDe = (x) => x && typeof x === 'object' ? (x.id ?? x.ref ?? x.rotulo ?? x.nome ?? x.k ?? null) : null

export function diferencas (a, b, caminho = '', saida = []) {
  if (a === b || (Number.isNaN(a) && Number.isNaN(b)) || (Object.is(a, -0) && Object.is(b, -0))) return saida
  const ta = Array.isArray(a) ? 'lista' : a === null ? 'null' : typeof a
  const tb = Array.isArray(b) ? 'lista' : b === null ? 'null' : typeof b
  if (ta !== tb || (ta !== 'object' && ta !== 'lista')) {
    if (ta === 'number' && tb === 'number' && Object.is(a, b)) return saida
    saida.push(`${caminho || '(raiz)'}: ${curto(a)} → ${curto(b)}`)
    return saida
  }
  if (ta === 'lista') {
    const comChave = a.length && b.length && a.every(x => chaveDe(x) != null) && b.every(x => chaveDe(x) != null)
    if (comChave) {
      const mb = new Map(b.map(x => [String(chaveDe(x)), x])); const vistos = new Set()
      for (const x of a) { const k = String(chaveDe(x)); vistos.add(k); if (mb.has(k)) diferencas(x, mb.get(k), `${caminho}[${k}]`, saida); else saida.push(`${caminho}[${k}]: só no primeiro`) }
      for (const k of mb.keys()) if (!vistos.has(k)) saida.push(`${caminho}[${k}]: só no segundo`)
    } else {
      if (a.length !== b.length) saida.push(`${caminho}: ${a.length} itens → ${b.length} itens`)
      for (let i = 0; i < Math.min(a.length, b.length); i++) diferencas(a[i], b[i], `${caminho}[${i}]`, saida)
    }
    return saida
  }
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const c = caminho ? `${caminho}.${k}` : k
    if (!(k in a)) saida.push(`${c}: só no segundo (${curto(b[k])})`)
    else if (!(k in b)) saida.push(`${c}: só no primeiro (${curto(a[k])})`)
    else diferencas(a[k], b[k], c, saida)
  }
  return saida
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [x, y] = process.argv.slice(2)
  if (!x || !y) { console.error('uso: node tools/cuca_comparar.mjs referencia.json exame_relatorio_dados.json'); process.exit(2) }
  const d = diferencas(JSON.parse(fs.readFileSync(x, 'utf8')), JSON.parse(fs.readFileSync(y, 'utf8')))
  console.log(d.length ? d.join('\n') + `\n${d.length} diferenças` : 'nenhuma diferença')
}
