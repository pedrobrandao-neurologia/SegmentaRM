# Equivalência do SynthSeg do app com o SynthSeg 1.0 oficial

Gerado por `tools/equivalencia_analise.py` a partir de `dados/equivalencia/resultados.jsonl` (`tools/equivalencia_lote.sh`). Referência: SynthSeg 1.0 oficial (Python/Keras, `--v1`, CPU, float32, pesos `synthseg_1.0.h5`). App: o mesmo núcleo do aplicativo (`lib/synthseg-core.js`) em TensorFlow nativo, pesos convertidos em float16, blocos de 128³ com sobreposição de 64.

Exames analisados no bloco 128: **24**.

## Resumo

- **Volume suave com os 3 maiores posteriores (o do app nas versões 1.x)**: mediana do \|viés\| por estrutura 2.10%; 16 de 31 estruturas com \|viés\| acima de 2% e 3 acima de 5%; maior viés -11.72% (Right-Inf-Lat-Vent); menor ICC(A,1) 0.934 (Right-Hippocampus).
- **Volume suave exato (em uso no app desde a versão 2.0.0)**: mediana do \|viés\| por estrutura 0.25%; 0 de 31 estruturas com \|viés\| acima de 2% e 0 acima de 5%; maior viés -1.15% (Left-Cerebellum-Cortex); menor ICC(A,1) 0.969 (Left-Cerebellum-Cortex).
- **Rótulos**: menor Dice médio por estrutura 0.9746 (Left-Pallidum); menor Dice num exame 0.8540 (Left-Pallidum).

O viés do volume das versões 1.x não afetava o z daquelas versões, porque as normas delas foram medidas com o mesmo volume; ele impedia a comparação do volume absoluto com valores do SynthSeg oficial. As normas da versão 2.0.0 foram refeitas com o volume exato.

## Por estrutura: volume suave com os 3 maiores posteriores por voxel (o do app nas versões 1.x)

Volume oficial = linha do `--vol` do oficial (soma dos posteriores depois do pós-processamento). Volume do app = a mesma soma, guardando só os 3 maiores posteriores de cada voxel; é o que o aplicativo usou nas versões 1.x, com as normas daquelas versões. Viés e limites de concordância sobre a diferença percentual (app − oficial)/oficial. Dice e HD95 sobre os rótulos duros na mesma grade (1 mm, vizinho mais próximo).

| Estrutura | n | Viés % (app suave − oficial) | Limites de concordância 95% (%) | Inclinação do viés proporcional (IC95%) | ICC(A,1) (IC95% bootstrap) | Dice médio | Dice mín. | HD95 mediano (mm) | HD95 máx. (mm) |
|---|---|---|---|---|---|---|---|---|---|
| Left-Cerebral-White-Matter | 24 | -0.09 | -1.04 a +0.86 | -0.011 (-0.034; +0.012) | 0.998 (0.995; 0.999) | 0.9885 | 0.9619 | 0.00 | 1.00 |
| Left-Cerebral-Cortex | 24 | +0.20 | -2.37 a +2.77 | -0.012 (-0.067; +0.043) | 0.992 (0.978; 0.998) | 0.9810 | 0.9312 | 0.00 | 1.00 |
| Left-Lateral-Ventricle | 24 | -2.16 | -3.87 a -0.46 | -0.012 (-0.015; -0.009) | 1.000 (0.998; 1.000) | 0.9934 | 0.9683 | 0.00 | 1.00 |
| Left-Inf-Lat-Vent | 24 | -10.95 | -18.17 a -3.73 | -0.041 (-0.075; -0.006) | 0.969 (0.819; 0.985) | 0.9759 | 0.9149 | 0.00 | 1.00 |
| Left-Cerebellum-White-Matter | 24 | -1.60 | -3.60 a +0.40 | -0.062 (-0.097; -0.028) | 0.985 (0.974; 0.990) | 0.9834 | 0.9451 | 0.00 | 1.00 |
| Left-Cerebellum-Cortex | 24 | -2.24 | -6.36 a +1.87 | -0.110 (-0.206; -0.015) | 0.944 (0.868; 0.984) | 0.9862 | 0.9337 | 0.00 | 1.41 |
| Left-Thalamus | 24 | -1.40 | -3.80 a +1.00 | -0.038 (-0.071; -0.004) | 0.990 (0.978; 0.994) | 0.9896 | 0.9653 | 1.00 | 1.00 |
| Left-Caudate | 24 | -1.03 | -2.56 a +0.51 | -0.011 (-0.035; +0.013) | 0.996 (0.991; 0.998) | 0.9911 | 0.9728 | 0.00 | 1.00 |
| Left-Putamen | 24 | -0.93 | -3.34 a +1.48 | +0.018 (-0.019; +0.056) | 0.993 (0.983; 0.998) | 0.9904 | 0.9709 | 0.00 | 1.00 |
| Left-Pallidum | 24 | -1.61 | -10.05 a +6.84 | +0.070 (+0.010; +0.129) | 0.986 (0.969; 0.994) | 0.9746 | 0.8540 | 1.00 | 1.41 |
| 3rd-Ventricle | 24 | -5.53 | -8.26 a -2.80 | -0.064 (-0.078; -0.051) | 0.993 (0.986; 0.995) | 0.9856 | 0.9501 | 0.00 | 1.00 |
| 4th-Ventricle | 24 | -3.07 | -5.84 a -0.29 | -0.019 (-0.053; +0.015) | 0.983 (0.965; 0.990) | 0.9829 | 0.9416 | 0.00 | 1.00 |
| Brain-Stem | 24 | -1.59 | -3.34 a +0.16 | -0.016 (-0.058; +0.026) | 0.979 (0.944; 0.989) | 0.9931 | 0.9827 | 0.00 | 1.00 |
| Left-Hippocampus | 24 | -2.42 | -3.87 a -0.98 | -0.025 (-0.063; +0.013) | 0.954 (0.900; 0.971) | 0.9899 | 0.9688 | 0.00 | 1.00 |
| Left-Amygdala | 24 | -3.58 | -6.59 a -0.56 | -0.013 (-0.064; +0.038) | 0.954 (0.888; 0.975) | 0.9876 | 0.9569 | 0.00 | 1.00 |
| Left-Accumbens-area | 24 | -3.54 | -8.09 a +1.00 | +0.022 (-0.037; +0.080) | 0.969 (0.924; 0.986) | 0.9767 | 0.9327 | 0.00 | 1.00 |
| Left-VentralDC | 24 | -2.19 | -4.32 a -0.05 | -0.069 (-0.127; -0.011) | 0.948 (0.914; 0.962) | 0.9829 | 0.9532 | 0.50 | 1.00 |
| Right-Cerebral-White-Matter | 24 | -0.14 | -1.00 a +0.72 | -0.026 (-0.044; -0.008) | 0.999 (0.997; 0.999) | 0.9888 | 0.9629 | 0.00 | 1.00 |
| Right-Cerebral-Cortex | 24 | +0.11 | -2.64 a +2.86 | -0.045 (-0.101; +0.010) | 0.991 (0.976; 0.998) | 0.9810 | 0.9342 | 0.00 | 1.00 |
| Right-Lateral-Ventricle | 24 | -2.10 | -3.92 a -0.28 | -0.007 (-0.010; -0.004) | 1.000 (0.998; 1.000) | 0.9931 | 0.9628 | 0.00 | 1.00 |
| Right-Inf-Lat-Vent | 24 | -11.72 | -18.39 a -5.06 | -0.070 (-0.098; -0.042) | 0.974 (0.883; 0.986) | 0.9753 | 0.9207 | 0.00 | 1.00 |
| Right-Cerebellum-White-Matter | 24 | -1.61 | -3.51 a +0.30 | -0.031 (-0.061; -0.001) | 0.990 (0.977; 0.993) | 0.9834 | 0.9488 | 0.00 | 1.00 |
| Right-Cerebellum-Cortex | 24 | -2.16 | -5.66 a +1.35 | -0.048 (-0.125; +0.029) | 0.961 (0.919; 0.983) | 0.9866 | 0.9568 | 0.50 | 1.00 |
| Right-Thalamus | 24 | -1.72 | -3.11 a -0.34 | +0.001 (-0.026; +0.029) | 0.983 (0.968; 0.990) | 0.9913 | 0.9786 | 0.00 | 1.00 |
| Right-Caudate | 24 | -0.72 | -1.79 a +0.36 | -0.013 (-0.029; +0.003) | 0.998 (0.996; 0.999) | 0.9915 | 0.9718 | 0.00 | 1.00 |
| Right-Putamen | 24 | -0.80 | -2.15 a +0.55 | -0.007 (-0.030; +0.016) | 0.996 (0.992; 0.998) | 0.9911 | 0.9750 | 0.00 | 1.00 |
| Right-Pallidum | 24 | -0.95 | -4.00 a +2.09 | +0.023 (-0.002; +0.049) | 0.997 (0.993; 0.998) | 0.9824 | 0.9482 | 0.50 | 1.00 |
| Right-Hippocampus | 24 | -2.50 | -4.05 a -0.95 | -0.042 (-0.089; +0.006) | 0.934 (0.848; 0.961) | 0.9890 | 0.9667 | 0.00 | 1.00 |
| Right-Amygdala | 24 | -3.78 | -9.75 a +2.20 | +0.027 (-0.011; +0.066) | 0.973 (0.908; 0.985) | 0.9852 | 0.9496 | 0.00 | 1.00 |
| Right-Accumbens-area | 24 | -3.01 | -7.18 a +1.15 | -0.006 (-0.064; +0.052) | 0.973 (0.939; 0.986) | 0.9794 | 0.9304 | 0.00 | 1.00 |
| Right-VentralDC | 24 | -2.47 | -4.08 a -0.87 | -0.057 (-0.100; -0.013) | 0.946 (0.897; 0.965) | 0.9833 | 0.9579 | 1.00 | 1.00 |

## Por estrutura: volume suave exato (registro por classes candidatas; o do app a partir da versão 2.0.0)

Mesma inferência, com o registro que preserva o que o pós-processamento oficial preserva (`docs/validacao/volume_suave_exato.md`). Exames com esse volume: 24. Dice e HD95 são os mesmos da tabela acima (os rótulos duros não mudam).

| Estrutura | n | Viés % (app exato − oficial) | Limites de concordância 95% (%) | Inclinação do viés proporcional (IC95%) | ICC(A,1) (IC95% bootstrap) | Dice médio | Dice mín. | HD95 mediano (mm) | HD95 máx. (mm) |
|---|---|---|---|---|---|---|---|---|---|
| Left-Cerebral-White-Matter | 24 | +0.28 | -0.66 a +1.22 | -0.005 (-0.028; +0.018) | 0.998 (0.994; 0.999) | 0.9885 | 0.9619 | 0.00 | 1.00 |
| Left-Cerebral-Cortex | 24 | +0.54 | -2.02 a +3.11 | -0.008 (-0.062; +0.047) | 0.990 (0.975; 0.998) | 0.9810 | 0.9312 | 0.00 | 1.00 |
| Left-Lateral-Ventricle | 24 | -0.12 | -0.62 a +0.39 | -0.003 (-0.004; -0.002) | 1.000 (1.000; 1.000) | 0.9934 | 0.9683 | 0.00 | 1.00 |
| Left-Inf-Lat-Vent | 24 | +0.81 | -2.80 a +4.43 | +0.026 (+0.010; +0.042) | 0.999 (0.995; 0.999) | 0.9759 | 0.9149 | 0.00 | 1.00 |
| Left-Cerebellum-White-Matter | 24 | +0.06 | -1.51 a +1.64 | -0.021 (-0.047; +0.006) | 0.998 (0.994; 0.999) | 0.9834 | 0.9451 | 0.00 | 1.00 |
| Left-Cerebellum-Cortex | 24 | -1.15 | -4.85 a +2.55 | -0.096 (-0.179; -0.012) | 0.969 (0.918; 0.996) | 0.9862 | 0.9337 | 0.00 | 1.41 |
| Left-Thalamus | 24 | -0.22 | -2.86 a +2.41 | -0.025 (-0.061; +0.011) | 0.996 (0.989; 0.999) | 0.9896 | 0.9653 | 1.00 | 1.00 |
| Left-Caudate | 24 | -0.40 | -1.71 a +0.91 | -0.002 (-0.023; +0.018) | 0.998 (0.996; 1.000) | 0.9911 | 0.9728 | 0.00 | 1.00 |
| Left-Putamen | 24 | -0.34 | -2.15 a +1.47 | +0.015 (-0.014; +0.044) | 0.997 (0.993; 0.999) | 0.9904 | 0.9709 | 0.00 | 1.00 |
| Left-Pallidum | 24 | -0.41 | -7.39 a +6.57 | +0.054 (-0.003; +0.111) | 0.990 (0.974; 0.995) | 0.9746 | 0.8540 | 1.00 | 1.41 |
| 3rd-Ventricle | 24 | -0.08 | -1.54 a +1.39 | -0.007 (-0.013; -0.002) | 1.000 (1.000; 1.000) | 0.9856 | 0.9501 | 0.00 | 1.00 |
| 4th-Ventricle | 24 | -0.20 | -2.47 a +2.06 | -0.006 (-0.034; +0.022) | 0.998 (0.995; 0.999) | 0.9829 | 0.9416 | 0.00 | 1.00 |
| Brain-Stem | 24 | -0.16 | -1.35 a +1.03 | -0.005 (-0.033; +0.023) | 0.998 (0.991; 0.999) | 0.9931 | 0.9827 | 0.00 | 1.00 |
| Left-Hippocampus | 24 | -0.18 | -1.46 a +1.11 | -0.003 (-0.037; +0.030) | 0.997 (0.991; 0.999) | 0.9899 | 0.9688 | 0.00 | 1.00 |
| Left-Amygdala | 24 | -0.64 | -3.29 a +2.00 | -0.033 (-0.082; +0.016) | 0.991 (0.973; 0.998) | 0.9876 | 0.9569 | 0.00 | 1.00 |
| Left-Accumbens-area | 24 | -0.38 | -4.38 a +3.63 | +0.026 (-0.028; +0.079) | 0.992 (0.978; 0.997) | 0.9767 | 0.9327 | 0.00 | 1.00 |
| Left-VentralDC | 24 | +0.25 | -1.67 a +2.17 | -0.030 (-0.080; +0.020) | 0.992 (0.981; 0.998) | 0.9829 | 0.9532 | 0.50 | 1.00 |
| Right-Cerebral-White-Matter | 24 | +0.23 | -0.58 a +1.03 | -0.019 (-0.036; -0.002) | 0.999 (0.996; 1.000) | 0.9888 | 0.9629 | 0.00 | 1.00 |
| Right-Cerebral-Cortex | 24 | +0.46 | -2.26 a +3.17 | -0.040 (-0.095; +0.015) | 0.990 (0.973; 0.999) | 0.9810 | 0.9342 | 0.00 | 1.00 |
| Right-Lateral-Ventricle | 24 | +0.02 | -1.10 a +1.14 | +0.003 (+0.001; +0.005) | 1.000 (1.000; 1.000) | 0.9931 | 0.9628 | 0.00 | 1.00 |
| Right-Inf-Lat-Vent | 24 | +0.51 | -2.54 a +3.56 | -0.004 (-0.012; +0.005) | 1.000 (0.998; 1.000) | 0.9753 | 0.9207 | 0.00 | 1.00 |
| Right-Cerebellum-White-Matter | 24 | +0.03 | -1.52 a +1.58 | -0.017 (-0.041; +0.007) | 0.998 (0.996; 0.999) | 0.9834 | 0.9488 | 0.00 | 1.00 |
| Right-Cerebellum-Cortex | 24 | -1.04 | -4.11 a +2.02 | -0.042 (-0.108; +0.025) | 0.982 (0.959; 0.995) | 0.9866 | 0.9568 | 0.50 | 1.00 |
| Right-Thalamus | 24 | -0.55 | -1.85 a +0.75 | +0.012 (-0.014; +0.037) | 0.997 (0.992; 0.999) | 0.9913 | 0.9786 | 0.00 | 1.00 |
| Right-Caudate | 24 | -0.11 | -0.89 a +0.67 | -0.002 (-0.012; +0.009) | 1.000 (0.999; 1.000) | 0.9915 | 0.9718 | 0.00 | 1.00 |
| Right-Putamen | 24 | -0.24 | -1.47 a +0.98 | -0.005 (-0.026; +0.016) | 0.999 (0.997; 0.999) | 0.9911 | 0.9750 | 0.00 | 1.00 |
| Right-Pallidum | 24 | +0.08 | -1.65 a +1.82 | +0.009 (-0.012; +0.029) | 0.999 (0.997; 0.999) | 0.9824 | 0.9482 | 0.50 | 1.00 |
| Right-Hippocampus | 24 | -0.29 | -1.37 a +0.79 | -0.011 (-0.044; +0.021) | 0.996 (0.991; 0.998) | 0.9890 | 0.9667 | 0.00 | 1.00 |
| Right-Amygdala | 24 | -0.51 | -2.65 a +1.63 | -0.006 (-0.033; +0.022) | 0.997 (0.987; 0.999) | 0.9852 | 0.9496 | 0.00 | 1.00 |
| Right-Accumbens-area | 24 | +0.12 | -3.53 a +3.77 | +0.010 (-0.041; +0.061) | 0.993 (0.983; 0.997) | 0.9794 | 0.9304 | 0.00 | 1.00 |
| Right-VentralDC | 24 | -0.01 | -1.13 a +1.12 | -0.009 (-0.039; +0.021) | 0.997 (0.993; 0.999) | 0.9833 | 0.9579 | 1.00 | 1.00 |

## Por exame

| Exame | Bloco | Blocos | Dice médio | Dice mín. | Maior \|Δ%\| (suave) | HD95 máx. (mm) | Oficial: s / pico MB | App: s / pico MB |
|---|---|---|---|---|---|---|---|---|
| ds004173_sub-549056_acq-standard | 128 | 18 | 0.9908 | 0.9709 | 11.84 | 1.00 | 94 / 11314 | 106 / 5666 |
| ds004856_sub-1421_w1 | 128 | 18 | 0.9872 | 0.9449 | 11.61 | 1.00 | 94 / 10777 | 102 / 4727 |
| ds005752_sub-ON44262 | 128 | 18 | 0.9935 | 0.9803 | 13.30 | 1.00 | 99 / 11578 | 102 / 5662 |
| ds004856_sub-1169_w1 | 128 | 18 | 0.9920 | 0.9772 | 15.77 | 1.00 | 92 / 10777 | 101 / 4696 |
| ds005752_sub-ON65553 | 128 | 48 | 0.9674 | 0.9422 | 7.42 | 1.00 | 110 / 12512 | 242 / 5003 |
| ds004856_sub-1797_w1 | 128 | 18 | 0.9884 | 0.9648 | 16.05 | 1.00 | 88 / 10777 | 101 / 4694 |
| ds005752_sub-ON99620 | 128 | 27 | 0.9959 | 0.9858 | 9.68 | 0.00 | 93 / 11578 | 170 / 5300 |
| ds004856_sub-208_w1 | 128 | 18 | 0.9878 | 0.9355 | 15.67 | 1.00 | 93 / 10777 | 112 / 4772 |
| ds004712_sub-16745_ses-NOT4GEP001 | 128 | 12 | 0.9973 | 0.9947 | 10.00 | 0.00 | 90 / 9823 | 83 / 5029 |
| ds004173_sub-152686_acq-standard | 128 | 18 | 0.9935 | 0.9813 | 13.96 | 1.00 | 96 / 11314 | 114 / 5603 |
| ds007522_sub-HML1392 | 128 | 27 | 0.9648 | 0.9272 | 14.09 | 1.00 | 99 / 11627 | 147 / 4832 |
| ds005752_sub-ON99871 | 128 | 36 | 0.9645 | 0.9304 | 10.26 | 1.41 | 113 / 12512 | 199 / 5410 |
| ds004712_sub-13192_ses-OXF1PRI005 | 128 | 18 | 0.9717 | 0.9318 | 13.73 | 1.00 | 89 / 9997 | 98 / 4244 |
| ds004856_sub-1882_w1 | 128 | 18 | 0.9850 | 0.8540 | 18.25 | 1.41 | 91 / 10777 | 113 / 4694 |
| ds005752_sub-ON96522 | 128 | 48 | 0.9678 | 0.9442 | 10.88 | 1.00 | 109 / 12512 | 265 / 4989 |
| ds007522_sub-HML0811 | 128 | 27 | 0.9961 | 0.9857 | 14.46 | 0.00 | 98 / 11363 | 141 / 5302 |
| ds004856_sub-133_w1 | 128 | 18 | 0.9873 | 0.9356 | 18.53 | 1.00 | 90 / 10777 | 103 / 4686 |
| ds000239_sub-01_run-08 | 128 | 27 | 0.9612 | 0.9149 | 6.59 | 1.00 | 113 / 12512 | 167 / 5757 |
| ds007522_sub-HML1262 | 128 | 27 | 0.9943 | 0.9865 | 8.01 | 1.00 | 97 / 11364 | 164 / 4824 |
| ds004712_sub-12813_ses-NOT2ING001 | 128 | 12 | 0.9949 | 0.9833 | 16.39 | 1.00 | 88 / 9993 | 78 / 5502 |
| ds005752_sub-ON04111 | 128 | 27 | 0.9952 | 0.9817 | 11.69 | 0.00 | 95 / 11578 | 136 / 5305 |
| ds004332_sub-15_acq-mpragepmcon_run-02_rec-wore | 128 | 18 | 0.9950 | 0.9849 | 10.95 | 1.00 | 96 / 10652 | 100 / 5683 |
| ds004332_sub-06_acq-mpragepmcoff_run-03_rec-wore | 128 | 18 | 0.9898 | 0.9718 | 16.97 | 1.00 | 93 / 10665 | 97 / 5671 |
| ds004332_sub-01_acq-mpragepmcon_run-03_rec-wore | 128 | 18 | 0.9931 | 0.9806 | 11.29 | 1.00 | 95 / 10651 | 92 / 5680 |

## Limitações

- n = 24 exame(s) no bloco 128; com n < 3 não há limites de concordância, inclinação nem ICC, e com n < 5 não há IC bootstrap. Intervalos de confiança com n pequeno são pouco informativos.
- O oficial não coube na memória de 15 GB sem recorte nem com 4 threads; foi rodado com `--crop 192` e 1 thread(s). O recorte é centrado no volume: exames cujo cérebro excede a caixa são marcados e excluídos acima, mas a posição do recorte pode alterar levemente o oficial perto da borda.
- A diferença entre o volume suave das versões 1.x e o oficial vem do corte nos 3 maiores posteriores por voxel (medido em `docs/validacao/volume_suave_exato.md`). O que resta no volume exato não foi separado por causa: o oficial roda em float32 e recortado; o app usa pesos em float16 (convertidos do mesmo h5) e blocos com sobreposição.
- O volume rígido do app (contagem de voxels) é registrado nos dados; a comparação usa os volumes suaves.
- Dice e HD95 usam a grade de saída do oficial e rótulos reamostrados por vizinho mais próximo a partir da grade da rede do app (ambas de 1 mm).
- Os exames são de bancos públicos CC0 dos manifestos do projeto; não representam a população clínica.

## Falhas do lote

4 falha(s) registrada(s) em `dados/equivalencia/falhas.jsonl`, em 3 exame(s): 1 na etapa "download"; 3 na etapa "oficial". Todos esses exames foram reprocessados e têm resultado.

As falhas na etapa "oficial" vieram de arquivos `.nii` sem compressão gravados pelo script com nome `.nii.gz` (o SynthSeg oficial decide o formato pelo nome); o script foi corrigido e os exames, reprocessados. A falha de "download" foi de rede.
