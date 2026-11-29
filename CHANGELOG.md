# Registro de mudanças

Versionamento semântico (MAIOR.MENOR.CORREÇÃO). Qualquer mudança em pesos de rede, normas,
cálculo do z ou limiares sobe a versão, regenera os hashes de `models/manifest-sha256.json`
e é registrada em `docs/validacao/`.

## [1.1.1] — 2026-11-29

### Corrigido
- Relatório, métodos das normas SegmentaRM: a frase "Sem brasileiros nem 1,5 T na amostra" não
  estava verificada para a amostra ampliada (21 dos 35 sítios não informam o campo magnético).
  O texto passa a ser montado a partir do arquivo de normas: quantos sítios informam o campo e
  quais campos; "nenhum sítio brasileiro" no lugar de "sem brasileiros".
- Relatório e painel: a referência à validação segue a amostra em uso
  (`docs/validacao/normas_ampliadas.md` ou `docs/validacao/normas.md`).
- JSON de exportação: a descrição das normas dizia "bases abertas CC0" e citava sempre
  `normas_segmentarm.json`, mesmo com a amostra ampliada; passa a trazer a licença dos dados e a
  remeter ao componente registrado em `reprodutibilidade`.
- Créditos do relatório: inclui o 1000 Functional Connectomes Project (Biswal e col., PNAS
  2010; CC BY-NC), exigido pela licença dos dados da amostra ampliada.

### Alterado
- Textos do relatório, do painel e das regras de QC (`models/qc_rules.json` 1.0.1) descrevem o
  que foi medido e o que conferir; saíram "sugere", "provável", "quase sempre" e as causas
  presumidas. Nenhum limiar, norma ou cálculo foi alterado.

### Acrescentado
- `CHANGELOG.md` e `tests/unit/relato_factual.test.mjs`.
- `docs/roadmap/` (diagnóstico, plano e pendências do roteiro de biomarcador quantitativo).

## [1.1.0] — até 2026-11-27

Estado anterior a este registro (PRs #1 a #34; ver o histórico do git). Última mudança de
números exibidos: normas SegmentaRM ampliadas v2.0 (1.026 controles, 35 sítios), PR #34.
