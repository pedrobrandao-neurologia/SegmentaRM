#!/usr/bin/env node
// Gera um DICOM SEG e um DICOM SR de um exame público com o motor em Node (o mesmo núcleo do
// SynthSeg do app), para a conferência com bibliotecas de terceiros (tools/dicom_validar.py;
// docs/validacao/dicom_seg_sr.md). OFFLINE: lê um NIfTI e grava arquivos locais.
//
//   NODE_PATH=<pasta com @tensorflow/tfjs-node> node tools/dicom_exemplo.mjs <saida> [exame.nii.gz]
//
// Sem o segundo argumento, usa o exame de exemplo do app (example/t1_exemplo.nii.gz, público).
// O exame é um NIfTI e não tem estudo DICOM: a identificação de origem aqui é FICTÍCIA (UIDs
// novos, paciente "Exemplo^Publico"), só para o SEG e o SR terem o que citar. No app, a
// exportação só existe com entrada DICOM e cita o estudo verdadeiro.
import fs from 'node:fs'
import path from 'node:path'
import { RAIZ, carregarSynthSeg, lerNifti, segmentar } from './synthseg_node.mjs'
import { montarSeg } from '../lib/dicom-seg.js'
import { montarSr } from '../lib/dicom-sr.js'
import { novoUid } from '../lib/dicom-escrita.js'
import { VERSION, VOLUME_SUAVE } from '../lib/versao.js'

const [saida, exame = path.join(RAIZ, 'example/t1_exemplo.nii.gz')] = process.argv.slice(2)
if (!saida) { console.error('uso: node tools/dicom_exemplo.mjs <pasta de saída> [exame.nii.gz]'); process.exit(2) }
fs.mkdirSync(saida, { recursive: true })

const rede = await carregarSynthSeg()
const t0 = Date.now()
const r = await segmentar(rede, exame, { mapas: true, volume: VOLUME_SUAVE })
console.log(`segmentação: ${((Date.now() - t0) / 1000).toFixed(0)} s`)
// a grade conformada do motor: 256³, LIA, 1 mm, centrada no volume (como em segmentar)
const nat = lerNifti(exame); const A = nat.affine
const c = [0, 1, 2].map(k => A[k][0] * (nat.dims[0] - 1) / 2 + A[k][1] * (nat.dims[1] - 1) / 2 + A[k][2] * (nat.dims[2] - 1) / 2 + A[k][3])
const affine = [[-1, 0, 0, c[0] + 127.5], [0, 0, 1, c[1] - 127.5], [0, -1, 0, c[2] + 127.5], [0, 0, 0, 1]]
const rotulos = Object.fromEntries(Object.entries(rede.labels).map(([k, n]) => [+k, n]))
const cores = JSON.parse(fs.readFileSync(path.join(RAIZ, 'models/synthseg1/colormap.json'), 'utf8'))
const origem = {
  paciente: { nome: 'Exemplo^Publico', id: 'EXEMPLO', nascimento: '', sexo: '' },
  estudo: { uid: novoUid(), data: '', hora: '', acesso: '', id: '', descricao: 'Exame de exemplo (identificação fictícia)' },
  serie: { uid: novoUid(), numero: 1, descricao: 'T1' },
  quadroDeReferencia: novoUid(),
  instancias: Array.from({ length: nat.dims[2] }, () => ({ classe: '1.2.840.10008.5.1.4.1.1.4', uid: novoUid() })),
  avisos: []
}
const t1 = Date.now()
const s = montarSeg({ seg: r.seg, dims: [256, 256, 256], affine, rotulos, cores, origem, versao: VERSION, modelo: 'SynthSeg 1.0' })
const medidas = s.segmentos.map(x => ({ indice: x.indice, rigidoMm3: x.voxels, principalMm3: r.soft[x.nome], metodo: r.soft[x.nome] != null ? 'suave' : 'rigido' }))
const sr = montarSr({ origem, seg: s, medidas, volumeSuave: VOLUME_SUAVE, volumeDoVoxel: 1, versao: VERSION, modelo: 'SynthSeg 1.0' })
const ms = Date.now() - t1
fs.writeFileSync(path.join(saida, 'seg.dcm'), s.bytes); fs.writeFileSync(path.join(saida, 'sr.dcm'), sr.bytes); fs.writeFileSync(path.join(saida, 'rotulos.u8'), r.seg)
fs.writeFileSync(path.join(saida, 'verdade.json'), JSON.stringify({
  dims: [256, 256, 256], affine, segArquivo: 'rotulos.u8',
  segmentos: s.segmentos, medidas,
  origem: { paciente: origem.paciente, estudo: { uid: origem.estudo.uid }, serie: { uid: origem.serie.uid }, quadroDeReferencia: origem.quadroDeReferencia, instancias: origem.instancias.map(x => ({ uid: x.uid })) }
}))
console.log(`SEG: ${s.segmentos.length} segmentos, ${s.quadros} quadros de ${s.linhas}×${s.colunas}, ${(s.bytes.length / 1048576).toFixed(1)} MB; SR: ${sr.grupos} grupos, ${(sr.bytes.length / 1024).toFixed(0)} kB; montagem dos dois: ${ms} ms → ${saida}`)
