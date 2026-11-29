#!/usr/bin/env bash
# Prepara o ambiente do SynthSeg 1.0 oficial usado por tools/equivalencia_lote.sh.
# Versões fixadas: as que rodaram em 29/11/2026 (o código oficial usa np.int, removido no
# numpy 1.24; por isso numpy 1.23.5).
#
#   tools/equivalencia_preparar.sh          # cria $EQ/venv e $EQ/SynthSeg (padrão /tmp/equiv)
#
# O código e os pesos oficiais (Apache 2.0, https://github.com/BBillot/SynthSeg) não entram no
# repositório: ficam na pasta de trabalho. O SHA-256 dos pesos é conferido.
set -euo pipefail
EQ="${EQ:-/tmp/equiv}"; PYBIN="${PYBIN:-python3}"
COMMIT=2a2aa3bbfccb83f8253a51ca8b329b9938a2646d
SHA_PESOS=7d2e32d298fe38dc51ea38e6a8e8fc5c665d56b63cddb409e8b199535f8b5298
mkdir -p "$EQ"
"$PYBIN" -c 'import sys; assert sys.version_info[:2] == (3, 11), "use Python 3.11 (PYBIN=...)"'
[ -x "$EQ/venv/bin/python" ] || "$PYBIN" -m venv "$EQ/venv"
"$EQ/venv/bin/pip" install -q --disable-pip-version-check tensorflow-cpu==2.15.1 numpy==1.23.5 scipy==1.11.4 nibabel==5.2.1
[ -d "$EQ/SynthSeg/.git" ] || git clone -q https://github.com/BBillot/SynthSeg "$EQ/SynthSeg"
git -C "$EQ/SynthSeg" checkout -q "$COMMIT"
echo "$SHA_PESOS  $EQ/SynthSeg/models/synthseg_1.0.h5" | sha256sum -c -
"$EQ/venv/bin/python" -c 'import tensorflow, numpy, nibabel, scipy; print("tensorflow", tensorflow.__version__, "numpy", numpy.__version__, "nibabel", nibabel.__version__, "scipy", scipy.__version__)'
echo "ambiente pronto em $EQ"
