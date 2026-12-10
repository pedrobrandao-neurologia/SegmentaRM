# Versão 2.19.0: normas da medula cervical

10/12/2026 · segunda parte do pedido de Pedro de 09/12/2026.

Entram três componentes novos no manifesto de hashes (`normas_medula`, `normas_medula_ampliadas`,
`erro_medida_medula`) e uma claim (`medula-cervical`). Nenhuma norma, z, percentil, limiar ou conta
de volume das outras medidas muda; os hashes dos modelos e das normas anteriores são os da 2.18.0.

| O quê | Onde |
|---|---|
| Lote nos 1.026 exames, cobertura, borda da máscara e regra da janela | [`medula.md`](medula.md), seção 8 |
| Normas, modelos e validação em sítio não visto | [`normas_medula.md`](normas_medula.md) (CC0), [`normas_medula_ampliadas.md`](normas_medula_ampliadas.md) |
| Calibração dos centis em sítio não visto | [`normas_medula_cc0_centis.md`](normas_medula_cc0_centis.md), [`normas_medula_centis.md`](normas_medula_centis.md) |
| Teste-reteste e erro de medida | [`desempenho_tecnico_medula.md`](desempenho_tecnico_medula.md) |
| Claim | `docs/claims/medula-cervical.md` |

## O que foi verificado nesta versão

- Testes de unidade: 261 testes, 261 passam (`node --test "tests/unit/*.test.mjs"`, com o `@tensorflow/tfjs-node` disponível).
- Testes de navegador (`tests/browser/layout.mjs`, com o passo da medula simulado): 103 verificações, todas passam; as da medula conferem o painel (uma janela fora da máscara, uma com P e z, uma sem norma), o JSON e a seção do relatório.
- Teste golden da medula (`tests/golden/medula.mjs`): igual à referência (área média dos 14 cortes comuns do exame de exemplo: 78,11 mm²).

## O que não foi verificado

- O passo da medula com inferência real no navegador (o núcleo é o do motor em Node, que mediu os lotes).
- A tabela com P e z num exame real, no navegador: os testes de navegador e a conferência visual do
  painel e da seção do relatório foram feitos com resposta simulada do passo.
- O que está em "Não verificado" de `medula.md` (seção 10) e das normas (seção 5 de cada relatório).

## Decisões que dependem de Pedro

DEC-28 (janelas), DEC-30 (margem além da janela: nenhuma), DEC-31 (medula em "Medidas marcadas"),
DEC-32 (aviso quando a máscara começa junto à junção), além de DEC-26, DEC-27 e DEC-29, da 2.18.0.
Todas em `docs/roadmap/pendencias_pedro.md`.
