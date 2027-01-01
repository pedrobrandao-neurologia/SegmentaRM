#!/usr/bin/env node
// Testes de navegador (Playwright + Chromium; inferência simulada, menos medula-webgl, que roda a rede real da medula
// em WebGL e em CPU): node tests/browser/run.mjs [etapas|estado|layout|dicom|conformacao|relatorio|medula-webgl]
import { testeEtapas } from './etapas.mjs'
import { testeEstado } from './estado.mjs'
import { testeLayout } from './layout.mjs'
import { testeDicom } from './dicom.mjs'
import { testeConformacao } from './conformacao.mjs'
import { testeRelatorio } from './relatorio.mjs'
import { testeMedulaWebgl } from './medula-webgl.mjs'

const quais = process.argv.slice(2)
let falhas = 0
if (!quais.length || quais.includes('etapas')) falhas += await testeEtapas()
if (!quais.length || quais.includes('estado')) falhas += await testeEstado()
if (!quais.length || quais.includes('layout')) falhas += await testeLayout()
if (!quais.length || quais.includes('dicom')) falhas += await testeDicom()
if (!quais.length || quais.includes('conformacao')) falhas += await testeConformacao()
if (!quais.length || quais.includes('relatorio')) falhas += await testeRelatorio()
if (!quais.length || quais.includes('medula-webgl')) falhas += await testeMedulaWebgl()
console.log(falhas ? `NAVEGADOR: ${falhas} falha(s)` : 'NAVEGADOR: tudo passou')
process.exit(falhas ? 1 : 0)
