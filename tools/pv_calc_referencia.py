#!/usr/bin/env python3
"""Gera a fixture de referência do porte em JavaScript do `pv_calc` (lib/pv-calc.js).

Monta um volume sintético pequeno e determinístico (só aritmética inteira, sem gerador de números
aleatórios), roda o `pv_calc` ORIGINAL do FastSurfer (FastSurferCNN/segstats.py), sem alteração,
e grava em tests/fixtures/pv_calc/:

    seg.u16le.gz   rótulos, uint16 little-endian
    norm.u8.gz     intensidade, uint8
    esperado.json  dimensões, casos (rótulos, mesclados, voxVol, patchSize) e a tabela que o
                   original devolveu em cada caso

Os dois vetores são gravados na ordem de memória do app, índice = x + dimX*(y + dimY*z), isto é,
`array.ravel(order="F")` do array numpy de forma (dimX, dimY, dimZ) que o `pv_calc` recebeu.

Uso (num ambiente com numpy, scipy, pandas e nibabel; Python >= 3.12):

    python -I -B tools/pv_calc_referencia.py CAMINHO_DO_CLONE_DO_FASTSURFER [PASTA_DE_SAIDA]

O FastSurfer é só importado (o caminho do clone entra no fim de sys.path); nada é executado de
dentro da pasta dele nem gravado nela. Se o torch não estiver instalado, entra um módulo vazio no
lugar: a cadeia de imports de FastSurferCNN.segstats pede `import torch` (em utils/common.py), mas
o `pv_calc` não usa nada dele.
"""

import gzip
import json
import platform
import subprocess
import sys
import types
from pathlib import Path

sys.dont_write_bytecode = True

import numpy as np  # noqa: E402

DIMS = (40, 44, 48)

# Rótulos do CerebNet (ids do FreeSurfer), na ordem de CerebNet/config/CerebNet2FreeSurfer.json
ROTULOS_CEREBNET = [46, 7, 601, 602, 603, 604, 606, 605, 607, 630, 608, 611, 614, 610, 613, 616, 631, 617, 620, 619,
                    622, 624, 623, 625, 627, 626, 628]
# Rótulos mesclados como em CerebNet/inference.py (_calc_segstats): córtex esquerdo, direito, verme
MESCLADOS_CEREBNET = [
    [8, [601, 603, 605, 608, 611, 614, 617, 620, 623, 626]],
    [47, [602, 604, 607, 610, 613, 616, 619, 622, 625, 628]],
    [632, [606, 630, 631, 624, 627]],
]
# Sementes do "cerebelo" (partição por semente mais próxima, com fronteiras irregulares)
SEMENTES = [46, 7, 601, 602, 603, 604, 606, 605, 607, 608, 611, 614, 610, 613, 616, 617, 620, 619, 622, 623, 625]


def volume_sintetico() -> tuple[np.ndarray, np.ndarray]:
    """Segmentação (uint16) e intensidade (uint8), forma (dimX, dimY, dimZ)."""
    x, y, z = np.meshgrid(*(np.arange(n, dtype=np.int64) for n in DIMS), indexing="ij")
    seg = np.zeros(DIMS, dtype=np.int64)

    # tronco (16, NÃO pedido): encosta em x = 39 e em z = 0
    seg[(x - 30) ** 2 * 40 + (y - 22) ** 2 * 40 + (z - 8) ** 2 * 20 < 4000] = 16

    # "cerebelo": elipsoide de contorno irregular que encosta em x = 0 e em z = 47, repartido
    # entre 21 rótulos pela semente mais próxima (distância com serrilhado: fronteiras tortas,
    # encontros de 3 ou mais rótulos, voxels soltos)
    serrilha = ((x * 5 + y * 11 + z * 7) % 13) * 60
    cerebelo = (x - 17) ** 2 * 30 + (y - 22) ** 2 * 50 + (z - 30) ** 2 * 26 + serrilha < 10830
    melhor = np.full(DIMS, np.iinfo(np.int64).max)
    dono = np.zeros(DIMS, dtype=np.int64)
    for i, lab in enumerate(SEMENTES):
        sx, sy, sz = 2 + (i * 17 + 5) % 33, 9 + (i * 7 + 3) % 27, 11 + (i * 13 + 1) % 36
        d = 10 * (x - sx) ** 2 + 13 * (y - sy) ** 2 + 8 * (z - sz) ** 2 + ((x * 7 + y * 13 + z * 5 + i * 11) % 11) * 12
        perto = d < melhor
        melhor[perto] = d[perto]
        dono[perto] = lab
    seg[cerebelo] = dono[cerebelo]

    # quarto ventrículo (15, só entra por um rótulo mesclado), entre o tronco e o cerebelo
    seg[(x - 25) ** 2 + (y - 22) ** 2 + (z - 16) ** 2 < 9] = 15

    # sanduíche no canto (encosta em x = 39 e z = 47): um plano de 630 entre duas fatias iguais
    # de 631 e 624, para que os dois vizinhos empatem em frequência
    canto = (x >= 33) & (z >= 38)
    seg[canto & (y >= 36) & (y <= 38)] = 631
    seg[canto & (y == 39)] = 630
    seg[canto & (y >= 40) & (y <= 42)] = 624
    # um fio de 627 com 1 voxel de espessura e um voxel solto de 626 numa aresta do volume
    seg[(x == 5) & (y == 38) & (z >= 2) & (z <= 12)] = 627
    seg[0, 30, 0] = 626
    # 628 não aparece (rótulo pedido e ausente)

    # intensidade: um nível por rótulo, mais gradiente e ruído determinístico
    base = np.zeros(seg.max() + 1, dtype=np.int64)
    base[:] = 80 + (np.arange(base.shape[0]) * 7) % 60
    base[[0, 7, 46, 15, 16]] = [30, 185, 185, 18, 150]
    base[[624, 630, 631]] = [160, 110, 150]
    ruido = ((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >> 3
    norm = base[seg] + (3 * x - 2 * y + 2 * z) // 4 + ruido % 17 - 8
    # faixa sem gradiente nem ruído (a intensidade coincide com a média local do rótulo)
    liso = z < 12
    norm[liso] = base[seg][liso]
    # no sanduíche: 631 e 624 constantes; 630 alterna 100 e 120 (média 110)
    norm[canto & (y >= 35)] = base[seg][canto & (y >= 35)]
    plano = canto & (y == 39)
    norm[plano] = 100 + 20 * (x[plano] % 2)
    return seg.astype(np.uint16), np.clip(norm, 0, 255).astype(np.uint8)


CASOS = [
    # exatamente a chamada do CerebNet
    dict(nome="cerebnet", labels=ROTULOS_CEREBNET, mesclados=MESCLADOS_CEREBNET, voxVol=1.0, patchSize=32),
    # outro voxel e outro bloco; mesclado com membro fora da lista (15), mesclado sem nenhum membro
    # presente (999), ordem dos mesclados não crescente, rótulo repetido e rótulo ausente na lista
    dict(nome="voxel_0.512_bloco_16", labels=[7, 46, 605, 601, 628, 630, 605, 626, 627],
         mesclados=[[998, [15, 7, 46]], [632, [606, 630, 631, 624, 627]], [999, [640, 641]], [47, [602, 604, 628]]],
         voxVol=0.512, patchSize=16),
    # com o rótulo 0 pedido (recorte = imagem inteira) e sem mesclados
    dict(nome="com_fundo", labels=[0, 16, 7, 601, 624, 630, 631], mesclados=[], voxVol=1.0, patchSize=32),
    # intensidade em float32 (norm * 0.37 + 1.25, em float32) e bloco que não divide o recorte
    dict(nome="norm_float32_bloco_20", labels=ROTULOS_CEREBNET, mesclados=MESCLADOS_CEREBNET, voxVol=1.0,
         patchSize=20, normFloat32=dict(escala=0.37, desloc=1.25)),
]


def importar_pv_calc(clone: Path):
    """Importa o pv_calc do clone, com um torch vazio se o de verdade não estiver instalado."""
    try:
        import torch
        versao_torch = torch.__version__
    except ModuleNotFoundError:
        substituto = types.ModuleType("torch")
        substituto.device = type("device", (), {})
        sys.modules["torch"] = substituto
        versao_torch = "ausente (módulo vazio no lugar; pv_calc não usa torch)"
    sys.path.append(str(clone))
    from FastSurferCNN.segstats import pv_calc
    return pv_calc, versao_torch


def commit_do_clone(clone: Path) -> str:
    try:
        r = subprocess.run(["git", "-C", str(clone), "rev-parse", "HEAD"], capture_output=True, text=True, check=True)
        return r.stdout.strip()
    except (OSError, subprocess.CalledProcessError):
        return "desconhecido"


def gravar_gz(caminho: Path, dados: bytes) -> None:
    with open(caminho, "wb") as f, gzip.GzipFile(fileobj=f, mode="wb", compresslevel=9, mtime=0, filename="") as g:
        g.write(dados)


def main() -> int:
    if len(sys.argv) < 2:
        print(__doc__)
        return 2
    clone = Path(sys.argv[1]).resolve()
    saida = Path(sys.argv[2]) if len(sys.argv) > 2 else Path(__file__).resolve().parent.parent / "tests/fixtures/pv_calc"
    pv_calc, versao_torch = importar_pv_calc(clone)
    import nibabel
    import pandas
    import scipy

    seg, norm = volume_sintetico()
    casos = []
    for caso in CASOS:
        guia = norm
        if "normFloat32" in caso:
            f = caso["normFloat32"]
            guia = norm.astype(np.float32) * np.float32(f["escala"]) + np.float32(f["desloc"])
            assert guia.dtype == np.float32
        tabela = pv_calc(
            seg,
            guia,
            guia,
            list(caso["labels"]),
            vox_vol=caso["voxVol"],
            patch_size=caso["patchSize"],
            merged_labels={k: list(v) for k, v in caso["mesclados"]},
        )
        linhas = []
        for linha in tabela:
            limpa = {k: (int(v) if k in ("SegId", "NVoxels") else float(v)) for k, v in linha.items()}
            assert all(np.isfinite(v) for v in limpa.values()), limpa
            linhas.append(limpa)
        casos.append({**caso, "tabela": linhas})
        print(f"{caso['nome']}: {len(linhas)} linhas")
        for linha in linhas:
            print(f"  {linha['SegId']:4d} {linha['NVoxels']:6d} {linha['Volume_mm3']:14.6f} {linha['Mean']:10.4f}")

    # sondas: confere no teste que a ordem de memória foi convertida direito
    sondas = [[x, y, z, int(seg[x, y, z]), int(norm[x, y, z])]
              for x, y, z in [(0, 30, 0), (5, 38, 7), (39, 39, 47), (25, 22, 16), (17, 22, 30), (3, 21, 40), (38, 20, 1)]]

    saida.mkdir(parents=True, exist_ok=True)
    gravar_gz(saida / "seg.u16le.gz", seg.astype("<u2").tobytes(order="F"))
    gravar_gz(saida / "norm.u8.gz", norm.tobytes(order="F"))
    esperado = {
        "descricao": "Saída do pv_calc original do FastSurfer num volume sintético; gerado por tools/pv_calc_referencia.py",
        "fonte": {
            "funcao": "FastSurferCNN.segstats.pv_calc",
            "fastsurfer_commit": commit_do_clone(clone),
            "versoes": {
                "python": platform.python_version(),
                "numpy": np.__version__,
                "scipy": scipy.__version__,
                "pandas": pandas.__version__,
                "nibabel": nibabel.__version__,
                "torch": versao_torch,
            },
        },
        "dims": list(DIMS),
        "ordem": "indice = x + dimX*(y + dimY*z); eixo x = eixo 0 do numpy (ravel em ordem F)",
        "seg": {"arquivo": "seg.u16le.gz", "tipo": "uint16 little-endian"},
        "norm": {"arquivo": "norm.u8.gz", "tipo": "uint8"},
        "rotulos_presentes": [int(v) for v in np.unique(seg)],
        "sondas": sondas,
        "casos": casos,
    }
    with open(saida / "esperado.json", "w", encoding="utf-8") as f:
        json.dump(esperado, f, ensure_ascii=False, indent=1)
        f.write("\n")
    for nome in ("seg.u16le.gz", "norm.u8.gz", "esperado.json"):
        print(f"{saida / nome}: {(saida / nome).stat().st_size} bytes")
    return 0


if __name__ == "__main__":
    sys.exit(main())
