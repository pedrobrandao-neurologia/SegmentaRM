# Normas com OASIS-1, OASIS-3, ADNI e HCP-Aging: passo a passo

> **OASIS-1 fora das normas (02/01/2027, DEC-41).** Ele e o MIRIAD estão reservados para a validação na doença de
> Alzheimer, e o roteiro das normas o recusa. O OASIS-3 pode ter pessoas do OASIS-1, sem código que as ligue: **decidir
> antes de usá-lo nas normas.**

Para quem aceitou os termos dessas bases. **Tudo roda no seu computador.** Só sai dele a pasta `pacote/`, com
coeficientes e contagens, depois de conferida por programa.

> **Não envie imagens, tabelas nem volumes por pessoa a ninguém, nem ao Claude ou a outra ferramenta de IA.** Isso
> vale também para um assistente de código aberto no seu computador: não o rode na pasta dos dados nem na pasta de
> trabalho. As mensagens que o roteiro mostra na tela são só contagens e podem ser coladas; os arquivos da pasta de
> trabalho, não.

## 1. O que esperar

- **80 anos ou mais** é onde essas bases mais podem ajudar: as normas em uso têm 63 controles nessa década, quase
  todos de um sítio.
- **O intervalo pode não estreitar.** Ele soma o erro de medida, a diferença entre sítios e o erro da curva. Mais
  gente reduz só o último; se os sítios novos forem mais diferentes entre si, o intervalo alarga. O resumo do pacote
  mostra o antes e o depois por idade.
- **Calibrar com controles do seu aparelho** costuma estreitar mais do que qualquer base nova
  (`tools/normas_ic.mjs`; `docs/validacao/calibracao_simulacao.md`).

## 2. Acesso

Situação lida nas páginas oficiais em 31/12/2026 por outra sessão do projeto; **não reconferida**. Leia o termo
inteiro antes de aceitar: só você pode aceitá-lo.

| Base | Como pedir | Pontos do termo que mudam o que se faz aqui |
|---|---|---|
| **HCP-Aging / AABC** | Cadastro no BALSA, com e-mail acadêmico | Não comercial. Trabalho derivado só "sob os mesmos termos": **pergunte ao AABC se coeficientes de normas podem ir num app público**, e guarde a resposta |
| **ADNI** | Pedido na LONI IDA, cerca de 2 semanas | Resumos podem ser publicados; dado por pessoa, não. Restrição a ferramentas de IA (item 4 e Apêndice A). Manuscrito passa antes pelo comitê |
| **OASIS-1** | Formulário em sites.wustl.edu/oasisbrains, aberto em 31/12/2026 | Só pesquisa não comercial; só a pessoa autorizada acessa. 18 a 96 anos, 1,5 T |
| **OASIS-3** | Pedidos fechados pelo recesso; notícias em 2027 | Só pesquisa acadêmica não comercial; só a pessoa autorizada acessa; destruir os dados ao fim |

## 3. Preparar o computador

- Node.js 22 ou mais novo, Python 3 com `pandas` e `numpy`, R com `gamlss` e `jsonlite`.
- `@tensorflow/tfjs-node` 4.22.0 numa pasta fora do repositório:

```bash
mkdir -p ~/cuca-node && cd ~/cuca-node && npm init -y && npm install @tensorflow/tfjs-node@4.22.0
export NODE_PATH=~/cuca-node/node_modules
```

- Uma pasta de trabalho em disco criptografado, **fora do repositório** e fora de pasta sincronizada (iCloud,
  Dropbox, Google Drive). O roteiro recusa pasta dentro de repositório git; nuvem ele não detecta.

```bash
W=~/cuca-normas; mkdir -p $W/manifestos
```

## 4. Um manifesto por base

O manifesto escolhe um exame por pessoa. `--priorizar-idade 80` pega, de quem tem vários, o primeiro feito com 80
anos ou mais; `--estavel` tira quem piorou depois. As duas são opcionais e **a decidir por Pedro** (DEC-38).

**HCP-Aging** (T1 sem processar, em NIfTI, e a tabela de participantes):

```bash
python3 tools/normas_local.py --hcpa /dados/hcpa --participantes /dados/hcpa/tabela.csv \
  --idade-unidade meses --priorizar-idade 80 --saida $W/manifestos/hcpa.json
```

Os nomes das colunas da tabela do AABC não foram conferidos. Se o script não achar uma, ele lista as que existem e diz
qual opção usar (`--col-sujeito`, `--col-idade`, `--col-sexo`, `--col-sitio`, `--col-visita`). Quem tem 90 anos ou mais
fica de fora: supõe-se que a base agrupe essas idades (**a conferir na documentação dela**; `--idade-maxima` muda).

**ADNI** (T1 originais em NIfTI, `ADNIMERGE.csv` e `MPRAGEMETA.csv`):

```bash
python3 tools/normas_local.py --adni /dados/adni --adnimerge /dados/ADNIMERGE.csv \
  --scanner /dados/MPRAGEMETA.csv --priorizar-idade 80 --saida $W/manifestos/adni.json
```

Peça na LONI as imagens originais. As já processadas pelo ADNI (N3, B1, Scaled) ficam de fora. Sítio = centro e campo;
centro com menos de 5 pessoas fica de fora, porque exporia as pessoas nos coeficientes do sítio.

**OASIS-3** (NIfTI e as tabelas de demografia, CDR e `OASIS3_MR_json`):

```bash
python3 tools/normas_local.py --oasis3 /dados/oasis3 --tabelas /dados/oasis3/tabelas \
  --priorizar-idade 80 --saida $W/manifestos/oasis3.json
```

**OASIS-1** (os discos descompactados e a planilha `oasis_cross-sectional` salva como CSV):

```bash
python3 tools/normas_local.py --oasis1 /dados/oasis1 --planilha /dados/oasis1/oasis_cross-sectional.csv \
  --nifti $W/oasis1_nifti --saida $W/manifestos/oasis1.json
```

As imagens vêm num formato antigo, sem orientação. O script grava cópias em NIfTI com a orientação fixa usada pelo
conversor do Clinica. **Confira a olho, em 2 ou 3 exames, se a orientação está certa antes de medir todos.** OASIS-1 e
OASIS-3 podem ter pessoas em comum, sem código que as ligue: prefira usar só uma (`BASES="oasis3 …"`).

O que cada modo aceita e recusa está no início de `tools/normas_local.py`.

## 5. Rodar

```bash
bash tools/bases_controladas.sh $W conferir   # programas, pasta e manifestos
bash tools/bases_controladas.sh $W testar     # mede 1 exame de cada base e estima o tempo total
bash tools/bases_controladas.sh $W            # tudo; pode parar e rodar de novo
```

- `PARALELO=2` mede com dois processos, se houver memória.
- Dá para rodar com uma base só e repetir quando chegar outra: o que já foi medido é reaproveitado.
- **Agradecimentos:** antes do fim, copie para `$W/agradecimentos.json` o texto exigido pelo termo do OASIS-1, do
  ADNI e do HCP-Aging, palavra por palavra. Sem ele o pacote não sai. O do OASIS-3 já está no código.

## 6. O resultado

- `$W/pacote/normas_candidatas.json`: só coeficientes. `$W/pacote/resumo.md`: contagens e largura do IC por idade,
  contra as normas em uso.
- `$W/ajuste/…/validacao_SO_LOCAL.md`: a validação completa. **Não envie:** traz a idade mínima e máxima por sítio.
- O pacote não é gerado se houver código de pessoa, caminho de arquivo, sítio com menos de 5 pessoas, idade exata em
  faixa de sítio ou agradecimento pendente. É uma conferência automática: olhe o arquivo antes de enviar.

**Nada muda no app.** Adotar as normas candidatas é outra decisão, com a validação na mão e a permissão de cada base.

## 7. Limites

- Cobre os volumes do SynthSeg. Parcelas do córtex, cerebelo e medula continuam com as normas atuais.
- "Saudável" não é igual em todas: OASIS-1 e OASIS-3 usam CDR 0 (no OASIS-1, quem tem menos de 60 anos entra sem CDR); ADNI, diagnóstico CN; HCP-Aging recruta envelhecimento típico, sem
  diagnóstico no manifesto. Parte dos idosos sem sintomas tem Alzheimer pré-clínico.
- Testado só com pastas e números fictícios e com o T1 público de exemplo. **Nada foi testado com dados reais dessas
  bases**, nem em macOS.

Referências (conferidas no PubMed): Petersen RC et al. *Neurology*. 2010;74(3):201-209.
[doi:10.1212/WNL.0b013e3181cb3e25](https://doi.org/10.1212/WNL.0b013e3181cb3e25). Bookheimer SY et al. *Neuroimage*.
2019;185:335-348. [doi:10.1016/j.neuroimage.2018.10.009](https://doi.org/10.1016/j.neuroimage.2018.10.009). OASIS-1:
[doi:10.1162/jocn.2007.19.9.1498](https://doi.org/10.1162/jocn.2007.19.9.1498).
