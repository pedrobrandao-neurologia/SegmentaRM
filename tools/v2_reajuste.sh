#!/bin/bash
# Reajuste das normas e das referências com o volume suave exato (transição para a 2.0.0,
# docs/roadmap/transicao_v2.md, itens 2, 3, 6 e 15). OFFLINE: só lê os registros do lote
# (números) e escreve coeficientes e relatórios. Nenhuma imagem é lida.
#
#   bash tools/v2_reajuste.sh <pasta com resultados_*.jsonl do lote normas v2> <pasta de trabalho> [etapa]
#
# etapa (padrão: todas, na ordem): recentragem | tabelas | ajuste | variancia | relatorios | referencias | aplicar
#   recentragem  recentragem pelo método com o volume exato (os 201 controles do DLBS) → trabalho/
#   tabelas      tabela das duas amostras (ampliada = todas as bases; cc0 = sem o fcon1000)
#   ajuste       GAMLSS das duas amostras (horas; retomável: cada fenótipo pronto fica em cache)
#   variancia    componentes de variância do z em sítio não visto → arquivo de normas (média encolhida)
#   relatorios   validação com sítio deixado de fora e calibração dos centis → trabalho/docs
#   referencias  assimetria e ocupação hipocampal das duas amostras → trabalho/
#   aplicar      copia os arquivos novos para models/normative/ e docs/validacao/ e regenera o manifesto
#
# "aplicar" é a única etapa que escreve no repositório. Requisitos: R com gamlss e nlme
# (R_LIBS), Node 18+, Python 3.
set -euo pipefail
cd "$(dirname "$0")/.."
RES=${1:?pasta dos resultados}; W=${2:?pasta de trabalho}; ETAPA=${3:-todas}
B=${V2_BOOTSTRAP:-40}
mkdir -p "$W/amp" "$W/cc0" "$W/docs/figuras"
quer () { [ "$ETAPA" = todas ] || [ "$ETAPA" = "$1" ]; }
N_TOTAL=$(node -e "console.log(JSON.parse(require('fs').readFileSync('dados/normas/manifesto.json','utf8')).length)")

if quer recentragem; then
  # a recentragem em uso foi medida com o volume top3: a tabela das normas (coluna "pipeline atual")
  # tem de usar a do volume exato, então ela vem primeiro e é passada adiante por variável de ambiente
  node tools/recentragem_lote.mjs "$RES" --volume exato --saida "$W/recentragem_synthseg.json" --doc "$W/docs/recentragem_exato.md"
fi

if quer tabelas; then
  NORMAS_RECENTRAGEM="$W/recentragem_synthseg.json" node tools/normas_preparar.mjs "$RES" "$W/amp/tabela.csv" --volume exato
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
  [ "$N" -eq "$N_TOTAL" ] || { echo "PAROU: a tabela tem $N exames e o manifesto, $N_TOTAL. O lote não terminou (ou há exames sem o volume exato)."; exit 1; }
  node tools/reteste_preparar.mjs "$RES" "$W/tabela_ia.csv" --volume exato
fi

if quer ajuste; then
  # versões: ampliada 2.0 → 3.0; cc0 1.1 → 2.0. As duas ficam "ativoPorPadrao" como hoje.
  Rscript tools/normas_ajuste.R "$W/amp/tabela.csv" "$W/amp/normas.json" "$W/amp/val" "$B" 1 3.0 exato > "$W/amp/ajuste.log" 2>&1
  Rscript tools/normas_ajuste.R "$W/cc0/tabela.csv" "$W/cc0/normas.json" "$W/cc0/val" "$B" 1 2.0 exato > "$W/cc0/ajuste.log" 2>&1
  tail -1 "$W/amp/ajuste.log"; tail -1 "$W/cc0/ajuste.log"
fi

if quer variancia; then
  node tools/normas_variancia_z.mjs "$W/amp/val/loso_z.csv" "$W/amp/normas.json" | head -1
  node tools/normas_variancia_z.mjs "$W/cc0/val/loso_z.csv" "$W/cc0/normas.json" | head -1
fi

if quer relatorios; then
  python3 tools/normas_relatorio.py --tabela "$W/amp/tabela.csv" --loso "$W/amp/val/loso_z.csv" --normas "$W/amp/normas.json" --saida "$W/docs/normas_ampliadas.md"
  python3 tools/normas_relatorio.py --tabela "$W/cc0/tabela.csv" --loso "$W/cc0/val/loso_z.csv" --normas "$W/cc0/normas.json" --saida "$W/docs/normas.md"
  gzip -c "$W/amp/val/loso_z.csv" > "$W/loso_z_ampliadas.csv.gz"; gzip -c "$W/cc0/val/loso_z.csv" > "$W/loso_z_cc0.csv.gz"
  Rscript tools/normas_centis.R "$W/loso_z_ampliadas.csv.gz" "$W/docs/normas_centis.md" "$W/docs/figuras/normas_centis.svg" "$W/amp/tabela.csv"
  # validação externa das normas só CC0: os exames do fcon1000, que não entraram no ajuste delas
  python3 -I - "$W/amp/tabela.csv" "$W/cc0/tabela_externa.csv" <<'PY'
import csv, sys
with open(sys.argv[1], newline='') as f:
    linhas = list(csv.DictReader(f)); campos = list(linhas[0].keys())
with open(sys.argv[2], 'w', newline='') as f:
    w = csv.DictWriter(f, fieldnames=campos); w.writeheader(); w.writerows([l for l in linhas if l['base'] == 'fcon1000'])
PY
  python3 tools/normas_relatorio.py --tabela "$W/cc0/tabela_externa.csv" --externo --normas "$W/cc0/normas.json" --saida "$W/docs/normas_externa.md"
fi

if quer referencias; then
  Rscript tools/referencia_multissitio.R "$W/tabela_ia.csv" "$W/referencia_mesmo_metodo_ampliada.json" "$W/docs/assimetria_hoc_ampliada.md" ampliada models/normative/referencia_mesmo_metodo_ampliada.json exato
  Rscript tools/referencia_multissitio.R "$W/tabela_ia.csv" "$W/referencia_mesmo_metodo.json" "$W/docs/assimetria_hoc.md" cc0 models/normative/referencia_mesmo_metodo.json exato
fi

if [ "$ETAPA" = aplicar ]; then
  cp "$W/amp/normas.json" models/normative/normas_segmentarm_ampliadas.json
  cp "$W/cc0/normas.json" models/normative/normas_segmentarm.json
  cp "$W/referencia_mesmo_metodo_ampliada.json" "$W/referencia_mesmo_metodo.json" "$W/recentragem_synthseg.json" models/normative/
  cp "$W/loso_z_ampliadas.csv.gz" "$W/loso_z_cc0.csv.gz" dados/normas_v2/
  echo "Arquivos de norma copiados. Faltam, à mão: os relatórios de $W/docs para docs/validacao/, VOLUME_SUAVE = 'exato' em lib/versao.js, as referências do golden (--atualizar) e node tools/manifesto_sha256.mjs."
fi
