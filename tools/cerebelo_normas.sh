#!/bin/bash
# Normas do cerebelo (lóbulos do CerebNet), a partir do lote com --cerebnet.
# OFFLINE: só lê os registros do lote (números) e escreve coeficientes e relatórios.
#
#   bash tools/cerebelo_normas.sh <pasta com resultados_cerebelo.jsonl> <pasta de trabalho> [etapa]
#
# etapa (padrão: todas, na ordem): tabelas | ajuste | variancia | relatorios
#   tabelas     tabela das duas amostras (ampliada = todas as bases; cc0 = sem o fcon1000)
#   ajuste      GAMLSS das duas amostras, o mesmo modelo das outras normas do app
#               (tools/normas_ajuste.R); retomável: cada medida pronta fica em cache.
#               CEREBELO_LIMITE=<segundos> faz o bloco parar de começar medidas novas depois desse
#               tempo; a última linha diz ESTADO: CONTINUAR (rode de novo) ou ESTADO: COMPLETO
#   variancia   componentes de variância do z em sítio não visto → arquivo de normas
#   relatorios  calibração dos centis das duas amostras em sítio não visto → trabalho/docs;
#               z de cada controle (sítio deixado de fora) → trabalho/loso_z_cerebelo_*.csv.gz
#
# Nada é escrito no repositório: copiar para models/normative/ e docs/validacao/ é decisão de
# versão. Requisitos: R com gamlss e nlme (R_LIBS), Node 18+, Python 3.
set -euo pipefail
cd "$(dirname "$0")/.."
RES=${1:?pasta dos resultados}; W=${2:?pasta de trabalho}; ETAPA=${3:-todas}
B=${CEREBELO_BOOTSTRAP:-40}; VERSAO=${CEREBELO_VERSAO:-1.0}
FEN='^cbm-'
mkdir -p "$W/amp" "$W/cc0" "$W/docs/figuras"
quer () { [ "$ETAPA" = todas ] || [ "$ETAPA" = "$1" ]; }
N_TOTAL=$(node -e "console.log(JSON.parse(require('fs').readFileSync('dados/normas/manifesto.json','utf8')).length)")
export NORMAS_FENOTIPOS="$FEN"
export NORMAS_FONTE="Normas CUCA do cerebelo: GAMLSS por medida no volume (correção de volume parcial sobre a imagem conformada) das 27 estruturas do CerebNet v1.0.0 e dos três agregados (córtex cerebelar esquerdo, direito e vérmis), medidos com o porte do app (localização pelo cerebelo do SynthSeg 1.0) nos controles das normas CUCA; sítio como efeito aleatório"
export NORMAS_GERADOR="tools/normas_selecao.py → tools/normas_lote.mjs --cerebnet → tools/cerebelo_juntar.mjs → tools/cerebelo_preparar.mjs → tools/normas_ajuste.R"
if quer tabelas; then
  node tools/cerebelo_preparar.mjs "$RES" "$W/amp/tabela.csv"
  python3 -I - "$W/amp/tabela.csv" "$W/cc0/tabela.csv" <<'PY'
import csv, sys
with open(sys.argv[1], newline='') as f:
    linhas = list(csv.DictReader(f)); campos = list(linhas[0].keys())
cc0 = [l for l in linhas if l['base'] != 'fcon1000']
with open(sys.argv[2], 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=campos); w.writeheader(); w.writerows(cc0)
print(f'ampliada: {len(linhas)} exames; cc0: {len(cc0)} exames')
PY
  N=$(($(wc -l < "$W/amp/tabela.csv") - 1))
  [ "$N" -eq "$N_TOTAL" ] || { echo "PAROU: a tabela tem $N exames e o manifesto, $N_TOTAL."; exit 1; }
fi
if quer ajuste; then
  if [ -n "${CEREBELO_LIMITE:-}" ]; then export NORMAS_ATE=$(( $(date +%s) + CEREBELO_LIMITE )); fi
  for A in amp cc0; do
    if [ -s "$W/$A/normas.json" ] && [ "$W/$A/normas.json" -nt "$W/$A/tabela.csv" ]; then echo "$A: pronto"; continue; fi
    Rscript tools/normas_ajuste.R "$W/$A/tabela.csv" "$W/$A/normas.json" "$W/$A/val" "$B" 1 "$VERSAO" exato >> "$W/$A/ajuste.log" 2>&1 || {
      c=$?; echo "$A: $(grep -a '^ESTADO' "$W/$A/ajuste.log" | tail -1)"
      if [ "$c" -eq 3 ]; then echo "ESTADO: CONTINUAR ($A: $(ls "$W/$A/val/cache" | wc -l) medidas no cache)"; exit 0; fi
      echo "ESTADO: FALHA ($A, código $c)"; exit "$c"
    }
    echo "$A: $(tail -1 "$W/$A/ajuste.log")"
  done
  echo "ESTADO: COMPLETO"
fi
if quer variancia; then
  node tools/normas_variancia_z.mjs "$W/amp/val/loso_z.csv" "$W/amp/normas.json" | head -1
  node tools/normas_variancia_z.mjs "$W/cc0/val/loso_z.csv" "$W/cc0/normas.json" | head -1
fi
if quer relatorios; then
  gzip -c "$W/amp/val/loso_z.csv" > "$W/loso_z_cerebelo_ampliadas.csv.gz"; gzip -c "$W/cc0/val/loso_z.csv" > "$W/loso_z_cerebelo_cc0.csv.gz"
  NORMAS_TITULO="Calibração dos centis das normas do cerebelo (CerebNet) em sítio não visto" \
  Rscript tools/normas_centis.R "$W/loso_z_cerebelo_ampliadas.csv.gz" "$W/docs/normas_cerebelo_centis.md" "$W/docs/figuras/normas_cerebelo_centis.svg" "$W/amp/tabela.csv"
  NORMAS_TITULO="Calibração dos centis das normas do cerebelo (CerebNet) em sítio não visto: amostra só CC0" \
  Rscript tools/normas_centis.R "$W/loso_z_cerebelo_cc0.csv.gz" "$W/docs/normas_cerebelo_cc0_centis.md" "$W/docs/figuras/normas_cerebelo_cc0_centis.svg" "$W/cc0/tabela.csv"
fi
