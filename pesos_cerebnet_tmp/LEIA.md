# Pesos do CerebNet (FastSurfer) — temporário, para conversão

Baixado em: 2026-12-07 (12:17 UTC)

## Origem

- Registro Zenodo: "CerebNet Checkpoints", versão 1.0.0, publicado em 2023-03-01
- Página: https://zenodo.org/records/10390742
- DOI: 10.5281/zenodo.10390742 (DOI de conceito: 10.5281/zenodo.10390741)
- Autores declarados: Kügler, David; Faber, Jenny; Bahrami-Rad, Emad; Reuter, Martin (German Center for Neurodegenerative Diseases)
- Todos os arquivos vieram do Zenodo; o espelho b2share não foi necessário.

## Licença (como declarada pelo Zenodo)

Trecho de `metadata.license` em https://zenodo.org/api/records/10390742:

```json
{"id": "cc-by-4.0"}
```

- `metadata.access_right`: `"open"`
- `metadata.rights`: campo ausente no registro (não há texto adicional de direitos).
- Texto de licença dentro dos próprios arquivos `.pkl`: não verificado (os arquivos não foram abertos).

CC-BY-4.0 permite redistribuição com atribuição; por isso os `.pkl` foram incluídos no commit.

## Arquivos

| Arquivo | URL de origem | Tamanho (bytes) | md5 calculado | md5 Zenodo | md5 FastSurfer (checkpoint_paths.yaml, c4ca082) | Confere |
|---|---|---|---|---|---|---|
| CerebNet_axial_v1.0.0.pkl | https://zenodo.org/records/10390742/files/CerebNet_axial_v1.0.0.pkl | 21714342 | b62511c32e7ce059a68bb4e2728d5546 | b62511c32e7ce059a68bb4e2728d5546 | b62511c32e7ce059a68bb4e2728d5546 | sim |
| CerebNet_coronal_v1.0.0.pkl | https://zenodo.org/records/10390742/files/CerebNet_coronal_v1.0.0.pkl | 21714342 | 840f87fa05cffdbf8b9d7e385acc76be | 840f87fa05cffdbf8b9d7e385acc76be | 840f87fa05cffdbf8b9d7e385acc76be | sim |
| CerebNet_sagittal_v1.0.0.pkl | https://zenodo.org/records/10390742/files/CerebNet_sagittal_v1.0.0.pkl | 21705894 | eb836ed90893dc32950e83c8b060a360 | eb836ed90893dc32950e83c8b060a360 | eb836ed90893dc32950e83c8b060a360 | sim |

Os tamanhos baixados são iguais aos publicados pelo Zenodo.

## sha256

```
7e93f3e69dc6a8e7b11d223b59069a9f09f7f48474eb3bd31ea70cee3f603e33  CerebNet_axial_v1.0.0.pkl
3a6fb6c3ea1b5f549d00f99840cc9dd406dd1c0552213c7871f5fc0ef5ca9036  CerebNet_coronal_v1.0.0.pkl
182a3984905035dd99eac640943292ce5a5872e77e0ba87823622758bc3fc495  CerebNet_sagittal_v1.0.0.pkl
```

## Observações

- Nenhum arquivo passa de 95 MB; nada foi dividido com `split`.
- Os `.pkl` são checkpoints PyTorch (pickle): carregue-os apenas em ambiente isolado, de preferência com `torch.load(..., weights_only=True)`.
- Pasta temporária: remover depois da conversão.
