// Relatório CUCA completo de um controle das normas (bases CC0 do OpenNeuro), a partir dos números que já
// estão em dados/: volumes, parcelas, cerebelo e medula medidos com o método do app. Serve para os testes de
// diagramação do PDF, que precisam de todas as seções cheias. Sem imagem: as figuras de corte entram à parte.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { computeStats, aplicarVolumesSuaves } from '../lib/stats.js'
import * as N from '../lib/normative.js'
import { buildCucaReportData } from '../lib/cuca-dados.js'
import { carregarAssimetria, definirAssimetriaDkt, anotarAssimetria, zHoc } from '../lib/assimetria.js'
import { JANELAS } from '../lib/medula.js'

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const ler = (f) => JSON.parse(fs.readFileSync(path.join(RAIZ, f), 'utf8'))
const registros = (pasta) => fs.readdirSync(path.join(RAIZ, pasta)).filter(f => /\.jsonl$/.test(f)).flatMap(f => fs.readFileSync(path.join(RAIZ, pasta, f), 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)))
const achar = (pasta, id, campo) => registros(pasta).find(r => r.id === id && r[campo])
const existe = (f) => fs.existsSync(path.join(RAIZ, f))

/** stats do app a partir dos volumes de um controle (rótulos sintéticos proporcionais ao volume rígido) */
export function statsDoControle (v, p) {
  const nomes = {}; const vox = []; let i = 0
  const por = (nome, mm3) => { nomes[++i] = nome; for (let k = Math.max(1, Math.round(mm3 / 20)); k > 0; k--) vox.push(i) }
  for (const [n, mm3] of Object.entries(v.softExato)) if (!/Cerebral-Cortex$/.test(n)) por(n, mm3)
  for (const [n, x] of Object.entries(p.parcelas)) por(n, x.r)
  const s = computeStats(Uint8Array.from(vox), new Uint8Array(vox.length).fill(100), [vox.length, 1, 1], { 0: 'BG', ...nomes }, [[20, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1]], 20)
  return aplicarVolumesSuaves(s, v.softExato, 'exato')
}

/**
 * Normas com o tamanho da cabeça para os testes: as do app, se já acompanham a versão; senão, uma SINTÉTICA
 * (as normas em uso com expoente 0,75 para todas as medidas), que só serve para conferir a conta e a página.
 */
export function normasVicDeTeste () {
  const M = 'models/normative/'
  if (existe(M + 'normas_vic_ampliadas.json')) return ler(M + 'normas_vic_ampliadas.json')
  const [a, p, c] = ['normas_segmentarm_ampliadas.json', 'normas_parcelas_ampliadas.json', 'normas_cerebelo_ampliadas.json'].map(f => ler(M + f))
  const fenotipos = {}
  for (const n of [a, p, c]) for (const [k, f] of Object.entries(n.fenotipos)) if (k !== 'vic' && !/^esp-/.test(k)) fenotipos[k] = { ...f, expoenteVic: 0.75 }
  return { ...a, fenotipos, vic: { ref: 1.5e6, faixa: [1.05e6, 2.05e6], nSemVic: 0 } }
}

/** { dados, norms } do controle; opts.escala multiplica os volumes (para encher as marcações) */
export async function relatorioDoControle (id, { escala = 1, vic = true, ajuste = true } = {}) {
  globalThis.fetch = async (u) => { const f = String(u).replace(/^\.\//, ''); return { ok: existe(f), json: async () => ler(f) } }
  await N.loadNorms()
  const v = achar('dados/normas_v2', id, 'softExato'); const p = achar('dados/parcelas', id, 'parcelas')
  const c = achar('dados/cerebnet', id, 'cerebelo'); const m = achar('dados/medula', id, 'medula')
  const stats = statsDoControle({ softExato: Object.fromEntries(Object.entries(v.softExato).map(([k, x]) => [k, x * escala])) }, p)
  const quem = { age: v.idade, sex: v.sexo }; const M = 'models/normative/'
  const icv = { vic_mm3: v.vic, aviso: vic ? v.vicAviso : 'registro ao template de qualidade baixa' }
  const vicOk = icv.aviso ? null : icv.vic_mm3
  const normasVic = ajuste ? normasVicDeTeste() : undefined
  const model = 'SynthSeg 1.0 + DKT (FastSurfer (3 vistas))'
  const normasProprias = ler(M + 'normas_segmentarm_ampliadas.json'); const normasParcelas = ler(M + 'normas_parcelas_ampliadas.json')
  const norms = N.compareToNorms(stats, quem, { ferramentaPaciente: model, metodoVolume: 'suave', normasProprias, normasParcelas, normasVic, erroMedida: ler(M + 'erro_medida.json'), erroMedidaParcelas: ler(M + 'erro_medida_parcelas.json'), vic: vicOk })
  await carregarAssimetria('./' + M + 'referencia_mesmo_metodo_ampliada.json'); definirAssimetriaDkt(ler(M + 'referencia_assimetria_parcelas_ampliada.json'))
  const hoc = {}
  for (const [L, h] of [['E', 'Left'], ['D', 'Right']]) { const a = v.softExato[h + '-Hippocampus']; const b = v.softExato[h + '-Inf-Lat-Vent']; const x = a / (a + b); const z = zHoc(x, L, v.idade); hoc[L] = { hoc: x, ...(z || {}) } }
  let cerebelo = null
  if (c) {
    const AG = { 'Left-Cerebellum-Cortex': 8, 'Right-Cerebellum-Cortex': 47, Cbm_Vermis: 632 }
    cerebelo = { modelo: 'CerebNet v1.0.0', estruturas: Object.entries(c.cerebelo.v).map(([nome, mm3]) => ({ nome, mm3 })), agregados: Object.entries(c.cerebelo.ag).map(([nome, mm3]) => ({ nome, fsId: AG[nome], mm3 })) }
    cerebelo.normativo = N.compararCerebelo(cerebelo, quem, ler(M + 'normas_cerebelo_ampliadas.json'), ler(M + 'erro_medida_cerebelo.json'), ajuste ? { normasVic, vic: vicOk } : null)
  }
  let medula = null
  if (m && m.medula.estado === 'ok') {
    const x = m.medula
    medula = { estado: 'ok', cortes: x.perfil.map(q => ({ corte: q[0], dist: q[1], area: q[2] })), alcance_mm: x.alcance, janelas: JANELAS.map(j => ({ ...j, area: x.janelas[j.id], cortes: x.janelas[j.id] == null ? 0 : 20, comMargem: x.janelas[j.id] != null })) }
    medula.normativo = N.compararMedula(medula, quem, ler(M + 'normas_medula_ampliadas.json'), ler(M + 'erro_medida_medula.json'))
  }
  const claims = ler('models/claims.json')
  const meta = {
    version: 'teste', date: '2027-01-01', subject: id, ...quem, modo: 'pesquisa', model, icv, hoc, cerebelo, medula, norms, normasProprias, normasParcelas,
    normasCerebelo: ler(M + 'normas_cerebelo_ampliadas.json'), assimetria: anotarAssimetria(stats.pairs, v.idade),
    aquisicao: { fabricante: v.fabricante, modelo: v.modelo, campoT: v.campo, serie: 'sub_MPRAGE_T1w_sagital_isotropica_1mm', trMs: 2244.4, teMs: 3.18, tiMs: 805, anguloGraus: 12, voxelMm: [0.94, 0.94, 1.2] },
    qc: { resumo: { escoreMinimo: 0.82, escoreMedio: 0.87, corteSugerido: 0.65 }, grupos: ['Córtex cerebral', 'Substância branca cerebral', 'Ventrículos laterais', 'Cerebelo', 'Tálamo', 'Putâmen e pálido', 'Hipocampo e amígdala', 'Tronco encefálico'].map(pt => ({ pt, voxels: 10, escore: 0.9, confianca: 0.9, coesao: 1, simetria: 0.98 })) },
    nitidez: { larguraMm: 2.31, medianaMm: 2.2, percentilTxt: '61', limiarMm: 3.1 }, claimsRegistro: claims, claims: { versao: claims.versao, total: 24, validadas: 0 },
    refAssimetria: { lobosEParcelas: { multiplicidade: null } },
    reprodutibilidade: { componentes: ['synthseg_1_0', 'fastsurfer_dkt', 'cerebnet_1_0_0', 'normas_segmentarm_ampliadas'].map((nome, i) => ({ nome, sha256: String(i).repeat(64) })), execucao: { backend: 'webgl' } }
  }
  return { meta, stats, norms, dados: (imagens = {}) => buildCucaReportData({ stats, meta, imagens }) }
}
