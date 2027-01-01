// Fonte única da versão do CUCA (versionamento semântico; ver CHANGELOG.md).
// tests/unit/versao.test.mjs confere que package.json, sw.js e o CHANGELOG acompanham.
export const VERSION = '2.22.0'
// Normas com o tamanho da cabeça (models/normative/normas_vic*.json, z ajustado ao lado do z; DEC-39).
// false = os arquivos ainda não acompanham o app: nada é baixado e a coluna "z aj." não aparece em lugar nenhum.
export const NORMAS_VIC_NO_APP = false

// Como o motor do app mede o volume suave do SynthSeg: 'top3' (3 maiores posteriores por voxel) ou
// 'exato' (registro por classes candidatas; docs/validacao/volume_suave_exato.md). Normas, recentragem
// e referências só valem para o método com que foram medidas (campo volumeSuave do arquivo; ausente = top3).
export const VOLUME_SUAVE = 'exato'

/**
 * Rótulo do método de volume nas tabelas de coorte e nas chaves da calibração de sítio:
 * 'suave' para o top3 (o rótulo de sempre, para as coortes já guardadas continuarem valendo) e
 * 'suave-exato' para o exato. Controles medidos com um método não calibram exames do outro.
 */
export const rotuloDoVolumeSuave = (metodo = VOLUME_SUAVE) => (metodo === 'exato' ? 'suave-exato' : 'suave')

/** Como o volume suave foi medido, em palavras, para o relatório e as exportações. */
export const textoDoVolumeSuave = (metodo = VOLUME_SUAVE) => (metodo === 'exato'
  ? 'com o registro por classes candidatas, a mesma conta da opção --vol do SynthSeg oficial (docs/validacao/volume_suave_exato.md)'
  : 'guardando os 3 maiores posteriores por voxel; é a medida das normas CUCA e fica abaixo do --vol do SynthSeg oficial, sobretudo em estruturas finas: docs/validacao/volume_suave_exato.md')
