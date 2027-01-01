#!/usr/bin/env node
// Gera models/manifest-sha256.json: SHA-256 de cada arquivo de pesos/normas/modelos que
// entra num resultado do SegmentaRM, e um SHA-256 combinado por componente (hash da lista
// ordenada "arquivo:sha256"). O laudo e o JSON citam o combinado do componente usado —
// reprodutibilidade: dois laudos com o mesmo hash usaram exatamente os mesmos pesos/normas.
// Uso: node tools/manifesto_sha256.mjs   (na raiz do repositório; os testes conferem que o
// manifesto bate com os arquivos, então rode-o sempre que trocar um modelo ou uma norma)
import fs from 'fs'
import path from 'path'
import crypto from 'crypto'

const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..')
// componente → arquivos (relativos à raiz); pastas entram inteiras, sem arquivos auxiliares
const COMPONENTES = {
  synthseg1: { descricao: 'SynthSeg 1.0 (pesos tfjs convertidos do synthseg_1.0.h5 oficial)', pasta: 'models/synthseg1', filtro: f => /^(model\.json|group1-shard\d+of\d+\.bin|labels(_dkt)?\.json)$/.test(f) },
  fastsurfer: { descricao: 'FastSurferCNN v1 (3 vistas; parcelação DKT)', pasta: 'models/fastsurfer', filtro: f => /\.(bin|json)$/.test(f) },
  cerebnet: { descricao: 'CerebNet v1.0.0 (3 vistas; lóbulos do cerebelo)', pasta: 'models/cerebnet', filtro: f => /\.(bin|json)$/.test(f) },
  medula: { descricao: 'Medula cervical: modelo contraste-agnóstico v4.0 do Spinal Cord Toolbox (nnU-Net, float16) e detector da junção pontomedular (HOG + SVM)', pasta: 'models/medula', filtro: f => /\.(bin|json)$/.test(f) },
  synthsr: { descricao: 'SynthSR v1.0', pasta: 'models/synthsr', filtro: f => /\.(bin|json)$/.test(f) },
  normas_brainchart: { descricao: 'BrainChart — quantis tabelados (Bethlehem et al., Nature 2022)', arquivos: ['models/normative/brainchart.json'] },
  normas_centilebrain: { descricao: 'CentileBrain — quantis subcorticais (Ge et al., 2024)', arquivos: ['models/normative/subcortical.json'] },
  vic_validacao: { descricao: 'VIC: concordância medida com o eTIV do FreeSurfer (números citados no relatório)', arquivos: ['models/normative/vic_validacao.json'] },
  vic_template: { descricao: 'VIC: template MNI152 2009c embutido e constante de calibração', arquivos: ['lib/icv.js'] },
  normas_segmentarm: { descricao: 'Normas SegmentaRM: GAMLSS (SHASHo, sítio aleatório) em volumes do mesmo SynthSeg, bases abertas CC0', arquivos: ['models/normative/normas_segmentarm.json'] },
  normas_segmentarm_ampliadas: { descricao: 'Normas SegmentaRM ampliadas: bases CC0 + 1000 Functional Connectomes (uso não comercial)', arquivos: ['models/normative/normas_segmentarm_ampliadas.json'] },
  normas_parcelas: { descricao: 'Normas SegmentaRM das parcelas: volume por parcela DKT e por lobo e espessura cortical, pelo passo DKT do app, bases abertas CC0', arquivos: ['models/normative/normas_parcelas.json'] },
  normas_parcelas_ampliadas: { descricao: 'Normas SegmentaRM das parcelas, amostra ampliada: bases CC0 + 1000 Functional Connectomes (uso não comercial)', arquivos: ['models/normative/normas_parcelas_ampliadas.json'] },
  normas_vic: { descricao: 'Normas CUCA com o tamanho da cabeça (ln VIC na média): 127 volumes globais, subcorticais, de parcelas, lobos e cerebelo, para o z ajustado; bases abertas CC0', arquivos: ['models/normative/normas_vic.json'] },
  normas_vic_ampliadas: { descricao: 'Normas CUCA com o tamanho da cabeça, amostra ampliada: bases CC0 + 1000 Functional Connectomes (uso não comercial)', arquivos: ['models/normative/normas_vic_ampliadas.json'] },
  normas_cerebelo: { descricao: 'Normas CUCA do cerebelo: volume das 27 estruturas do CerebNet e de três agregados, pelo porte do app, bases abertas CC0', arquivos: ['models/normative/normas_cerebelo.json'] },
  normas_cerebelo_ampliadas: { descricao: 'Normas CUCA do cerebelo, amostra ampliada: bases CC0 + 1000 Functional Connectomes (uso não comercial)', arquivos: ['models/normative/normas_cerebelo_ampliadas.json'] },
  erro_medida_cerebelo: { descricao: 'Erro de medida teste-reteste das medidas do cerebelo (CerebNet): 27 estruturas e três agregados (intervalo de 90% do z)', arquivos: ['models/normative/erro_medida_cerebelo.json'] },
  normas_medula: { descricao: 'Normas CUCA da medula cervical: área de seção transversa por janela de distância à junção pontomedular, pelo porte do app, bases abertas CC0', arquivos: ['models/normative/normas_medula.json'] },
  normas_medula_ampliadas: { descricao: 'Normas CUCA da medula cervical, amostra ampliada: bases CC0 + 1000 Functional Connectomes (uso não comercial)', arquivos: ['models/normative/normas_medula_ampliadas.json'] },
  erro_medida_medula: { descricao: 'Erro de medida teste-reteste da área da medula cervical por janela (intervalo de 90% do z)', arquivos: ['models/normative/erro_medida_medula.json'] },
  referencia_assimetria_parcelas: { descricao: 'Referência do índice de assimetria dos lobos e das parcelas corticais DKT, medida com o passo DKT do app, bases abertas CC0', arquivos: ['models/normative/referencia_assimetria_parcelas.json'] },
  referencia_assimetria_parcelas_ampliada: { descricao: 'Referência do índice de assimetria dos lobos e das parcelas corticais DKT, amostra ampliada: bases CC0 + 1000 Functional Connectomes (uso não comercial)', arquivos: ['models/normative/referencia_assimetria_parcelas_ampliada.json'] },
  erro_medida_parcelas: { descricao: 'Erro de medida teste-reteste das medidas do passo DKT: parcelas, lobos e espessura (intervalo de 90% do z)', arquivos: ['models/normative/erro_medida_parcelas.json'] },
  recentragem: { descricao: 'Recentragem pelo método (nível A): desvio do z de controles do DLBS medidos com o mesmo SynthSeg', arquivos: ['models/normative/recentragem_synthseg.json'] },
  referencia_mesmo_metodo: { descricao: 'Assimetria e HOC por idade — SynthSeg 1.0 do SegmentaRM nos controles das normas, só bases CC0 (multissítio)', arquivos: ['models/normative/referencia_mesmo_metodo.json'] },
  referencia_mesmo_metodo_ampliada: { descricao: 'Assimetria e HOC por idade — idem, amostra ampliada (uso não comercial)', arquivos: ['models/normative/referencia_mesmo_metodo_ampliada.json'] },
  erro_medida: { descricao: 'Erro de medida teste-reteste por estrutura (intervalo de 90% do z)', arquivos: ['models/normative/erro_medida.json'] },
  regras_qc: { descricao: 'Regras declarativas de QC', arquivos: ['models/qc_rules.json'] },
  iqm_referencia: { descricao: 'Medidas de qualidade da imagem (EFC, sinal ÷ variação, CNR, CJV): percentis nos controles das normas; descritivo, sem limiar e ainda não usado pelo app', arquivos: ['models/normative/iqm_referencia.json'] },
  nitidez: { descricao: 'Nitidez da imagem: percentis da largura efetiva das bordas nos controles e limiar do aviso de imagem borrada', arquivos: ['models/normative/nitidez_referencia.json'] },
  claims: { descricao: 'Registro de claims: situação de cada medida (validada ou experimental)', arquivos: ['models/claims.json'] },
  paineis: { descricao: 'Painéis por contexto clínico: medidas reunidas a partir das revisões de literatura (sem limiar)', arquivos: ['models/paineis.json'] }
}

const sha = (buf) => crypto.createHash('sha256').update(buf).digest('hex')
const saida = { gerado: new Date().toISOString().slice(0, 10), componentes: {} }
for (const [nome, c] of Object.entries(COMPONENTES)) {
  let arquivos = c.arquivos || []
  if (c.pasta) {
    const dir = path.join(RAIZ, c.pasta)
    if (!fs.existsSync(dir)) continue
    arquivos = fs.readdirSync(dir).filter(c.filtro).sort().map(f => path.join(c.pasta, f))
  }
  arquivos = arquivos.filter(f => fs.existsSync(path.join(RAIZ, f)))
  if (!arquivos.length) continue
  const lista = arquivos.map(f => ({ arquivo: f, sha256: sha(fs.readFileSync(path.join(RAIZ, f))) }))
  saida.componentes[nome] = {
    descricao: c.descricao,
    sha256: sha(lista.map(x => `${x.arquivo}:${x.sha256}`).join('\n')),
    arquivos: lista
  }
}
fs.writeFileSync(path.join(RAIZ, 'models/manifest-sha256.json'), JSON.stringify(saida, null, 1) + '\n')
console.log(Object.entries(saida.componentes).map(([k, v]) => `${k} ${v.sha256.slice(0, 16)}… (${v.arquivos.length} arquivos)`).join('\n'))
