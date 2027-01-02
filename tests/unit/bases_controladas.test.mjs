// Normas com bases de acesso controlado: manifestos de ADNI, HCP-Aging e OASIS-3 em árvores sintéticas
// (nenhum dado real), o roteiro que se recusa a trabalhar dentro do repositório e o pacote que não deixa
// sair dado por pessoa. Os manifestos precisam de Python com pandas: sem ele, são pulados.
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { problemas } from '../../tools/normas_pacote.mjs'
import { lerNifti } from '../../tools/synthseg_node.mjs'
import { relatorio } from '../../tools/normas_ic.mjs'

const RAIZ = fileURLToPath(new URL('../../', import.meta.url))
const semPandas = spawnSync('python3', ['-c', 'import pandas']).status !== 0 && 'python3 com pandas ausente'
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'cuca-bases-'))
test.after(() => fs.rmSync(TMP, { recursive: true, force: true }))

// cabeçalho NIfTI-1 mínimo; codigo = qform_code
const nifti = (arq, codigo = 1) => { fs.mkdirSync(path.dirname(arq), { recursive: true }); const b = Buffer.alloc(352); b.writeInt32LE(348, 0); b.writeInt16LE(codigo, 252); fs.writeFileSync(arq, b) }
const local = (args) => {
  const saida = path.join(TMP, 'm' + Math.random().toString(36).slice(2) + '.json')
  const r = spawnSync('python3', [path.join(RAIZ, 'tools/normas_local.py'), ...args, '--saida', saida], { encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } })
  return { ...r, man: fs.existsSync(saida) ? JSON.parse(fs.readFileSync(saida, 'utf8')) : null }
}

test('ADNI: CN na visita mais próxima, idade na data do exame, imagem processada fora, um exame por pessoa', { skip: semPandas }, () => {
  const d = path.join(TMP, 'adni'); const P = (n) => `011_S_000${n}`
  const linhas = ['PTID,EXAMDATE,EXAMDATE_bl,AGE,PTGENDER,DX']; const meta = ['SubjectID,ImageUID,ScanDate,MagStrength']
  for (let n = 1; n <= 6; n++) { linhas.push(`${P(n)},2010-01-10,2010-01-10,70,${n % 2 ? 'Male' : 'Female'},CN`); nifti(path.join(d, P(n), 'MPRAGE', '2010-01-15_10_00_00.0', `I${n}00`, `ADNI_${P(n)}_MR_MPRAGE_br_raw_I${n}00.nii`)); meta.push(`${P(n)},${n}00,2010-01-15,${n === 1 ? 1.494 : 1.5}`) }
  // 1: tem também um exame aos 81 anos (sem MPRAGEMETA: a data vem da pasta, o campo não vem de lugar nenhum) e um processado
  linhas.push(`${P(1)},2021-01-10,2010-01-10,70,Male,CN`)
  nifti(path.join(d, P(1), 'MPRAGE', '2021-01-12_09_00_00.0', 'I190', `ADNI_${P(1)}_MR_MPRAGE_br_raw_I190.nii`)); meta.push(`${P(1)},190,2021-01-12,1.5`)
  nifti(path.join(d, P(1), 'MPR', '2010-01-15_10_00_00.0', 'I101', `ADNI_${P(1)}_MR_MPR__GradWarp__B1_Correction__N3__Scaled_Br_I101.nii`))
  // 6: progrediu depois; 7: MCI; 8: sem orientação; 9: centro com uma pessoa só
  linhas.push(`${P(6)},2012-01-10,2010-01-10,70,Female,MCI`)
  linhas.push(`${P(7)},2010-01-10,2010-01-10,72,Female,MCI`, `${P(8)},2010-01-10,2010-01-10,72,Female,CN`, '099_S_0009,2010-01-10,2010-01-10,72,Female,CN')
  for (const [s, i, c] of [[P(7), 700, 1], [P(8), 800, 0], ['099_S_0009', 900, 1]]) { nifti(path.join(d, s, 'MPRAGE', '2010-01-15_10_00_00.0', 'I' + i, `ADNI_${s}_MR_MPRAGE_br_raw_I${i}.nii`), c); meta.push(`${s},${i},2010-01-15,1.5`) }
  const A = path.join(TMP, 'ADNIMERGE.csv'); const M = path.join(TMP, 'MPRAGEMETA.csv'); fs.writeFileSync(A, linhas.join('\n')); fs.writeFileSync(M, meta.join('\n'))
  const args = ['--adni', d, '--adnimerge', A, '--scanner', M]
  const r = local(args); assert.equal(r.status, 0, r.stderr)
  assert.equal(r.man.length, 6); assert.equal(new Set(r.man.map(e => e.sujeito)).size, 6)
  assert.deepEqual([...new Set(r.man.map(e => e.sitio))], ['adni_011_1_5t'], '1,494 e 1,5 T são o mesmo sítio')
  assert.ok(r.man.every(e => Math.abs(e.idade - 70.01) < 0.011 && e.base === 'adni'))
  assert.match(r.stdout, /já processado pelo ADNI: <5/); assert.match(r.stdout, /diagnóstico diferente de CN: <5/); assert.match(r.stdout, /sem orientação.*: <5/)
  assert.doesNotMatch(r.stdout, /_S_\d{4}/, 'a tela não mostra código de pessoa')
  const velho = local([...args, '--priorizar-idade', '80']).man.find(e => e.sujeito === P(1)); assert.ok(velho.idade > 80 && /I190/.test(velho.id))
  // sem quem progrediu ficam 5 pessoas; o centro continua com o mínimo
  assert.deepEqual(local([...args, '--estavel']).man.map(e => e.sujeito).sort(), [1, 2, 3, 4, 5].map(P))
})

test('HCP-Aging: unidade da idade obrigatória, 90 anos ou mais fora, visita certa, sítio da tabela', { skip: semPandas }, () => {
  const d = path.join(TMP, 'hcpa'); const S = (n) => `HCA600000${n}`; const T = path.join(TMP, 'hca.csv')
  const l = ['src_subject_id,interview_age,sex,site,visit,teste']
  for (let n = 1; n <= 6; n++) { l.push(`${S(n)},${n * 12 + 720},${n % 2 ? 'M' : 'F'},Umea,V1,${20 + n}`); nifti(path.join(d, `${S(n)}_V1_MR`, 'unprocessed', 'T1w_MPR_vNav_4e_e1e2_mean', `${S(n)}_V1_MR_T1w_MPR_vNav_4e_e1e2_mean.nii`)) }
  l.push(`${S(1)},990,M,Umea,V2,20`); nifti(path.join(d, `${S(1)}_V2_MR`, 'unprocessed', 'T1w_MPR_vNav_4e_e1e2_mean', `${S(1)}_V2_MR_T1w_MPR_vNav_4e_e1e2_mean.nii`))
  l.push(`${S(7)},1200,F,Umea,V1,25`); nifti(path.join(d, `${S(7)}_V1_MR`, 'unprocessed', 'T1w_MPR_vNav_4e_e1e2_mean', `${S(7)}_V1_MR_T1w_MPR_vNav_4e_e1e2_mean.nii`))
  // terceira visita sem linha na tabela: não pode herdar a idade de outra
  nifti(path.join(d, `${S(8)}_V3_MR`, 'unprocessed', 'x', `${S(8)}_V3_MR_T1w_MPR_vNav_4e_e1e2_mean.nii`)); l.push(`${S(8)},800,F,Umea,V1,25`)
  nifti(path.join(d, `${S(2)}_V1_MR`, 'MNINonLinear', `${S(2)}_T1w_MPR.nii`))
  fs.writeFileSync(T, l.join('\n')); const args = ['--hcpa', d, '--participantes', T]
  assert.match(local(args).stderr, /--idade-unidade/)
  assert.match(local([...args, '--idade-unidade', 'anos']).stderr, /confira a unidade/)
  const r = local([...args, '--idade-unidade', 'meses']); assert.equal(r.status, 0, r.stderr)
  assert.deepEqual(r.man.map(e => e.sujeito).sort(), [1, 2, 3, 4, 5, 6].map(S)); assert.equal(r.man.find(e => e.sujeito === S(1)).idade, 61)
  assert.match(r.stdout, /90 anos ou mais/); assert.match(r.stdout, /visita fora da tabela/)
  assert.equal(local([...args, '--idade-unidade', 'meses', '--priorizar-idade', '80']).man.find(e => e.sujeito === S(1)).idade, 82.5)
  // coluna desconhecida: lista as que existem em vez de adivinhar
  fs.writeFileSync(T, l.join('\n').replace('interview_age', 'idade_x')); assert.match(local([...args, '--idade-unidade', 'meses']).stderr, /não achei a coluna de idade.*idade_x.*--col-idade/s)
})

test('OASIS-3: CDR 0 na janela, scanner da tabela, hipocampo parcial fora', { skip: semPandas }, () => {
  const d = path.join(TMP, 'oasis'); const S = (n) => `OAS3000${n}`; const dem = ['OASISID,AgeatEntry,GENDER']; const cdr = ['OASISID,days_to_visit,CDRTOT']; const mr = ['label,Manufacturer,ManufacturersModelName,MagneticFieldStrength']
  for (let n = 1; n <= 6; n++) { dem.push(`${S(n)},${60 + n},${n % 2 + 1}`); cdr.push(`${S(n)},100,${n === 6 ? 0.5 : 0}`); mr.push(`${S(n)}_MR_d0129,Siemens,Biograph_mMR,${n % 2 ? '3.0' : 3}`); nifti(path.join(d, `${S(n)}_MR_d0129`, 'anat1', `sub-${S(n)}_ses-d0129_T1w.nii`)) }
  nifti(path.join(d, `${S(1)}_MR_d0129`, 'anat2', `sub-${S(1)}_ses-d0129_acq-hippocampus_T1w.nii`))
  const t = path.join(TMP, 'tab'); fs.mkdirSync(t); fs.writeFileSync(path.join(t, 'OASIS3_demographics.csv'), dem.join('\n')); fs.writeFileSync(path.join(t, 'OASIS3_UDSb4_cdr.csv'), cdr.join('\n')); fs.writeFileSync(path.join(t, 'OASIS3_MR_json.csv'), mr.join('\n'))
  const r = local(['--oasis3', d, '--tabelas', t]); assert.equal(r.status, 0, r.stderr)
  assert.equal(r.man.length, 5); assert.equal(new Set(r.man.map(e => e.sitio)).size, 1); assert.match(r.stdout, /acq-hippocampus\): <5/)
})

test('OASIS-1: Analyze vira NIfTI com a orientação do Clinica; CDR, reteste e dimensão conferidos', { skip: semPandas }, () => {
  const d = path.join(TMP, 'oasis1'); const S = (n) => `OAS1_000${n}`; const l = ['ID,M/F,Hand,Age,Educ,SES,MMSE,CDR,eTIV']
  const analyze = (id, k = 160) => {
    const p = path.join(d, 'disc1', id, 'PROCESSED', 'MPRAGE', 'SUBJ_111'); fs.mkdirSync(p, { recursive: true }); const h = Buffer.alloc(348)
    h.writeInt32BE(348, 0); [4, 256, 256, k, 1].forEach((v, i) => h.writeInt16BE(v, 40 + 2 * i)); h.writeInt16BE(4, 70); [1, 1, 1].forEach((v, i) => h.writeFloatBE(v, 80 + 4 * i))
    const b = Buffer.alloc(256 * 256 * k * 2); b.writeInt16BE(777, 2 * (3 + 256 * (5 + 256 * 7))); const f = path.join(p, `${id}_mpr_n4_anon_sbj_111`); fs.writeFileSync(f + '.hdr', h); fs.writeFileSync(f + '.img', b)
  }
  // 1 a 5: entram (1 sem CDR, aos 25 anos); 6: 70 anos sem CDR; 7: CDR 0,5; 8: dimensão errada; reteste da 1
  for (let n = 1; n <= 8; n++) { l.push(`${S(n)}_MR1,${n % 2 ? 'M' : 'F'},R,${n === 1 ? 25 : 70},,,,${n === 1 || n === 6 ? '' : n === 7 ? 0.5 : 0},`); analyze(S(n) + '_MR1', n === 8 ? 128 : 160) }
  analyze(S(1) + '_MR2'); l.push(`${S(1)}_MR2,M,R,25,,,,,`)
  const T = path.join(TMP, 'oasis1.csv'); fs.writeFileSync(T, l.join('\n'))
  const r = local(['--oasis1', d, '--planilha', T, '--nifti', path.join(TMP, 'oasis1nii')]); assert.equal(r.status, 0, r.stderr)
  assert.deepEqual(r.man.map(e => e.sujeito).sort(), [1, 2, 3, 4, 5].map(S)); assert.match(r.stdout, /sem CDR: <5/); assert.match(r.stdout, /dimensão ou tipo inesperado: <5/)
  const v = lerNifti(r.man[0].arquivo); const dados = v.data || v.img
  assert.deepEqual([...v.dims].slice(0, 3), [256, 256, 160]); assert.equal(dados[3 + 256 * (5 + 256 * 7)], 777)
  const A = v.affine; assert.deepEqual([0, 1, 2].map(i => A[i][0] * 3 + A[i][1] * 5 + A[i][2] * 7 + A[i][3]), [73, -125, -123])
})

test('roteiro: recusa pasta de trabalho dentro do repositório e trabalho sem manifesto', () => {
  const roda = (w) => spawnSync('bash', [path.join(RAIZ, 'tools/bases_controladas.sh'), w, 'conferir'], { encoding: 'utf8' })
  const dentro = path.join(RAIZ, 'tests/.tmp_bases'); const r = roda(dentro); fs.rmSync(dentro, { recursive: true, force: true })
  assert.equal(r.status, 1); assert.match(r.stdout, /dentro do repositório/)
  const s = roda(path.join(TMP, 'trabalho')); assert.equal(s.status, 1); assert.match(s.stdout, /nenhum manifesto/)
})

test('roteiro: o OASIS-1, reservado para a validação, não entra nas normas', () => {
  const w = path.join(TMP, 'trabalho_oasis1'); fs.mkdirSync(path.join(w, 'manifestos'), { recursive: true })
  fs.writeFileSync(path.join(w, 'manifestos/oasis1.json'), JSON.stringify([{ id: 'x', base: 'oasis1', sujeito: 'x', arquivo: '/nada' }]))
  const roda = (env) => spawnSync('bash', [path.join(RAIZ, 'tools/bases_controladas.sh'), w, 'conferir'], { encoding: 'utf8', env: { ...process.env, BASES: '', ...env } })
  const r = roda({}); assert.equal(r.status, 1); assert.match(r.stdout, /OASIS-1 deixado de fora/); assert.match(r.stdout, /nenhum manifesto/)
  const s = roda({ BASES: 'oasis1' }); assert.equal(s.status, 1); assert.match(s.stdout, /reservado para a validação/)
  assert.doesNotMatch(roda({ BASES: 'oasis1', OASIS1_NAS_NORMAS: 'sim' }).stdout, /reservado/)
})

test('largura do IC: compara só as medidas presentes nos dois arquivos', () => {
  const A = JSON.parse(fs.readFileSync(path.join(RAIZ, 'models/normative/normas_segmentarm_ampliadas.json'), 'utf8'))
  // o mesmo ajuste com menos medidas não estreita intervalo nenhum
  const B = { ...A, fenotipos: Object.fromEntries(['BrainStemVol', 'Left-Hippocampus'].map(k => [k, A.fenotipos[k]])) }
  const t = relatorio(['a', 'b'], [A, B]); const mud = [...t.matchAll(/\| ([+-]?\d+)% \|/g)].map(m => +m[1])
  assert.equal(mud.length, 7); assert.ok(mud.every(x => x === 0), t); assert.match(t, /Medidas usadas: 2,/)
  assert.throws(() => relatorio(['a', 'b'], [A, { ...A, fenotipos: {} }]), /medida em comum/)
})

test('pacote: passa o arquivo agregado e barra identificador, sítio pequeno, idade exata e agradecimento pendente', () => {
  const man = [[{ id: 'adni_011_S_0001_I100', sujeito: '011_S_0001', arquivo: '/dados/adni/x.nii' }]]
  const bom = () => ({ idades: [18, 90], bases: { ds1: { nome: 'x', n: 9 }, adni: { nome: 'ADNI', n: 9, agradecimento: 'texto do termo' } }, sitios: { a: { n: 9, base: 'adni', faixa: [60, 90] }, b: { n: 2, base: 'ds1', faixa: [21.3, 40.2] } }, fenotipos: { v: { calibracao: { tau2: 1, sigma2: 1 } } } })
  assert.deepEqual(problemas(bom(), man), [])
  const com = (f) => { const n = bom(); f(n); return problemas(n, man).join(' | ') }
  assert.match(com(n => { n.nota = '011_S_0001' }), /código de pessoa/); assert.match(com(n => { n.nota = '/dados/adni/x.nii' }), /caminho de exame/)
  assert.match(com(n => { n.sitios.a.n = 4 }), /menos de 5/); assert.match(com(n => { n.sitios.a.faixa = [61.2, 90] }), /idade exata/)
  assert.match(com(n => { n.bases.adni.agradecimento = 'PENDENTE' }), /agradecimento/); assert.match(com(n => { delete n.fenotipos.v.calibracao }), /variancia/)
})
