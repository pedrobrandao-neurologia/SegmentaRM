// Fonte única da versão do SegmentaRM (versionamento semântico; ver CHANGELOG.md).
// tests/unit/versao.test.mjs confere que package.json, sw.js e o CHANGELOG acompanham.
export const VERSION = '1.10.0'

// Como o motor do app mede o volume suave do SynthSeg: 'top3' (3 maiores posteriores por voxel) ou
// 'exato' (registro por classes candidatas; docs/validacao/volume_suave_exato.md). Normas, recentragem
// e referências só valem para o método com que foram medidas (campo volumeSuave do arquivo; ausente = top3).
export const VOLUME_SUAVE = 'top3'
