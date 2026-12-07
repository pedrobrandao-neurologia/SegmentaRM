#!/usr/bin/env bash
# Validação do porte do CerebNet contra o código oficial (OFFLINE): para cada exame da lista,
# baixa o T1 público, roda o porte (tools/cerebnet_node.mjs --mapas), roda o código oficial sobre
# a mesma imagem conformada e a mesma máscara (tools/cerebnet_referencia.py) e apaga as imagens.
# Ficam só os números, em <saida>/<id>.json; tools/cerebnet_validacao_resumo.mjs faz a tabela.
#
#   tools/cerebnet_validacao.sh <lista.tsv: id<TAB>url> <clone do FastSurfer> <pasta dos .pkl> <python com torch> <saida>
#
# Precisa de NODE_PATH com o @tensorflow/tfjs-node 4.22.0.
set -u
LISTA=$1; FS=$2; PESOS=$3; PY=$4; SAIDA=$5
RAIZ=$(cd "$(dirname "$0")/.." && pwd)
mkdir -p "$SAIDA"
while IFS=$'\t' read -r id url; do
  [ -z "$id" ] && continue
  [ -s "$SAIDA/$id.json" ] && { echo "$id: já feito"; continue; }
  tmp=$(mktemp -d)
  if curl -sS --fail --retry 3 -o "$tmp/t1.nii.gz" "$url" \
     && node "$RAIZ/tools/cerebnet_node.mjs" "$tmp/t1.nii.gz" --mapas "$tmp/mapas" --saida "$tmp/app.json" > "$tmp/node.log" 2>&1 \
     && "$PY" "$RAIZ/tools/cerebnet_referencia.py" "$FS" "$PESOS" "$tmp/mapas" "$tmp/ref.json" > "$tmp/py.log" 2>&1; then
    node -e '
      const fs = require("fs"); const [app, ref, out, id, url] = process.argv.slice(1)
      fs.writeFileSync(out, JSON.stringify({ id, url, app: JSON.parse(fs.readFileSync(app)), oficial: JSON.parse(fs.readFileSync(ref)) }) + "\n")
    ' "$tmp/app.json" "$tmp/ref.json" "$SAIDA/$id.json" "$id" "$url"
    echo "$id: $(tail -1 "$tmp/py.log")"
  else
    echo "$id: FALHOU"; tail -3 "$tmp/node.log" "$tmp/py.log" 2>/dev/null
  fi
  rm -rf "$tmp"
done < "$LISTA"
