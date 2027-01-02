#!/bin/bash
# Normas do CUCA com bases de acesso controlado (OASIS-1, OASIS-3, ADNI, HCP-Aging/AABC). Roda INTEIRO no computador de
# quem aceitou os termos; passo a passo em docs/bases_controladas.md.
#
#   bash tools/bases_controladas.sh <pasta de trabalho> [etapa]
#
# Antes: um manifesto por base em <trabalho>/manifestos/<base>.json (tools/normas_local.py). A pasta de trabalho
# tem de ficar FORA do repositório: guarda volumes e idades por pessoa, que os termos não deixam redistribuir.
#
# etapa (padrão: tudo, na ordem):
#   conferir   programas, pasta e manifestos
#   testar     mede só o primeiro exame de cada base (não faz parte de "tudo")
#   medir      volumes de todos os exames (o mais demorado; pode parar e rodar de novo)
#   tabela     junta com os exames das normas em uso
#   ajuste     GAMLSS (horas; retomável)
#   variancia  variação entre sítios, para o IC e a calibração local
#   relatorio  validação com sítio deixado de fora (SÓ LOCAL: tem idade mínima e máxima por sítio)
#   pacote     confere e grava em <trabalho>/pacote o único resultado que pode sair do computador
#
# Ambiente: PARALELO = processos de medida (padrão 1); NUCLEOS = núcleos do ajuste (padrão 4); PARCIAL=1 segue com
# exames ainda por medir; BOOTSTRAP (padrão 40); BASES="adni hcpa" usa só essas. Nada é aplicado no app: isso é outra decisão.
set -euo pipefail
R=$(cd "$(dirname "$0")/.." && pwd)
W=${1:?uso: bash tools/bases_controladas.sh <pasta de trabalho> [etapa]}; ETAPA=${2:-tudo}
case "$ETAPA" in tudo|conferir|testar|medir|tabela|ajuste|variancia|relatorio|pacote) ;; *) echo "etapa desconhecida: $ETAPA"; exit 2 ;; esac
mkdir -p "$W"; W=$(cd "$W" && pwd -P)
case "$W/" in "$(cd "$R" && pwd -P)/"*) echo "PAROU: a pasta de trabalho está dentro do repositório. Escolha outra: ela guarda dados por pessoa."; exit 1 ;; esac
if git -C "$W" rev-parse --is-inside-work-tree >/dev/null 2>&1; then echo "PAROU: a pasta de trabalho está dentro de um repositório git."; exit 1; fi
chmod 700 "$W"; umask 077
mkdir -p "$W/manifestos" "$W/medidas" "$W/junto"
cd "$R"
quer () { [ "$ETAPA" = tudo ] || [ "$ETAPA" = "$1" ]; }
falta () { echo "PAROU: $1"; exit 1; }

MAN=()
# OASIS-1 reservado para a validação na doença de Alzheimer (DEC-41): quem entra na norma não pode servir de controle depois
case " ${BASES:-} " in *" oasis1 "*) [ "${OASIS1_NAS_NORMAS:-}" = sim ] || falta "o OASIS-1 está reservado para a validação (DEC-41) e não entra nas normas; para mudar isso, OASIS1_NAS_NORMAS=sim" ;; esac
[ -n "${BASES:-}" ] || [ ! -s "$W/manifestos/oasis1.json" ] || echo "AVISO: OASIS-1 deixado de fora das normas: está reservado para a validação (DEC-41)."
for b in ${BASES:-oasis3 adni hcpa}; do
  case "$b" in oasis1|oasis3|adni|hcpa) ;; *) falta "base desconhecida em BASES: $b" ;; esac
  if [ -s "$W/manifestos/$b.json" ]; then MAN+=("$b"); elif [ -n "${BASES:-}" ]; then falta "não há $W/manifestos/$b.json"; fi
done
[ ${#MAN[@]} -gt 0 ] || falta "nenhum manifesto em $W/manifestos (oasis3.json, adni.json ou hcpa.json); ver docs/bases_controladas.md"
case " ${MAN[*]} " in *" oasis1 "*" oasis3 "*) echo "AVISO: OASIS-1 e OASIS-3 podem ter pessoas em comum, sem código que as ligue. Para usar só uma: BASES=\"oasis3 …\"" ;; esac
export NORMAS_AGRADECIMENTOS="$W/agradecimentos.json"
[ -f "$NORMAS_AGRADECIMENTOS" ] || echo '{ "oasis1": "", "adni": "", "hcpa": "" }' > "$NORMAS_AGRADECIMENTOS"

if quer conferir || quer testar || quer medir; then
  command -v node >/dev/null || falta "falta o Node.js"
  node -e "require('@tensorflow/tfjs-node')" 2>/dev/null || falta "falta @tensorflow/tfjs-node (aponte NODE_PATH para a pasta node_modules)"
fi
if quer conferir || quer ajuste; then
  command -v Rscript >/dev/null || falta "falta o R"
  Rscript -e 'q(status = !all(sapply(c("gamlss", "nlme", "jsonlite"), requireNamespace, quietly = TRUE)))' >/dev/null 2>&1 || falta "faltam pacotes do R: install.packages(c('gamlss', 'jsonlite'))"
fi
if quer conferir; then
  python3 -c 'import pandas, numpy' 2>/dev/null || falta "faltam pandas e numpy no Python"
  node - "$W" "${MAN[@]}" <<'JS'
const fs = require('fs'); const [W, ...bases] = process.argv.slice(2); let ruim = 0
for (const b of bases) {
  const m = JSON.parse(fs.readFileSync(`${W}/manifestos/${b}.json`, 'utf8')); const sem = m.filter(e => !fs.existsSync(e.arquivo)).length
  const errada = m.filter(e => e.base !== b).length; const rep = m.length - new Set(m.map(e => e.sujeito)).size
  console.log(`${b}: ${m.length} exames no manifesto${sem ? `; ${sem} arquivos não encontrados` : ''}${errada ? `; ${errada} de outra base` : ''}${rep ? `; ${rep} pessoas repetidas` : ''}`)
  if (!m.length || sem || errada || rep) ruim++
}
process.exit(ruim ? 1 : 0)
JS
fi

# o registro de cada exame traz código e volume da pessoa: vai para arquivo, e a tela só mostra contagens
medir () { # base, manifesto
  local b=$1 m=$2 n=${PARALELO:-1} pids=() p
  mkdir -p "$W/medidas/$b/exames" "$W/medidas/$b/log"
  for ((k = 0; k < n; k++)); do
    node tools/normas_lote.mjs "$m" "$W/medidas/$b/exames" --qc --ambos --fatia "$k/$n" --jsonl "$W/medidas/$b" > "$W/medidas/$b/log/$k.log" 2>&1 & pids+=($!)
  done
  for p in "${pids[@]}"; do wait "$p" || true; done
}
contar () { # base → "feitos total"
  node - "$W" "$1" <<'JS'
const fs = require('fs'); const [W, b] = process.argv.slice(2); const ids = new Set(JSON.parse(fs.readFileSync(`${W}/manifestos/${b}.json`, 'utf8')).map(e => e.id)); const ok = new Set()
const d = `${W}/medidas/${b}`; for (const f of fs.existsSync(d) ? fs.readdirSync(d).filter(f => /^resultados_.*\.jsonl$/.test(f)) : []) for (const l of fs.readFileSync(`${d}/${f}`, 'utf8').split('\n')) { try { const o = JSON.parse(l); if (o.softExato && ids.has(o.id)) ok.add(o.id) } catch {} }
console.log(ok.size, ids.size)
JS
}
if [ "$ETAPA" = testar ]; then
  for b in "${MAN[@]}"; do
    node -e "const fs=require('fs');fs.writeFileSync(process.argv[2],JSON.stringify(JSON.parse(fs.readFileSync(process.argv[1],'utf8')).slice(0,1)))" "$W/manifestos/$b.json" "$W/junto/teste_$b.json"
    read -r f t2 < <(contar "$b"); [ "$f" -eq 0 ] || { echo "$b: já há exames medidos; o teste não é necessário"; rm -f "$W/junto/teste_$b.json"; continue; }
    t=$SECONDS; PARALELO=1 medir "$b" "$W/junto/teste_$b.json"; read -r f t2 < <(contar "$b"); rm -f "$W/junto/teste_$b.json"
    [ "$f" -gt 0 ] || falta "$b: o exame de teste não foi medido; veja (só você) $W/medidas/$b/log/0.log"
    echo "$b: exame de teste medido em $((SECONDS - t)) s; com 1 processo, os $t2 exames levam cerca de $(( (SECONDS - t) * t2 / 3600 )) h"
  done
fi
if quer medir; then
  for b in "${MAN[@]}"; do medir "$b" "$W/manifestos/$b.json"; read -r f t < <(contar "$b"); echo "$b: $f de $t exames medidos"; done
fi

TAB="$W/junto/tabela.csv"
if quer tabela; then
  for b in "${MAN[@]}"; do
    read -r f t < <(contar "$b"); [ "$f" -gt 0 ] || falta "$b: nenhum exame medido"
    [ "$f" -eq "$t" ] || [ "${PARCIAL:-0}" = 1 ] || falta "$b: faltam $((t - f)) de $t exames. Rode a etapa medir de novo, ou use PARCIAL=1 para seguir sem eles"
  done
  rm -rf "$W/junto/res"; mkdir -p "$W/junto/res"
  node - "$W" "${MAN[@]}" <<'JS'
// exames das normas em uso + os das bases controladas que estão no manifesto ATUAL, com a idade, o sexo e o sítio dele
const fs = require('fs'); const [W, ...bases] = process.argv.slice(2); const saida = `${W}/junto/res`; const pesos = new Set(); let antigos = 0
const linhas = (f) => fs.readFileSync(f, 'utf8').split('\n').filter(l => l.trim()).map(l => { try { return JSON.parse(l) } catch { return null } }).filter(o => o && o.softExato)
const vistos = new Set(); const grava = (nome, os) => fs.writeFileSync(`${saida}/resultados_${nome}.jsonl`, os.map(o => JSON.stringify(o)).join('\n') + '\n')
const base = fs.readdirSync('dados/normas_v2').filter(f => /^resultados_.*\.jsonl$/.test(f)).flatMap(f => linhas('dados/normas_v2/' + f)).filter(o => !vistos.has(o.id) && vistos.add(o.id))
for (const o of base) pesos.add(String(o.pesos).slice(0, 12)); antigos = base.length; grava('emuso', base)
for (const b of bases) {
  const m = new Map(JSON.parse(fs.readFileSync(`${W}/manifestos/${b}.json`, 'utf8')).map(e => [e.id, e])); const ja = new Set(); const os = []
  for (const f of fs.readdirSync(`${W}/medidas/${b}`).filter(f => /^resultados_.*\.jsonl$/.test(f))) for (const o of linhas(`${W}/medidas/${b}/${f}`)) {
    const e = m.get(o.id); if (!e || ja.has(o.id)) continue
    ja.add(o.id); pesos.add(String(o.pesos).slice(0, 12)); os.push({ ...o, base: b, sitio: e.sitio, idade: e.idade, sexo: e.sexo, fabricante: e.fabricante, modelo: e.modelo, campo: e.campo })
  }
  grava(b, os)
}
if (pesos.size !== 1) { console.error('PAROU: os exames foram medidos com pesos diferentes do SynthSeg (' + [...pesos].join(', ') + '); as normas só valem para um.'); process.exit(1) }
const N = JSON.parse(fs.readFileSync('models/normative/normas_segmentarm_ampliadas.json', 'utf8')).n
if (antigos !== N) { console.error(`PAROU: ${antigos} exames em dados/normas_v2, e as normas em uso têm ${N}.`); process.exit(1) }
JS
  node tools/normas_preparar.mjs "$W/junto/res" "$TAB" --volume exato
fi

# o cache do ajuste só olha o número de linhas: cada conteúdo de tabela ganha a própria pasta
if quer ajuste || quer variancia || quer relatorio || quer pacote; then
  [ -s "$TAB" ] || falta "rode antes a etapa tabela"
  H=$(node -e "const c=require('crypto'),f=require('fs');console.log(c.createHash('sha256').update(f.readFileSync(process.argv[1])).digest('hex').slice(0,12))" "$TAB")
  A="$W/ajuste/$H"; mkdir -p "$A"; NORMAS="$A/normas.json"
fi
if quer ajuste; then
  Rscript tools/normas_ajuste.R "$TAB" "$NORMAS" "$A/val" "${BOOTSTRAP:-40}" 0 4.0-candidata exato > "$A/ajuste.log" 2>&1 || falta "o ajuste não terminou; veja $A/ajuste.log e rode a etapa de novo (retoma de onde parou)"
  echo "ajuste pronto"
fi
if quer variancia; then
  [ -s "$NORMAS" ] || falta "rode antes a etapa ajuste"
  node tools/normas_variancia_z.mjs "$A/val/loso_z.csv" "$NORMAS" > "$A/variancia.log"; echo "variação entre sítios gravada"
fi
if quer relatorio; then
  [ -s "$NORMAS" ] || falta "rode antes a etapa ajuste"
  python3 tools/normas_relatorio.py --tabela "$TAB" --loso "$A/val/loso_z.csv" --normas "$NORMAS" --saida "$A/validacao_SO_LOCAL.md" > "$A/relatorio.log" 2>&1 || falta "relatório: veja $A/relatorio.log"
  echo "validação (não envie a ninguém: tem idade mínima e máxima por sítio) → $A/validacao_SO_LOCAL.md"
fi
if quer pacote; then
  [ -s "$NORMAS" ] || falta "rode antes a etapa ajuste"
  rm -rf "$W/pacote"; ARQS=(); for b in "${MAN[@]}"; do ARQS+=("$W/manifestos/$b.json"); done
  node tools/normas_pacote.mjs "$NORMAS" "$W/pacote" "${ARQS[@]}" || exit 1
fi
