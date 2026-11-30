// A recentragem em uso é reprodutível a partir dos registros do lote versionados (dados/normas),
// com a ferramenta que vai refazê-la quando o volume suave mudar de método (tools/recentragem_lote.mjs).
import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync, spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const RAIZ = fileURLToPath(new URL('../../', import.meta.url))
const rodar = (...args) => execFileSync(process.execPath, [path.join(RAIZ, 'tools/recentragem_lote.mjs'), ...args], { cwd: RAIZ, encoding: 'utf8' })

test('recentragem pelo lote: com o volume em uso, reproduz os coeficientes do arquivo embarcado', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rec-'))
  const saida = path.join(tmp, 'rec.json')
  const txt = rodar('dados/normas', '--volume', 'top3', '--bootstrap', '50', '--saida', saida, '--doc', path.join(tmp, 'rec.md'))
  assert.match(txt, /201 exames de ds004856, volume top3; 19 estruturas/)
  assert.match(txt, /maior \|Δ\| em a ou e = 0\.0000 z; em c ou d = 0\.00e\+0/)
  const novo = JSON.parse(fs.readFileSync(saida, 'utf8'))
  const emUso = JSON.parse(fs.readFileSync(path.join(RAIZ, 'models/normative/recentragem_synthseg.json'), 'utf8'))
  assert.equal(novo.volumeSuave, undefined, 'arquivo top3 não declara o campo (ausente = top3)')
  assert.deepEqual(novo.idadeFaixa, emUso.idadeFaixa); assert.deepEqual(novo.sexo, emUso.sexo); assert.equal(novo.n, emUso.n)
  for (const [k, e] of Object.entries(emUso.estruturas)) {
    for (const c of ['a', 'c', 'd', 'e', 'n', 'excluidos']) assert.equal(novo.estruturas[k][c], e[c], `${k}.${c}`)
    // o DP do resíduo vem de uma validação cruzada cujas partes dependem da ordem dos sujeitos
    // (a do arquivo em uso não ficou registrada): confere só de perto
    assert.ok(Math.abs(novo.estruturas[k].dpResiduo - e.dpResiduo) < 0.03, `${k}.dpResiduo`)
  }
  assert.match(fs.readFileSync(path.join(tmp, 'rec.md'), 'utf8'), /não refaz/)
  fs.rmSync(tmp, { recursive: true })
})

test('recentragem pelo lote: sem registros do método pedido, para com erro', () => {
  // os registros versionados em dados/normas só têm o volume top3
  const r = spawnSync(process.execPath, [path.join(RAIZ, 'tools/recentragem_lote.mjs'), 'dados/normas', '--volume', 'exato'], { cwd: RAIZ, encoding: 'utf8' })
  assert.equal(r.status, 1)
  assert.match(r.stderr, /mínimo 30/)
})
