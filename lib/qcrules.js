// Motor das regras de QC declarativas (models/qc_rules.json). Os limiares e textos ficam no
// JSON — editáveis, com status "provisório"/"validado" e fonte —; aqui fica só a lógica de
// cada TIPO de regra, sem avaliar expressões arbitrárias. Entrada: o contexto já calculado
// (normas, estatísticas, QC interno, VIC, HOC, assimetria); saída: os alertas disparados,
// cada um com as capturas de corte que pede para a inspeção guiada.

const fmtZ = (z) => (z >= 0 ? '+' : '−') + Math.abs(z).toFixed(2).replace('.', ',')
const fmt = (v, d = 2) => (+v).toFixed(d).replace('.', ',')
const preenche = (tpl, vars) => String(tpl || '').replace(/\{(\w+)\}/g, (_, k) => vars[k] != null ? String(vars[k]) : '—')

/**
 * Ocupação hipocampal por lado: HOC = V_hip / (V_hip + V_corno_temporal).
 * Reduz o efeito do tamanho da cabeça e cai com a expansão do corno temporal.
 * → { E: {hoc, hip, cornoTemporal}, D: {...} } (lados sem os dois rótulos ficam de fora)
 */
export function ocupacaoHipocampal (stats) {
  const out = {}
  if (!stats || !stats.rows) return out
  for (const [lado, pre] of [['E', 'Left'], ['D', 'Right']]) {
    const hip = stats.rows.find(r => r.name === `${pre}-Hippocampus`)
    const ilv = stats.rows.find(r => r.name === `${pre}-Inf-Lat-Vent`)
    if (hip && ilv && hip.volMm3 > 0 && ilv.volMm3 >= 0) {
      out[lado] = { hoc: hip.volMm3 / (hip.volMm3 + ilv.volMm3), hip: hip.volMm3, cornoTemporal: ilv.volMm3 }
    }
  }
  return out
}

const TIPOS = {
  z_extremo (p, c) {
    const itens = (c.normas && c.normas.flags || []).filter(f => Math.abs(f.z) >= p.zAbs)
    return itens.map(f => ({ vars: { estrutura: f.pt, z: fmtZ(f.z) }, estruturas: [f.pt] }))
  },
  desvios_em_bloco (p, c) {
    const m = c.normas && c.normas.multiplicidade
    if (!m || !m.m) return []
    const frac = m.fracPositivos > 0.5 ? m.fracPositivos : 1 - m.fracPositivos
    if (m.observadoAbs2 >= p.minObservados && m.observadoAbs2 > p.fatorEsperado * m.esperadoAbs2 && frac >= p.fracMesmoSinal) {
      return [{ vars: { observados: m.observadoAbs2, m: m.m, esperado: fmt(m.esperadoAbs2, 1), pct: Math.round(100 * frac) } }]
    }
    return []
  },
  fronteira_sc_sb (p, c) {
    const g = (c.normas && c.normas.globals) || []
    const gm = g.find(x => x.pheno === 'GMV')
    const wm = g.find(x => x.pheno === 'WMV')
    if (!gm || !wm || !(c.idade >= p.idadeMin)) return []
    if (gm.z >= p.zCortexMin && wm.z <= p.zSBMax) return [{ vars: { zc: fmtZ(gm.z), zb: fmtZ(wm.z), idade: fmt(c.idade, 0) } }]
    return []
  },
  hipocampo_corno_temporal (p, c) {
    const sub = (c.normas && c.normas.subcorticais) || []
    const out = []
    for (const [lado, nome] of [['E', 'esquerdo'], ['D', 'direito']]) {
      const h = sub.find(x => x.pheno === 'Hippocampus' && x.hemi === lado)
      const hoc = c.hoc && c.hoc[lado]
      // com referência do mesmo método, o corte é o z da HOC para a idade; sem ela, o corte fixo
      const baixa = hoc && (hoc.z != null && p.zHocMax != null ? hoc.z <= p.zHocMax : hoc.hoc < p.hocMax)
      if (h && hoc && h.z >= p.zHipMin && baixa) {
        out.push({ vars: { lado: `Lado ${nome}`, z: fmtZ(h.z), hoc: fmt(hoc.hoc, 2) + (hoc.z != null ? ` (z ${fmtZ(hoc.z)} para a idade)` : '') }, estruturas: [`${lado === 'E' ? 'Left' : 'Right'}-Hippocampus`] })
      }
    }
    return out
  },
  idade_borda (p, c) {
    const pv = c.normas && c.normas.proveniencia
    if (!pv) return []
    // com as normas CUCA, as parcelas ainda usam o BrainChart: só a borda da norma em uso conta
    const emUso = pv.segmentarm ? [pv.segmentarm] : [pv.brainchart, pv.centilebrain]
    const nomes = emUso.filter(x => x && x.borda).map(x => x.norma)
    const criterio = pv.segmentarm ? 'década de idade com poucos controles ou poucos sítios' : `idade a menos de ${p.anos} anos do limite (ou além)`
    return nomes.length ? [{ vars: { normas: nomes.join(' e '), anos: p.anos, criterio } }] : []
  },
  confianca_baixa (p, c) {
    const r = c.qc && c.qc.resumo
    if (!r || !r.gruposEmAlerta || !r.gruposEmAlerta.length) return []
    return [{ vars: { corte: fmt(p.corte, 2), grupos: r.gruposEmAlerta.join(', ') } }]
  },
  vic_aviso (p, c) {
    return c.icv && c.icv.aviso ? [{ vars: { aviso: c.icv.aviso } }] : []
  },
  recentragem_fora_do_dominio (p, c) {
    const pv = c.normas && c.normas.proveniencia
    const rc = pv && pv.recentragem
    // com o sítio calibrado (nível C) o deslocamento residual já foi medido nos controles locais
    if (!rc || !rc.dominio || pv.calibracao) return []
    const aq = c.aquisicao || {}
    const difs = []
    if (!aq.fabricante && !aq.campoT) difs.push('aquisição desconhecida (entrada sem cabeçalho DICOM)')
    if (aq.fabricante && rc.dominio.fabricante && !new RegExp(rc.dominio.fabricante, 'i').test(aq.fabricante)) difs.push(`fabricante ${aq.fabricante}`)
    if (aq.campoT && rc.dominio.campoT && Math.abs(aq.campoT - rc.dominio.campoT) > 0.25) difs.push(`campo de ${fmt(aq.campoT, 1)} T`)
    return difs.length ? [{ vars: { difs: difs.join(', '), dominio: rc.dominio.descricao || '' } }] : []
  },
  bloco_reduzido (p, c) {
    // a GPU (limite de textura) ou a variante "memória baixa" reduziu o bloco do SynthSeg
    const b = c.segmentacao && c.segmentacao.bloco
    if (!b || !(b.usado < p.blocoRef)) return []
    const motivo = b.pedido < p.blocoRef ? 'variante "memória baixa"' : `limite de textura da GPU; pedido ${b.pedido}³`
    return [{ vars: { bloco: b.usado, ref: p.blocoRef, motivo } }]
  },
  entrada_fora_do_dominio (p, c) {
    // a recentragem e as referências do mesmo método foram medidas com a imagem nativa da cabeça
    // inteira, sem pré-processamento e com espelhamento E/D (o caminho oficial do SynthSeg)
    const d = c.segmentacao && c.segmentacao.dominio
    if (!d) return []
    const difs = [d.bet && 'extração cerebral antes da rede', d.synthsr && 'entrada sintetizada pelo SynthSR',
      d.recorte && 'recorte de pescoço', d.suavizacao && 'suavização', d.espelhamento === false && 'sem a média com o volume espelhado'].filter(Boolean)
    return difs.length ? [{ vars: { difs: difs.join(', ') } }] : []
  },
  imagem_borrada (p, c) {
    // c.nitidez = situarNitidez(...) de lib/nitidez.js: só dispara com a imagem original na entrada
    // da rede e com limiar definido no arquivo de referência (derivado dos controles)
    const n = c.nitidez
    if (!n || !n.comparavel || !n.acima) return []
    return [{ vars: { largura: fmt(n.larguraMm, 2), limiar: fmt(n.limiarMm, 2), mediana: fmt(n.medianaMm, 2), voxel: n.voxelMaxMm > 0 ? ` Voxel nativo máximo: ${fmt(n.voxelMaxMm, 2)} mm.` : '', suavizacao: n.suavizacao ? ' A suavização escolhida no pré-processamento alarga as bordas.' : '' } }]
  },
  assimetria_extrema (p, c) {
    const pares = (c.assimetria || []).filter(x => x.zIA != null && Math.abs(x.zIA) >= p.zAbs)
    if (!pares.length) return []
    return [{ vars: { estruturas: pares.map(x => `${x.ptName}: IA ${fmt(x.ai, 1)}% (z ${fmtZ(x.zIA)})`).join('; ') }, estruturas: pares.map(x => x.nomeE).filter(Boolean) }]
  }
}

/**
 * @param regras  conteúdo de models/qc_rules.json
 * @param ctx     { idade, sexo, normas, stats, qc, icv, hoc, assimetria, aquisicao, segmentacao, nitidez }
 * @returns alertas [{ id, titulo, severidade, mensagem, recomendacao, status, fonte, capturas, estruturas }]
 */
export function avaliarRegras (regras, ctx) {
  const out = []
  for (const r of (regras && regras.regras) || []) {
    const fn = TIPOS[r.tipo]
    if (!fn) continue
    let hits = []
    try { hits = fn(r.params || {}, ctx) } catch { hits = [] }
    for (const h of hits) {
      out.push({
        id: r.id, titulo: r.titulo, severidade: r.severidade || 'atencao',
        mensagem: preenche(r.mensagem, h.vars || {}),
        recomendacao: r.recomendacao || '',
        status: r.status || 'provisório', fonte: r.fonte || '',
        capturas: r.capturas || [], estruturas: h.estruturas || []
      })
    }
  }
  const ordem = { alerta: 0, atencao: 1, info: 2 }
  return out.sort((a, b) => (ordem[a.severidade] ?? 3) - (ordem[b.severidade] ?? 3))
}

// centróide (RAS mm) ponderado pelo volume de um conjunto de linhas
function centroide (rows) {
  let w = 0; const c = [0, 0, 0]
  for (const r of rows) {
    if (!r || !r.centroid || !(r.volMm3 > 0)) continue
    for (let k = 0; k < 3; k++) c[k] += r.centroid[k] * r.volMm3
    w += r.volMm3
  }
  return w > 0 ? c.map(v => v / w) : null
}

/**
 * Alvos de captura (plano + ponto RAS + legenda) para os pedidos dos alertas:
 * 'hipocampo' (coronal pelos dois, sagitais E/D), 'occipital' (axial + sagitais E/D pelo lobo
 * occipital), 'cerebro' (3 planos pelo centro do encéfalo) e 'estrutura' (3 planos pelas
 * estruturas citadas no alerta).
 */
export function alvosDeCaptura (alertas, stats) {
  if (!stats || !stats.rows) return []
  const byName = (n) => stats.rows.find(r => r.name === n)
  const byPt = (pt) => stats.rows.find(r => r.ptName === pt || r.name === pt)
  const pedidos = new Set()
  const estruturas = new Set()
  for (const a of alertas) {
    for (const cap of a.capturas || []) pedidos.add(cap)
    for (const e of a.estruturas || []) estruturas.add(e)
  }
  const alvos = []
  const push = (plano, mm, legenda) => { if (mm) alvos.push({ plano, mm, legenda }) }
  if (pedidos.has('hipocampo')) {
    const hl = byName('Left-Hippocampus'); const hr = byName('Right-Hippocampus')
    push('coronal', centroide([hl, hr]), 'Hipocampos — coronal')
    push('sagital', hl && hl.centroid, 'Hipocampo esquerdo — sagital')
    push('sagital', hr && hr.centroid, 'Hipocampo direito — sagital')
  }
  if (pedidos.has('occipital')) {
    const occ = (pre) => stats.rows.filter(r => new RegExp(`^ctx-${pre}-(lateraloccipital|lingual|cuneus|pericalcarine)$`).test(r.name))
    const ol = centroide(occ('lh')); const or = centroide(occ('rh'))
    push('axial', centroide([...occ('lh'), ...occ('rh')]), 'Lobo occipital — axial')
    push('sagital', ol, 'Occipital esquerdo — sagital')
    push('sagital', or, 'Occipital direito — sagital')
  }
  if (pedidos.has('cerebro')) {
    const c = centroide(stats.rows.filter(r => /Cerebral-(White-Matter|Cortex)$|^ctx-/.test(r.name)))
    push('axial', c, 'Encéfalo — axial')
    push('coronal', c, 'Encéfalo — coronal')
    push('sagital', c, 'Encéfalo — sagital')
  }
  if (pedidos.has('estrutura')) {
    for (const e of [...estruturas].slice(0, 2)) {
      const r = byName(e) || byPt(e)
      if (!r || !r.centroid) continue
      push('coronal', r.centroid, `${r.ptName} — coronal`)
      push('axial', r.centroid, `${r.ptName} — axial`)
      push('sagital', r.centroid, `${r.ptName} — sagital`)
    }
  }
  // no máximo 9 cortes (3 linhas no PDF), sem repetir o mesmo plano/ponto
  const vistos = new Set()
  return alvos.filter(a => {
    const k = a.plano + a.mm.map(v => Math.round(v)).join(',')
    if (vistos.has(k)) return false
    vistos.add(k)
    return true
  }).slice(0, 9)
}

/**
 * Alvos (em mm, RAS) dos três cortes da figura de segmentação do relatório:
 *   axial    no nível dos núcleos da base (centroide de caudado, putâmen e pálido dos dois lados);
 *   coronal  no nível dos hipocampos e dos cornos temporais (centroide dos quatro);
 *   sagital  mediano: x = ponto médio entre os centroides esquerdo e direito de estruturas pares
 *            (tálamo, caudado, putâmen, substância branca cerebral); y e z do terceiro ventrículo
 *            ou, na falta dele, dos tálamos.
 * O plano de corte segue os eixos do volume conformado: inclinação da cabeça não é corrigida.
 */
export function alvosDaFigura (stats) {
  if (!stats || !stats.rows) return []
  const byName = (n) => stats.rows.find(r => r.name === n || r.name === n + '*')
  const lr = (base) => [byName('Left-' + base), byName('Right-' + base)]
  const alvos = []
  // sem as estruturas do nível pedido (outras redes de segmentação), o corte passa pelo centroide
  // de tudo o que foi rotulado, e a legenda diz isso
  const tudo = centroide(stats.rows.filter(r => r.index !== 0 && !/^(Unknown|background)$/i.test(r.name || '')))
  const nb = centroide(['Caudate', 'Putamen', 'Pallidum'].flatMap(lr))
  if (nb) alvos.push({ plano: 'axial', mm: nb, legenda: 'Axial, núcleos da base' })
  else if (tudo) alvos.push({ plano: 'axial', mm: tudo, legenda: 'Axial, centro do volume segmentado' })
  const hp = centroide(['Hippocampus', 'Inf-Lat-Vent'].flatMap(lr))
  if (hp) alvos.push({ plano: 'coronal', mm: hp, legenda: 'Coronal, hipocampos e cornos temporais' })
  else if (tudo) alvos.push({ plano: 'coronal', mm: tudo, legenda: 'Coronal, centro do volume segmentado' })
  const xs = ['Thalamus', 'Caudate', 'Putamen', 'Cerebral-White-Matter'].map(lr)
    .filter(([l, r]) => l && r && l.centroid && r.centroid && l.volMm3 > 0 && r.volMm3 > 0).map(([l, r]) => (l.centroid[0] + r.centroid[0]) / 2)
  const ref = centroide([byName('3rd-Ventricle')]) || centroide(lr('Thalamus'))
  if (xs.length && ref) alvos.push({ plano: 'sagital', mm: [xs.reduce((a, b) => a + b, 0) / xs.length, ref[1], ref[2]], legenda: 'Sagital mediano, fissura inter-hemisférica' })
  else if (tudo) alvos.push({ plano: 'sagital', mm: tudo, legenda: 'Sagital, centro do volume segmentado' })
  return alvos
}
