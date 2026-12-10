#!/bin/bash
# Normas da medula cervical: área de seção transversa média por janela de distância à junção
# pontomedular, a partir do lote tools/medula_lote.mjs nos controles das normas CUCA.
# OFFLINE: só lê os registros do lote (números) e escreve coeficientes e relatórios.
#
#   bash tools/medula_normas.sh <pasta com medula_*.jsonl> <pasta de trabalho> [etapa]
#
# etapa (padrão: todas, na ordem): tabelas | ajuste | variancia | relatorios
#   tabelas     tabela das duas amostras (ampliada = todas as bases; cc0 = sem o fcon1000), com a
#               regra de janela do app (lib/medula.js: JANELAS e MARGEM_DA_JANELA). Só entram os
#               exames com ao menos uma das janelas ajustadas (MEDULA_FENOTIPOS)
#   ajuste      GAMLSS das duas amostras, o mesmo modelo das outras normas do app
#               (tools/normas_ajuste.R), na escala log da área
#   variancia   componentes de variância do z em sítio não visto → arquivo de normas
#   relatorios  calibração dos centis das duas amostras em sítio não visto → trabalho/docs;
#               z de cada controle (sítio deixado de fora) → trabalho/loso_z_medula_*.csv.gz
#
# MEDULA_FENOTIPOS = expressão regular das janelas ajustadas (padrão: ^med-pmj(40|64)$).
# Nada é escrito no repositório: copiar para models/normative/ e docs/validacao/ é decisão de
# versão. Requisitos: R com gamlss e nlme (R_LIBS), Node 18+, Python 3.
set -euo pipefail
cd "$(dirname "$0")/.."
RES=${1:?pasta dos registros do lote}; W=${2:?pasta de trabalho}; ETAPA=${3:-todas}
B=${MEDULA_BOOTSTRAP:-40}; VERSAO=${MEDULA_VERSAO:-1.0}
FEN=${MEDULA_FENOTIPOS:-'^med-pmj(40|64)$'}
mkdir -p "$W/amp" "$W/cc0" "$W/docs/figuras"
quer () { [ "$ETAPA" = todas ] || [ "$ETAPA" = "$1" ]; }
N_TOTAL=$(node -e "console.log(JSON.parse(require('fs').readFileSync('dados/normas/manifesto.json','utf8')).length)")
export NORMAS_FENOTIPOS="$FEN"
export NORMAS_FONTE="Normas CUCA da medula cervical: GAMLSS por janela na área de seção transversa média (mm², com correção de ângulo) em janelas de 20 mm de distância à junção pontomedular ao longo da linha central, medida com o porte do app (modelo contraste-agnóstico v4.0 do Spinal Cord Toolbox; lib/medula.js) nos controles das normas CUCA; a janela conta quando está inteira dentro da máscara da medula (lib/medula.js: MARGEM_DA_JANELA); sítio como efeito aleatório"
export NORMAS_GERADOR="tools/normas_selecao.py → tools/medula_lote.mjs → tools/medula_preparar.mjs → tools/normas_ajuste.R"
if quer tabelas; then
  node tools/medula_preparar.mjs "$RES" "$W/tabela_completa.csv"
  python3 -I - "$W/tabela_completa.csv" "$W/amp/tabela.csv" "$W/cc0/tabela.csv" "$FEN" "$N_TOTAL" <<'PY'
import csv, re, sys
with open(sys.argv[1], newline='') as f:
    linhas = list(csv.DictReader(f)); campos = list(linhas[0].keys())
if len(linhas) != int(sys.argv[5]): sys.exit(f'PAROU: a tabela tem {len(linhas)} exames e o manifesto, {sys.argv[5]}.')
fen = [c for c in campos if re.search(sys.argv[4], c)]
if not fen: sys.exit('PAROU: MEDULA_FENOTIPOS não casa com nenhuma coluna')
com = [l for l in linhas if any(l[c] not in ('', 'NA') for c in fen)]
cc0 = [l for l in com if l['base'] != 'fcon1000']
for arq, ls in ((sys.argv[2], com), (sys.argv[3], cc0)):
    with open(arq, 'w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=campos); w.writeheader(); w.writerows(ls)
print(f'{len(linhas)} exames no lote; com ao menos uma janela ({", ".join(fen)}): ampliada {len(com)}, cc0 {len(cc0)}')
PY
fi
if quer ajuste; then
  for A in amp cc0; do
    if [ -s "$W/$A/normas.json" ] && [ "$W/$A/normas.json" -nt "$W/$A/tabela.csv" ]; then echo "$A: pronto"; continue; fi
    Rscript tools/normas_ajuste.R "$W/$A/tabela.csv" "$W/$A/normas.json" "$W/$A/val" "$B" 1 "$VERSAO" exato >> "$W/$A/ajuste.log" 2>&1 || { c=$?; echo "ESTADO: FALHA ($A, código $c)"; tail -5 "$W/$A/ajuste.log"; exit "$c"; }
    echo "$A: $(grep -a 'sítios=' "$W/$A/ajuste.log" | tail -4 | tr '\n' ';')"
  done
  echo "ESTADO: COMPLETO"
fi
if quer variancia; then
  node tools/normas_variancia_z.mjs "$W/amp/val/loso_z.csv" "$W/amp/normas.json" | head -1
  node tools/normas_variancia_z.mjs "$W/cc0/val/loso_z.csv" "$W/cc0/normas.json" | head -1
fi
if quer relatorios; then
  gzip -c "$W/amp/val/loso_z.csv" > "$W/loso_z_medula_ampliadas.csv.gz"; gzip -c "$W/cc0/val/loso_z.csv" > "$W/loso_z_medula_cc0.csv.gz"
  NORMAS_TITULO="Calibração dos centis das normas da medula cervical em sítio não visto" \
  Rscript tools/normas_centis.R "$W/loso_z_medula_ampliadas.csv.gz" "$W/docs/normas_medula_centis.md" "$W/docs/figuras/normas_medula_centis.svg" "$W/amp/tabela.csv"
  NORMAS_TITULO="Calibração dos centis das normas da medula cervical em sítio não visto: amostra só CC0" \
  Rscript tools/normas_centis.R "$W/loso_z_medula_cc0.csv.gz" "$W/docs/normas_medula_cc0_centis.md" "$W/docs/figuras/normas_medula_cc0_centis.svg" "$W/cc0/tabela.csv"
fi
