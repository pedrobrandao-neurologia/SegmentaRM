#!/usr/bin/env bash
# Lote de equivalência SynthSeg do app × SynthSeg 1.0 oficial. Retomável.
#
#   tools/equivalencia_lote.sh [id ...]          # sem ids: usa dados/equivalencia/selecao.json
#   id "exemplo" = example/t1_exemplo.nii.gz (sem download)
#
# Para cada exame: baixa (curl) -> oficial (--v1 --cpu, --crop e --threads abaixo) -> app (blocos TILE)
# -> métricas -> uma linha em dados/equivalencia/resultados.jsonl -> apaga imagens e saídas.
# Pula (id, bloco) já presentes. Erros vão para dados/equivalencia/falhas.jsonl (sem dado inventado).
#
# Variáveis: EQ (pasta de trabalho, padrão /tmp/equiv, com venv/ e SynthSeg/), NODE_PATH (tfjs-node),
#   LIMITE_S (padrão 6000: não inicia novo exame depois disso), TILE (padrão 128, o do app),
#   ABLACAO (ex.: "160 192": roda também o app com esses blocos, 1 linha por bloco, mesmo oficial),
#   CROP (padrão 192) e THREADS (padrão 1): com 15 GB de RAM o oficial só coube com --crop 192 e
#   1 thread (256 sem crop e 192 com 4 threads foram mortos por falta de memória).
# Última linha: "ESTADO: COMPLETO|CONTINUAR feitos=N total=M".
set -u
AQUI="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
EQ="${EQ:-/tmp/equiv}"; LIMITE_S="${LIMITE_S:-6000}"; TILE="${TILE:-128}"; ABLACAO="${ABLACAO:-}"
CROP="${CROP:-192}"; THREADS="${THREADS:-1}"
OUT="$AQUI/dados/equivalencia"; RES="$OUT/resultados.jsonl"; FAL="$OUT/falhas.jsonl"
PY="$EQ/venv/bin/python"; export TF_CPP_MIN_LOG_LEVEL=3
mkdir -p "$OUT" "$EQ/trab"; touch "$RES"
T0=$(date +%s)

if [ $# -gt 0 ]; then IDS=("$@"); else
  mapfile -t IDS < <(python3 -I -c "import json;print('\n'.join(json.load(open('$OUT/selecao.json'))['ids']))")
fi
TOTAL=${#IDS[@]}

url_de() {  # id -> url nos manifestos
  python3 -I - "$1" "$AQUI" <<'PY'
import json, sys
i, raiz = sys.argv[1], sys.argv[2]
for n in ('normas', 'reteste'):
    for e in json.load(open(f'{raiz}/dados/{n}/manifesto.json')):
        if e['id'] == i: print(e['url']); sys.exit(0)
sys.exit(1)
PY
}
tem() {  # id tile -> 0 se já está no resultados.jsonl
  python3 -I - "$RES" "$1" "$2" <<'PY'
import json, sys
for l in open(sys.argv[1]):
    l = l.strip()
    if not l: continue
    r = json.loads(l)
    if r.get('id') == sys.argv[2] and str(r.get('tile')) == sys.argv[3]: sys.exit(0)
sys.exit(1)
PY
}
falha() { python3 -I -c "import json,sys;print(json.dumps({'id':sys.argv[1],'etapa':sys.argv[2],'erro':sys.argv[3]},ensure_ascii=False))" "$1" "$2" "$3" >> "$FAL"; echo "FALHA $1 [$2]: $3" >&2; }
medir() {  # arquivo_json cmd... : roda e grava {segundos, pico_MB, rc} (pico = maior RSS dos filhos)
  local j="$1"; shift
  "$PY" -I -c "
import sys,subprocess,resource,time,json
t=time.time();r=subprocess.run(sys.argv[2:])
ru=resource.getrusage(resource.RUSAGE_CHILDREN)
open(sys.argv[1],'w').write(json.dumps({'segundos':round(time.time()-t,1),'pico_MB':round(ru.ru_maxrss/1024),'rc':r.returncode}))
sys.exit(r.returncode)" "$j" "$@"
}

feitos_conta() {
  local n=0 i; for i in "${IDS[@]}"; do tem "$i" "$TILE" && n=$((n+1)); done; echo $n
}

for ID in "${IDS[@]}"; do
  TILES_FALTAM=()
  for T in $TILE $ABLACAO; do tem "$ID" "$T" || TILES_FALTAM+=("$T"); done
  [ ${#TILES_FALTAM[@]} -eq 0 ] && continue
  if [ $(( $(date +%s) - T0 )) -ge "$LIMITE_S" ]; then echo "limite de tempo atingido antes de $ID"; break; fi
  W="$EQ/trab/$ID"; rm -rf "$W"; mkdir -p "$W"
  echo "== $ID ($(date +%H:%M:%S))"
  if [ "$ID" = "exemplo" ]; then IMG="$AQUI/example/t1_exemplo.nii.gz"; else
    IMG="$W/t1.nii.gz"; URL=$(url_de "$ID") || { falha "$ID" url "id ausente dos manifestos"; rm -rf "$W"; continue; }
    curl -fsSL --retry 3 --max-time 900 -o "$IMG" "$URL" || { falha "$ID" download "curl falhou ($URL)"; rm -rf "$W"; continue; }
    # Algumas bases publicam .nii sem compressão: o SynthSeg oficial decide o formato pelo nome do
    # arquivo, então o nome tem de dizer a verdade (os leitores do app decidem pelo conteúdo).
    if [ "$(head -c 2 "$IMG" | od -An -tx1 | tr -d ' \n')" != "1f8b" ]; then mv "$IMG" "$W/t1.nii"; IMG="$W/t1.nii"; fi
  fi
  (cd "$EQ/SynthSeg" && medir "$W/oficial.json" "$PY" scripts/commands/SynthSeg_predict.py --i "$IMG" --o "$W/seg_of.nii.gz" --vol "$W/vol_of.csv" --v1 --cpu --threads "$THREADS" --crop "$CROP" > "$W/oficial.log" 2>&1)
  if [ ! -s "$W/seg_of.nii.gz" ] || [ ! -s "$W/vol_of.csv" ]; then
    falha "$ID" oficial "sem saída (rc=$(cat "$W/oficial.json" 2>/dev/null)); últimas linhas: $(tail -2 "$W/oficial.log" | tr '\n' ' ')"; rm -rf "$W"; [ "$ID" != exemplo ] || true; continue
  fi
  for T in "${TILES_FALTAM[@]}"; do
    node "$AQUI/tools/equivalencia_synthseg.mjs" --i "$IMG" --o "$W/app$T" --tile "$T" > "$W/app$T.log" 2>&1 || { falha "$ID" "app tile $T" "$(tail -2 "$W/app$T.log" | tr '\n' ' ')"; continue; }
    EXTRA=$("$PY" -I -c "import json,sys;d=json.load(open(sys.argv[1]));d.update(crop=int(sys.argv[2]),threads=int(sys.argv[3]));print(json.dumps(d))" "$W/oficial.json" "$CROP" "$THREADS")
    "$PY" -I "$AQUI/tools/equivalencia_metricas.py" --id "$ID" --oficial "$W/seg_of.nii.gz" --vol "$W/vol_of.csv" --app "$W/app$T" --tile "$T" --crop "$CROP" --extra "$EXTRA" --saida "$W/m$T.json" \
      && "$PY" -I -c "import json,sys;print(json.dumps(json.load(open(sys.argv[1])),ensure_ascii=False,separators=(',',':')))" "$W/m$T.json" >> "$RES" \
      || falha "$ID" "métricas tile $T" "script de métricas falhou"
  done
  rm -rf "$W"
done

F=$(feitos_conta)
if [ "$F" -ge "$TOTAL" ]; then echo "ESTADO: COMPLETO feitos=$F total=$TOTAL"; else echo "ESTADO: CONTINUAR feitos=$F total=$TOTAL"; fi
