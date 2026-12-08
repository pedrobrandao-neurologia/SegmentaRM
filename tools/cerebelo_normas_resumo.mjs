#!/usr/bin/env node
// Normas do cerebelo, etapa posterior ao ajuste (OFFLINE): grava no arquivo de normas o que o app
// diz junto do z dos lóbulos:
//   centisSitioNaoVisto   quantas das medidas têm P5 e P95 calibrados em sítio não visto, pela
//                         regra do registro de claims (tools/parcelas_centis_resumo.mjs);
//   marcadosNosControles  fração dos controles das normas, cada um avaliado sem o próprio sítio,
//                         com ao menos uma medida do cerebelo abaixo dos limites do relatório
//                         (limítrofe: P < 10 ou z < −1,5; alterado: P < 1 ou z < −2,0), como em
//                         tools/cuca_marcadas_controles.mjs. Desde a 2.9.0 o relatório marca estas
//                         medidas e cita este número na nota;
//   metodoVolume          como o volume foi medido (o campo volumeSuave do ajuste fala do SynthSeg).
//
//   comParcelasELobos     (com --parcelas) a mesma fração contando também os 72 volumes de parcela e
//                         de lobo, nos controles com z em todas as 102 medidas: é o número da nota do
//                         asterisco de "Medidas marcadas" quando o exame tem o passo do cerebelo.
//
//   node tools/cerebelo_normas_resumo.mjs normas.json loso_z.csv[.gz] centis.csv [--validacao docs/validacao/arquivo.md] [--parcelas loso_z_parcelas.csv.gz]
import fs from 'node:fs'
import { lerLosoComId } from './parcelas_multiplicidade.mjs'
import { calibradasPelaRegra, amostraDosCentis } from './parcelas_centis_resumo.mjs'
import { marcadasNosControles } from './cuca_marcadas_controles.mjs'

const args = process.argv.slice(2)
const iv = args.indexOf('--validacao'); const validacao = iv >= 0 ? args.splice(iv, 2)[1] : null
const ipc = args.indexOf('--parcelas'); const PARCELAS = ipc >= 0 ? args.splice(ipc, 2)[1] : null
const [NORMAS, LOSO, CENTIS] = args
if (!NORMAS || !LOSO || !CENTIS) { console.error('uso: node tools/cerebelo_normas_resumo.mjs normas.json loso_z.csv[.gz] centis.csv [--validacao arquivo.md]'); process.exit(2) }
const j = JSON.parse(fs.readFileSync(NORMAS, 'utf8'))
const chaves = Object.keys(j.fenotipos || {}).filter(k => /^cbm-/.test(k))
const csv = fs.readFileSync(CENTIS, 'utf8')
const cal = calibradasPelaRegra(csv)
j.centisSitioNaoVisto = {
  regra: 'P5 e P95 calibrados: os intervalos de 95% (bootstrap de sítios) das frações abaixo de P5 e acima de P95 contêm 5% e nenhum é mais largo que o dobro da mediana das larguras',
  fonte: 'controles das normas, cada um avaliado pela curva ajustada sem o sítio dele (sítios com 10 exames ou mais)',
  ...(validacao ? { validacao } : {}),
  ...amostraDosCentis(csv),
  medidas: chaves.length,
  calibradas: chaves.filter(k => cal.get(k) === true).length,
  naoCalibradas: chaves.filter(k => cal.get(k) !== true)
}
const m = marcadasNosControles(lerLosoComId(LOSO), /^cbm-/)
j.marcadosNosControles = {
  fonte: 'controles das normas, cada um avaliado pela curva ajustada sem o sítio dele; só controles com z em todas as medidas',
  regra: 'limítrofe: P < 10 ou z < −1,5; alterado: P < 1 ou z < −2,0 (as regras de "Medidas marcadas" do relatório; aplicadas ao cerebelo desde a 2.9.0)',
  ...m
}
if (PARCELAS) {
  const c = marcadasNosControles([...lerLosoComId(LOSO).filter(l => /^cbm-/.test(l.fenotipo)), ...lerLosoComId(PARCELAS).filter(l => /^(ctx|lobo)-/.test(l.fenotipo))], /^(ctx|lobo|cbm)-/)
  j.marcadosNosControles.comParcelasELobos = { fonte: 'os mesmos controles, contando os volumes de parcela e de lobo (72) e as medidas do cerebelo (30); só controles com z em todas', ...c }
  console.log(`com parcelas e lobos: ${c.medidas} medidas, ${c.n} controles (${c.incompletos} incompletos): ${(100 * c.comAlgumaMarca).toFixed(1)}% com alguma marcada, ${(100 * c.comAlgumaAlterada).toFixed(1)}% com alguma alterada; mediana ${c.medianaDeMarcadas}, P95 ${c.p95DeMarcadas}`)
}
j.metodoVolume = 'correção de volume parcial (porte do pv_calc do FastSurfer) sobre a imagem conformada do app; segmentação do CerebNet v1.0.0 com localização pelo cerebelo do SynthSeg 1.0'
fs.writeFileSync(NORMAS, JSON.stringify(j, null, 1) + '\n')
console.log(`centis calibrados: ${j.centisSitioNaoVisto.calibradas}/${j.centisSitioNaoVisto.medidas}; controles ${m.n} (${m.incompletos} incompletos): ${(100 * m.comAlgumaMarca).toFixed(1)}% com alguma medida limítrofe ou alterada, ${(100 * m.comAlgumaAlterada).toFixed(1)}% com alguma alterada; mediana ${m.medianaDeMarcadas}, P95 ${m.p95DeMarcadas} → ${NORMAS}`)
