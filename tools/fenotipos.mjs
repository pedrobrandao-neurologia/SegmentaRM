// Fenótipos das normas próprias a partir dos volumes por rótulo do SynthSeg 1.0 — as mesmas
// definições do app (lib/stats.js). Usado pelo preparo das tabelas das normas e do teste-reteste.
const H = ['Left', 'Right']
const SUB = ['Thalamus', 'Caudate', 'Putamen', 'Pallidum', 'Hippocampus', 'Amygdala', 'Accumbens-area']
const soma = (v, nomes) => nomes.reduce((a, k) => a + (v[k] || 0), 0)
// mesmas definições do app (lib/stats.js) para o SynthSeg 1.0
export const FENOTIPOS = {
  CortexVol: v => soma(v, ['Left-Cerebral-Cortex', 'Right-Cerebral-Cortex']),
  CerebralWhiteMatterVol: v => soma(v, ['Left-Cerebral-White-Matter', 'Right-Cerebral-White-Matter']),
  SubCortGrayVol: v => soma(v, H.flatMap(h => [...SUB, 'VentralDC'].map(s => `${h}-${s}`))),
  VentricleVol: v => soma(v, ['Left-Lateral-Ventricle', 'Right-Lateral-Ventricle', 'Left-Inf-Lat-Vent', 'Right-Inf-Lat-Vent', '3rd-Ventricle', '4th-Ventricle']),
  TCV: v => soma(v, ['Left-Cerebral-Cortex', 'Right-Cerebral-Cortex', 'Left-Cerebral-White-Matter', 'Right-Cerebral-White-Matter']),
  ...Object.fromEntries(H.flatMap(h => [...SUB, 'Inf-Lat-Vent', 'Lateral-Ventricle'].map(s => [`${h}-${s}`, v => v[`${h}-${s}`]]))),
  CerebellumVol: v => soma(v, ['Left-Cerebellum-Cortex', 'Right-Cerebellum-Cortex', 'Left-Cerebellum-White-Matter', 'Right-Cerebellum-White-Matter']),
  BrainStemVol: v => v['Brain-Stem']
}

// pares esquerdo/direito com índice de assimetria (IA = 200·(E − D)/(E + D)) e ocupação hipocampal
export const PARES = [...SUB, 'VentralDC', 'Inf-Lat-Vent', 'Lateral-Ventricle', 'Cerebral-Cortex', 'Cerebral-White-Matter', 'Cerebellum-Cortex', 'Cerebellum-White-Matter']
export const indiceAssimetria = (e, d) => (e > 0 && d > 0) ? 200 * (e - d) / (e + d) : null
export const ocupacaoHipocampal = (v, lado) => { const h = v[`${lado}-Hippocampus`]; const c = v[`${lado}-Inf-Lat-Vent`]; return (h > 0 && c >= 0) ? h / (h + c) : null }
