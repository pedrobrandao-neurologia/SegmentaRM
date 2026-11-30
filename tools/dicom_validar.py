#!/usr/bin/env python3
"""Conferência independente das exportações DICOM SEG e DICOM SR do SegmentaRM (C13).

Lê os arquivos com bibliotecas de terceiros (pydicom e highdicom) e compara com o que o app
tinha em memória ("verdade": volume de rótulos, matriz afim e medidas), gravado ao lado por
tools/dicom_exemplo.mjs ou pelo teste de navegador. Não lê imagem de paciente: só o SEG, o SR e
o JSON de conferência.

  python3 tools/dicom_validar.py <pasta com seg.dcm, sr.dcm e verdade.json>

O que é conferido:
  SEG  leitura pelo highdicom; número de segmentos; rótulo, código e lado de cada um; voxels de
       cada segmento nas MESMAS coordenadas do paciente (LPS, em mm) que a matriz afim do app dá;
       referência à série e às imagens de origem; FrameOfReferenceUID, estudo e paciente.
  SR   leitura pelo highdicom como relatório TID 1500; um grupo por segmento, que cita o SEG e o
       número do segmento; volume da contagem de voxels e volume principal iguais aos do app.
Sai com código 1 se algo diferir. Requer pydicom >= 3 e highdicom >= 0.23.
"""
import json
import os
import sys

import numpy as np
import pydicom
import highdicom as hd

VOLUME = ('118565006', 'SCT')
SOMA_DE_VOXELS = ('126030', 'DCM')


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    d = sys.argv[1]
    v = json.load(open(os.path.join(d, 'verdade.json')))
    falhas = []

    def conferir(cond, msg):
        print(('  ok    ' if cond else '  FALHA ') + msg)
        if not cond:
            falhas.append(msg)

    nx, ny, nz = v['dims']
    A = np.array(v['affine'], dtype=float)
    lps = np.diag([-1.0, -1.0, 1.0, 1.0]) @ A          # voxel (i, j, k) → paciente (LPS)
    if 'segArquivo' in v:
        rot = np.fromfile(os.path.join(d, v['segArquivo']), dtype=np.uint8).reshape((nz, ny, nx))   # [k, j, i]
    else:
        rot = np.array(v['seg'], dtype=np.uint8).reshape((nz, ny, nx))
    orig = v['origem']

    print(f'SEG ({os.path.join(d, "seg.dcm")})')
    seg = hd.seg.segread(os.path.join(d, 'seg.dcm'))
    conferir(seg.SOPClassUID == '1.2.840.10008.5.1.4.1.1.66.4', 'classe Segmentation Storage')
    conferir(seg.number_of_segments == len(v['segmentos']), f'{seg.number_of_segments} segmentos (esperados {len(v["segmentos"])})')
    conferir(seg.FrameOfReferenceUID == orig['quadroDeReferencia'], 'FrameOfReferenceUID igual ao da série de origem')
    conferir(seg.StudyInstanceUID == orig['estudo']['uid'], 'mesmo estudo da série de origem')
    conferir(str(seg.PatientID) == orig['paciente']['id'] and str(seg.PatientName) == orig['paciente']['nome'], 'identificação do paciente copiada da origem')
    ref = seg.ReferencedSeriesSequence[0]
    uids = sorted(x.ReferencedSOPInstanceUID for x in ref.ReferencedInstanceSequence)
    conferir(ref.SeriesInstanceUID == orig['serie']['uid'] and uids == sorted(x['uid'] for x in orig['instancias']), f'referência à série de origem e às {len(uids)} imagens')
    vol = seg.get_volume(combine_segments=True)
    arr = np.asarray(vol.array)
    aff = np.asarray(vol.affine)
    for s in v['segmentos']:
        desc = seg.get_segment_description(s['numero'])
        tipo = desc.segmented_property_type
        lado = None
        if 'SegmentedPropertyTypeModifierCodeSequence' in desc.SegmentedPropertyTypeCodeSequence[0]:
            m = desc.SegmentedPropertyTypeCodeSequence[0].SegmentedPropertyTypeModifierCodeSequence[0]
            lado = [m.CodeValue, m.CodingSchemeDesignator, m.CodeMeaning]
        conferir(desc.segment_label == s['nome'] and [tipo.value, tipo.scheme_designator, tipo.meaning] == s['tipo'] and lado == s['lado'],
                 f'segmento {s["numero"]} {s["nome"]}: rótulo, código {s["tipo"][0]} e lado')
        # coordenadas LPS dos voxels do segmento: pelo SEG e pela matriz afim do app
        idx = np.argwhere(arr == s['numero'])
        do_seg = (aff @ np.c_[idx, np.ones(len(idx))].T).T[:, :3]
        kji = np.argwhere(rot == s['indice'])
        do_app = (lps @ np.c_[kji[:, ::-1], np.ones(len(kji))].T).T[:, :3]
        iguais = len(do_seg) == len(do_app) and len(do_seg) > 0
        dmax = None
        if iguais:
            a = do_seg[np.lexsort(np.round(do_seg, 3).T)]
            b = do_app[np.lexsort(np.round(do_app, 3).T)]
            dmax = float(np.abs(a - b).max())
            iguais = dmax < 1e-3
        conferir(iguais, f'segmento {s["numero"]}: {len(do_seg)} voxels nas mesmas coordenadas do paciente' + (f' (maior diferença {dmax:.2e} mm)' if dmax is not None else f' (app: {len(do_app)})'))

    print(f'SR ({os.path.join(d, "sr.dcm")})')
    sr = hd.sr.srread(os.path.join(d, 'sr.dcm'))
    conferir(sr.SOPClassUID == '1.2.840.10008.5.1.4.1.1.88.34', 'classe Comprehensive 3D SR')
    conferir(sr.StudyInstanceUID == orig['estudo']['uid'], 'mesmo estudo')
    conferir((sr.CompletionFlag, sr.VerificationFlag, sr.PreliminaryFlag) == ('PARTIAL', 'UNVERIFIED', 'PRELIMINARY'), 'marcado como parcial, não verificado e preliminar')
    ev = sr.CurrentRequestedProcedureEvidenceSequence[0].ReferencedSeriesSequence[0].ReferencedSOPSequence[0]
    conferir(ev.ReferencedSOPInstanceUID == seg.SOPInstanceUID, 'a evidência citada é o SEG')
    grupos = sr.content.get_volumetric_roi_measurement_groups()
    conferir(len(grupos) == len(v['segmentos']), f'{len(grupos)} grupos de medidas, lidos como TID 1411')
    med = {m['indice']: m for m in v['medidas']}
    por_numero = {s['numero']: s for s in v['segmentos']}
    for g in grupos:
        rs = g.referenced_segment
        numeros = list(rs.referenced_segment_numbers) if rs is not None else []
        s = por_numero.get(int(numeros[0])) if len(numeros) == 1 else None
        if s is None:
            conferir(False, 'grupo sem referência a um segmento do SEG')
            continue
        m = med[s['indice']]
        cita = rs.referenced_sop_instance_uid == seg.SOPInstanceUID and rs.source_series_for_segmentation is not None \
            and rs.source_series_for_segmentation.value == orig['serie']['uid']
        sitio = g.finding_sites[0] if g.finding_sites else None
        lado = sitio.laterality if sitio is not None else None
        cita = cita and sitio is not None and [sitio.value.value, sitio.value.scheme_designator, sitio.value.meaning] == s['tipo'] \
            and ([lado.value, lado.scheme_designator, lado.meaning] if lado is not None else None) == s['lado']
        nums = g.get_measurements(name=hd.sr.CodedConcept(*VOLUME, 'Volume'))
        rigido = suave = None
        for n in nums:
            cod = (n.method.value, n.method.scheme_designator) if n.method is not None else None
            if cod == SOMA_DE_VOXELS:
                rigido = float(n.value)
            else:
                suave = float(n.value)
        ok = cita and g.tracking_identifier == s['nome'] and g.tracking_uid == s['rastreio'] and rigido is not None and abs(rigido - m['rigidoMm3']) < 1e-3
        if m['metodo'] != 'rigido':
            ok = ok and suave is not None and abs(suave - m['principalMm3']) < 1e-3
        else:
            ok = ok and suave is None
        conferir(ok, f'grupo de {s["nome"]}: cita o segmento {s["numero"]}; contagem {rigido} mm³' + (f'; principal {suave} mm³' if suave is not None else ''))

    print(f'{"SEM FALHAS" if not falhas else str(len(falhas)) + " FALHA(S)"}  (pydicom {pydicom.__version__}, highdicom {hd.__version__})')
    sys.exit(1 if falhas else 0)


if __name__ == '__main__':
    main()
