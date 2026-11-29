// Exportação BIDS-derivatives e tabela longa: nomes de arquivo, estrutura do pacote, TSV
// legível pelo R (tabulação, "n/a", sem tab nem quebra dentro das células) e proveniência.
import test from 'node:test'
import assert from 'node:assert/strict'
import { rotuloBids, paraTsv, tabelaLonga, arquivosBids, COLUNAS_LONGAS, DESCRICAO_COLUNAS, descricaoDoConjunto, BIDS_VERSION } from '../../lib/bids.js'

const stats = {
  rows: [
    { index: 0, name: 'Unknown', ptName: 'Fundo', group: 'fundo', volMm3: 0 },
    { index: 17, name: 'Left-Hippocampus', ptName: 'Hipocampo esquerdo', group: 'subcortical', hemi: 'E', volMm3: 3900.5, volHardMm3: 3850 },
    { index: 53, name: 'Right-Hippocampus', ptName: 'Hipocampo\tdireito', group: 'subcortical', hemi: 'D', volMm3: 4100.25, volHardMm3: 4080 }
  ],
  composites: [{ id: 'CortexVol', ptName: 'Córtex cerebral', volMm3: 480000 }],
  lobes: [{ id: 'lh-frontal', ptName: 'Lobo frontal', hemi: 'E', volMm3: 80000 }],
  pairs: [{ base: 'Hippocampus', ptName: 'Hipocampo', ai: -4.99 }]
}
const meta = {
  tool: 'SegmentaRM', version: '9.9.9', subject: 'Caso 01/ção', date: '2026-11-29', input: 'T1.nii.gz', model: 'SynthSeg 1.0',
  icv: { vic_mm3: 1500000 },
  norms: {
    available: true, age: 70, sex: 'F', proveniencia: { segmentarm: { id: 'segmentarm', norma: 'Normas SegmentaRM (n = 1026, 35 sítios)' } },
    globals: [{ chave: 'CortexVol', z: -1.234, percentile: 10.9, ic90: [-1.9, -0.6], median: 500000, familia: 'segmentarm' }],
    subcorticais: [{ chave: 'Left-Hippocampus', z: -2.5, percentile: 0.6, ic90: [-3.1, -1.9], median: 4300, familia: 'segmentarm' }]
  },
  assimetria: [{ base: 'Hippocampus', zIA: -1.1 }], refAssimetria: { fonteCurta: 'DLBS' },
  hoc: { E: { hoc: 0.81, z: -1.5 }, D: { hoc: 0.9, z: null } },
  reprodutibilidade: { versaoApp: '9.9.9', componentes: [{ nome: 'synthseg1', sha256: 'a'.repeat(64) }] }
}

test('rótulo de sujeito só com letras e dígitos', () => {
  assert.equal(rotuloBids('Caso 01/ção'), 'Caso01cao')
  assert.equal(rotuloBids(''), 'exame')
  assert.equal(rotuloBids('../..'), 'exame')
})

test('tabela longa: uma linha por estrutura × medida, com normativas só onde há norma', () => {
  const L = tabelaLonga(stats, meta)
  const de = (estrutura, medida) => L.filter(l => l.estrutura === estrutura && l.medida === medida)
  assert.ok(L.every(l => l.participant_id === 'sub-Caso01cao'))
  assert.equal(L.filter(l => l.estrutura === 'Unknown').length, 0, 'fundo fora')
  assert.equal(de('Left-Hippocampus', 'volume')[0].valor, '3900.5')
  assert.equal(de('Left-Hippocampus', 'volume_rigido')[0].valor, '3850.0')
  assert.equal(de('Left-Hippocampus', 'pct_vic')[0].valor, (100 * 3900.5 / 1500000).toFixed(4))
  assert.equal(de('Left-Hippocampus', 'z')[0].valor, '-2.500')
  assert.equal(de('Left-Hippocampus', 'ic90_z_inf')[0].valor, '-3.100')
  assert.match(de('Left-Hippocampus', 'z')[0].norma, /SegmentaRM/)
  assert.equal(de('Right-Hippocampus', 'z').length, 0, 'sem norma, sem linha de z')
  assert.equal(de('CortexVol', 'percentil')[0].valor, '10.90')
  assert.equal(de('eTIV', 'volume')[0].unidade, 'mm3')
  assert.equal(de('Hippocampus', 'ia')[0].valor, '-4.990')
  assert.equal(de('Hippocampus', 'z_ia')[0].norma, 'DLBS')
  assert.equal(L.filter(l => l.tipo === 'hoc' && l.medida === 'hoc').length, 2)
  assert.equal(L.filter(l => l.tipo === 'hoc' && l.medida === 'z_hoc').length, 1)
  assert.ok(L.every(l => l.valor !== 'n/a' && isFinite(+l.valor)), 'valor sempre numérico')
  const niveis = Object.keys(DESCRICAO_COLUNAS.medida.Levels)
  assert.ok(L.every(l => niveis.includes(l.medida)), 'toda medida está descrita no dicionário de dados')
})

test('TSV: tabulação, n/a e nenhuma célula com tab ou quebra de linha', () => {
  const t = paraTsv(COLUNAS_LONGAS, tabelaLonga(stats, meta))
  const linhas = t.trimEnd().split('\n')
  assert.equal(linhas[0], COLUNAS_LONGAS.join('\t'))
  for (const l of linhas) assert.equal(l.split('\t').length, COLUNAS_LONGAS.length, l)
  assert.ok(t.includes('Hipocampo direito'), 'tab do nome virou espaço')
  assert.ok(linhas.some(l => /\tn\/a(\t|$)/.test(l)), 'ausente = n/a')
  assert.ok(!t.includes('\r') && !t.startsWith('\uFEFF'))
})

test('pacote BIDS-derivatives: árvore, nomes e sidecars', () => {
  const arqs = arquivosBids({ sujeito: meta.subject, versao: '9.9.9', rede: 'synthseg', stats, meta, niiSeg: new Uint8Array([1]), niiConformado: new Uint8Array([2]), pdf: new Uint8Array([3]) })
  const nomes = arqs.map(a => a.name)
  const sub = 'sub-Caso01cao'
  for (const n of [
    'segmentarm/dataset_description.json', 'segmentarm/README', 'segmentarm/participants.tsv', 'segmentarm/participants.json',
    `segmentarm/${sub}/anat/${sub}_res-conformado_desc-preproc_T1w.nii.gz`,
    `segmentarm/${sub}/anat/${sub}_res-conformado_desc-preproc_T1w.json`,
    `segmentarm/${sub}/anat/${sub}_res-conformado_desc-synthseg_dseg.nii.gz`,
    `segmentarm/${sub}/anat/${sub}_res-conformado_desc-synthseg_dseg.json`,
    `segmentarm/${sub}/anat/${sub}_res-conformado_desc-synthseg_dseg.tsv`,
    `segmentarm/${sub}/anat/${sub}_desc-segmentarm_volumes.tsv`,
    `segmentarm/${sub}/anat/${sub}_desc-segmentarm_volumes.json`,
    `segmentarm/${sub}/anat/${sub}_desc-segmentarm_proveniencia.json`,
    `segmentarm/${sub}/${sub}_desc-segmentarm_relatorio.pdf`
  ]) assert.ok(nomes.includes(n), 'falta ' + n)
  assert.equal(new Set(nomes).size, nomes.length, 'sem nomes repetidos')
  // nomes BIDS: entidades chave-valor separadas por "_" e só caracteres permitidos
  for (const n of nomes) assert.match(n, /^[A-Za-z0-9_./-]+$/, n)
  const dd = JSON.parse(arqs.find(a => a.name.endsWith('dataset_description.json')).data)
  assert.deepEqual(dd, descricaoDoConjunto('9.9.9'))
  assert.equal(dd.DatasetType, 'derivative'); assert.equal(dd.BIDSVersion, BIDS_VERSION); assert.equal(dd.GeneratedBy[0].Version, '9.9.9')
  const dseg = arqs.find(a => a.name.endsWith('_dseg.tsv')).data.trimEnd().split('\n')
  assert.equal(dseg[0], 'index\tname\tnome'); assert.equal(dseg.length, 3)
  const part = arqs.find(a => a.name.endsWith('participants.tsv')).data.trimEnd().split('\n')
  assert.deepEqual(part, ['participant_id\tage\tsex', `${sub}\t70\tF`])
  const prov = JSON.parse(arqs.find(a => a.name.endsWith('_proveniencia.json')).data)
  assert.equal(prov.reprodutibilidade.componentes[0].sha256.length, 64)
  assert.equal(prov.versao, '9.9.9')
  // sem imagem conformada, o pacote ainda sai (só sem esses dois arquivos)
  const semConf = arquivosBids({ sujeito: 'x', versao: '1', stats, meta, niiSeg: new Uint8Array([1]) }).map(a => a.name)
  assert.ok(!semConf.some(n => n.includes('_T1w')))
})
