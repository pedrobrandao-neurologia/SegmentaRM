#!/bin/bash
# Normas das parcelas corticais e da espessura (item B3 do roteiro), a partir do lote com --dkt.
# OFFLINE: só lê os registros do lote (números) e escreve coeficientes e relatórios.
#
#   bash tools/parcelas_normas.sh <pasta com resultados_*.jsonl do lote das parcelas> <pasta de trabalho> [etapa]
#
# etapa (padrão: todas, na ordem): tabelas | ajuste | variancia | relatorios
#   tabelas     tabela das duas amostras (ampliada = todas as bases; cc0 = sem o fcon1000)
#   ajuste      GAMLSS das duas amostras (muitas horas; retomável: cada medida pronta fica em cache.
#               Para repartir entre máquinas: NORMAS_PARTE=k/n em cada uma, com a mesma tabela.
#               Em máquina com limite de tempo por comando: PARCELAS_LIMITE=<segundos> faz o bloco
#               parar de começar medidas novas depois desse tempo e terminar sozinho; a última
#               linha diz ESTADO: CONTINUAR (rode de novo) ou ESTADO: COMPLETO)
#   variancia   componentes de variância do z em sítio não visto e multiplicidade medida nos
#               controles → arquivo de normas
#   relatorios  validação com sítio deixado de fora e calibração dos centis das duas amostras →
#               trabalho/docs; resumo dos centis por família → arquivo de normas
#
# Nada é escrito no repositório: copiar para models/normative/ e docs/validacao/ é decisão de
# versão (muda o que o app mostra) e fica fora deste script. Requisitos: R com gamlss e nlme
# (R_LIBS), Node 18+, Python 3.
set -euo pipefail
cd "$(dirname "$0")/.."
RES=${1:?pasta dos resultados}; W=${2:?pasta de trabalho}; ETAPA=${3:-todas}
B=${PARCELAS_BOOTSTRAP:-40}; VERSAO=${PARCELAS_VERSAO:-1.0}
FEN='^(ctx|lobo|esp)-'
mkdir -p "$W/amp" "$W/cc0" "$W/docs/figuras"
quer () { [ "$ETAPA" = todas ] || [ "$ETAPA" = "$1" ]; }
N_TOTAL=$(node -e "console.log(JSON.parse(require('fs').readFileSync('dados/normas/manifesto.json','utf8')).length)")
export NORMAS_FENOTIPOS="$FEN"
export NORMAS_FONTE="Normas SegmentaRM das parcelas corticais: GAMLSS por medida no volume das parcelas DKT (FastSurferCNN restrito à fita cortical do SynthSeg 1.0 do app; córtex suave do hemisfério redistribuído na proporção do volume rígido), na soma por lobo e na espessura cortical volumétrica do app, medidos pelo motor dos lotes (tools/fastsurfer_node.mjs), com o sítio como efeito aleatório."
export NORMAS_GERADOR="tools/normas_selecao.py → tools/normas_lote.mjs --dkt → tools/parcelas_preparar.mjs → tools/normas_ajuste.R"
if quer tabelas; then
  node tools/parcelas_preparar.mjs "$RES" "$W/amp/tabela.csv"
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
  [ "$N" -eq "$N_TOTAL" ] || { echo "PAROU: a tabela tem $N exames e o manifesto, $N_TOTAL. O lote não terminou (ou há exames sem parcelas)."; exit 1; }
fi
if quer ajuste; then
  if [ -n "${PARCELAS_LIMITE:-}" ]; then export NORMAS_ATE=$(( $(date +%s) + PARCELAS_LIMITE )); fi
  for A in amp cc0; do
    # amostra já montada (arquivo de normas mais novo que a tabela): não refaz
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
  # multiplicidade medida nos controles (o app mostra essa contagem no lugar da conta teórica)
  node tools/parcelas_multiplicidade.mjs "$W/amp/val/loso_z.csv" "$W/amp/normas.json"
  node tools/parcelas_multiplicidade.mjs "$W/cc0/val/loso_z.csv" "$W/cc0/normas.json"
fi
if quer relatorios; then
  node tools/parcelas_normas_relatorio.mjs "$W/amp/normas.json" "$W/amp/val/loso_z.csv" "$W/docs/normas_parcelas_ampliadas.md" --amostra ampliada
  node tools/parcelas_normas_relatorio.mjs "$W/cc0/normas.json" "$W/cc0/val/loso_z.csv" "$W/docs/normas_parcelas.md" --amostra "só CC0"
  gzip -c "$W/amp/val/loso_z.csv" > "$W/loso_z_parcelas_ampliadas.csv.gz"; gzip -c "$W/cc0/val/loso_z.csv" > "$W/loso_z_parcelas_cc0.csv.gz"
  node tools/parcelas_rotulos.mjs "$W/amp/normas.json" > "$W/rotulos.csv"
  NORMAS_TITULO="Calibração dos centis das normas das parcelas, dos lobos e da espessura em sítio não visto" \
  NORMAS_ROTULOS="$W/rotulos.csv" Rscript tools/normas_centis.R "$W/loso_z_parcelas_ampliadas.csv.gz" "$W/docs/normas_parcelas_centis.md" "$W/docs/figuras/normas_parcelas_centis.svg" "$W/amp/tabela.csv"
  NORMAS_TITULO="Calibração dos centis das normas das parcelas, dos lobos e da espessura em sítio não visto: amostra só CC0" \
  NORMAS_ROTULOS="$W/rotulos.csv" Rscript tools/normas_centis.R "$W/loso_z_parcelas_cc0.csv.gz" "$W/docs/normas_parcelas_cc0_centis.md" "$W/docs/figuras/normas_parcelas_cc0_centis.svg" "$W/cc0/tabela.csv"
  # resumo por família no arquivo de normas (o app mostra junto do z); cada amostra com a sua validação
  node tools/parcelas_centis_resumo.mjs "$W/docs/normas_parcelas_centis.csv" "$W/amp/normas.json" --validacao docs/validacao/normas_parcelas_centis.md
  node tools/parcelas_centis_resumo.mjs "$W/docs/normas_parcelas_cc0_centis.csv" "$W/cc0/normas.json" --validacao docs/validacao/normas_parcelas_cc0_centis.md
fi
