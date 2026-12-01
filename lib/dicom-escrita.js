// dicom-escrita.js — escritor DICOM mínimo (Explicit VR Little Endian, PS3.5 e PS3.10) para as
// exportações DICOM SEG e DICOM SR, e um leitor do mesmo subconjunto para conferir o que foi
// escrito. Funções puras: nada é lido do disco nem enviado a lugar algum.
//
// Um conjunto de dados é uma lista de elementos [tag, VR, valor]:
//   tag    'GGGGEEEE' (hexadecimal, 8 dígitos)
//   valor  texto ou lista de textos (unidos por "\") nas VR de texto; número ou lista de números em
//          US, SS, UL, SL, FL e FD; tag ou lista de tags 'GGGGEEEE' em AT; Uint8Array em OB, OW e UN
//          (e nas VR de texto, quando o texto já vem codificado);
//          em SQ, uma lista de itens, e cada item é uma lista de elementos.
//   Valor vazio ('' | null | undefined | []) vira elemento de comprimento zero (atributo do tipo 2).
// Os elementos são gravados em ordem crescente de tag; as sequências e os itens levam comprimento
// explícito. Textos saem em UTF-8 (SpecificCharacterSet = ISO_IR 192, a cargo de quem monta).

/** Explicit VR Little Endian */
export const TS_EXPLICITO_LE = '1.2.840.10008.1.2.1'
/** UID de classe de implementação do SegmentaRM (raiz 2.25 = UUID, ISO/IEC 9834-8); fixo */
export const UID_IMPLEMENTACAO = '2.25.289477793066674346280810300956154642909'

// VR com 2 bytes reservados e comprimento de 32 bits (PS3.5, 7.1.2)
const LONGAS = new Set(['OB', 'OD', 'OF', 'OL', 'OV', 'OW', 'SQ', 'SV', 'UC', 'UN', 'UR', 'UT', 'UV'])
const BINARIAS = { US: 2, SS: 2, UL: 4, SL: 4, FL: 4, FD: 8 }
const TEXTO = new Set(['AE', 'AS', 'CS', 'DA', 'DS', 'DT', 'IS', 'LO', 'LT', 'PN', 'SH', 'ST', 'TM', 'UC', 'UI', 'UR', 'UT'])
const enc = new TextEncoder()
const dec = new TextDecoder('utf-8')

const vazio = (v) => v == null || v === '' || (Array.isArray(v) && v.length === 0)
const par = (b, enchimento) => {
  if (b.length % 2 === 0) return b
  const o = new Uint8Array(b.length + 1); o.set(b); o[b.length] = enchimento
  return o
}
const tagOk = (t) => typeof t === 'string' && /^[0-9A-Fa-f]{8}$/.test(t)

function bytesDoValor (tag, vr, v) {
  if (vazio(v)) return new Uint8Array(0)
  if (BINARIAS[vr]) {
    const a = Array.isArray(v) ? v : [v]; const tam = BINARIAS[vr]
    const b = new Uint8Array(a.length * tam); const dv = new DataView(b.buffer)
    a.forEach((x, i) => {
      if (!Number.isFinite(x)) throw new Error(`DICOM ${tag}: valor não numérico em ${vr}`)
      const p = i * tam
      if (vr === 'US') dv.setUint16(p, x, true)
      else if (vr === 'SS') dv.setInt16(p, x, true)
      else if (vr === 'UL') dv.setUint32(p, x, true)
      else if (vr === 'SL') dv.setInt32(p, x, true)
      else if (vr === 'FL') dv.setFloat32(p, x, true)
      else dv.setFloat64(p, x, true)
    })
    return b
  }
  if (vr === 'AT') {
    const a = Array.isArray(v) ? v : [v]
    const b = new Uint8Array(a.length * 4); const dv = new DataView(b.buffer)
    a.forEach((t, i) => {
      if (!tagOk(t)) throw new Error(`DICOM ${tag}: tag inválida em AT`)
      dv.setUint16(i * 4, parseInt(t.slice(0, 4), 16), true); dv.setUint16(i * 4 + 2, parseInt(t.slice(4), 16), true)
    })
    return b
  }
  if (vr === 'OB' || vr === 'OW' || vr === 'UN') {
    if (!(v instanceof Uint8Array)) throw new Error(`DICOM ${tag}: ${vr} pede Uint8Array`)
    return par(v, 0)
  }
  if (!TEXTO.has(vr)) throw new Error(`DICOM ${tag}: VR ${vr} não suportada pelo escritor`)
  if (v instanceof Uint8Array) return par(v, vr === 'UI' ? 0 : 0x20) // texto já codificado (outro conjunto de caracteres)
  const s = Array.isArray(v) ? v.map(String).join('\\') : String(v)
  return par(enc.encode(s), vr === 'UI' ? 0 : 0x20)
}

function cabecalho (tag, vr, comprimento) {
  const longa = LONGAS.has(vr)
  const b = new Uint8Array(longa ? 12 : 8); const dv = new DataView(b.buffer)
  dv.setUint16(0, parseInt(tag.slice(0, 4), 16), true); dv.setUint16(2, parseInt(tag.slice(4), 16), true)
  b[4] = vr.charCodeAt(0); b[5] = vr.charCodeAt(1)
  if (longa) dv.setUint32(8, comprimento, true)
  else {
    if (comprimento > 0xffff) throw new Error(`DICOM ${tag}: valor longo demais para ${vr} (${comprimento} bytes)`)
    dv.setUint16(6, comprimento, true)
  }
  return b
}

const juntar = (partes) => {
  let n = 0
  for (const p of partes) n += p.length
  const o = new Uint8Array(n); let pos = 0
  for (const p of partes) { o.set(p, pos); pos += p.length }
  return o
}

/** Codifica um conjunto de dados (lista de [tag, VR, valor]) em Explicit VR Little Endian. */
export function codificarDataset (elementos) {
  const ordenados = [...elementos].map(([t, vr, v]) => {
    if (!tagOk(t)) throw new Error(`DICOM: tag inválida "${t}"`)
    return [t.toUpperCase(), vr, v]
  }).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))
  const partes = []
  let anterior = null
  for (const [tag, vr, v] of ordenados) {
    if (tag === anterior) throw new Error(`DICOM: tag repetida ${tag}`)
    anterior = tag
    let corpo
    if (vr === 'SQ') {
      const itens = (v || []).map((item) => {
        const d = codificarDataset(item)
        const h = new Uint8Array(8); const dv = new DataView(h.buffer)
        dv.setUint16(0, 0xfffe, true); dv.setUint16(2, 0xe000, true); dv.setUint32(4, d.length, true)
        return juntar([h, d])
      })
      corpo = juntar(itens)
    } else corpo = bytesDoValor(tag, vr, v)
    partes.push(cabecalho(tag, vr, corpo.length), corpo)
  }
  return juntar(partes)
}

/**
 * Arquivo DICOM (PS3.10): preâmbulo, "DICM", grupo 0002 e o conjunto de dados.
 * @param {{ classe: string, instancia: string, elementos: Array, nomeImplementacao?: string }} o
 * @returns {Uint8Array}
 */
export function arquivoDicom ({ classe, instancia, elementos, nomeImplementacao = 'SEGMENTARM' }) {
  const meta = codificarDataset([
    ['00020001', 'OB', new Uint8Array([0, 1])],
    ['00020002', 'UI', classe],
    ['00020003', 'UI', instancia],
    ['00020010', 'UI', TS_EXPLICITO_LE],
    ['00020012', 'UI', UID_IMPLEMENTACAO],
    ['00020013', 'SH', nomeImplementacao.slice(0, 16)]
  ])
  const grupo = codificarDataset([['00020000', 'UL', meta.length]])
  const cab = new Uint8Array(132)
  cab.set(enc.encode('DICM'), 128)
  return juntar([cab, grupo, meta, codificarDataset(elementos)])
}

/** UID novo na raiz 2.25 (UUID versão 4 em decimal; no máximo 44 caracteres). */
export function novoUid (aleatorio = (n) => globalThis.crypto.getRandomValues(new Uint8Array(n))) {
  const b = aleatorio(16)
  b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80
  let x = 0n
  for (const y of b) x = (x << 8n) | BigInt(y)
  return '2.25.' + x.toString(10)
}

/** Número em DS (texto decimal de até 16 caracteres). */
export function ds (x) {
  const v = +x
  if (!Number.isFinite(v)) throw new Error('DICOM: DS pede número finito')
  let s = String(v)
  if (s.length <= 16) return s
  for (let p = 15; p >= 1; p--) {
    s = String(+v.toPrecision(p))
    if (s.length <= 16) return s
    s = v.toExponential(Math.max(0, p - 1))
    if (s.length <= 16) return s
  }
  throw new Error('DICOM: número não cabe em DS')
}

/**
 * Texto cortado para caber em `maximo` bytes de UTF-8 (padrão: 64, o limite de LO), sem partir um
 * caractere. O padrão conta caracteres, mas há leitores e validadores que contam bytes.
 */
export function cabeEm (s, maximo = 64) {
  let out = ''; let n = 0
  for (const ch of String(s == null ? '' : s)) {
    const b = enc.encode(ch).length
    if (n + b > maximo) break
    out += ch; n += b
  }
  return out.trimEnd()
}

const d2 = (n) => String(n).padStart(2, '0')
/** Data (DA), hora (TM) e deslocamento do fuso (+HHMM) de um Date, na hora local do dispositivo. */
export function dataHoraDicom (d = new Date()) {
  const desloc = -d.getTimezoneOffset()
  const a = Math.abs(desloc)
  return {
    data: `${d.getFullYear()}${d2(d.getMonth() + 1)}${d2(d.getDate())}`,
    hora: `${d2(d.getHours())}${d2(d.getMinutes())}${d2(d.getSeconds())}`,
    fuso: `${desloc < 0 ? '-' : '+'}${d2(Math.floor(a / 60))}${d2(a % 60)}`
  }
}

/** Item de uma sequência de código (CodeValue, CodingSchemeDesignator, CodeMeaning). */
export const codigo = ([valor, esquema, significado]) => [
  ['00080100', 'SH', valor],
  ['00080102', 'SH', esquema],
  ['00080104', 'LO', significado]
]

// ---------- leitor (só do que este escritor grava: Explicit VR LE) ----------

function lerElementos (b, pos, fim) {
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength)
  const out = []
  while (pos + 8 <= fim) {
    const g = dv.getUint16(pos, true); const e = dv.getUint16(pos + 2, true)
    const tag = (g.toString(16).padStart(4, '0') + e.toString(16).padStart(4, '0')).toUpperCase()
    const vr = String.fromCharCode(b[pos + 4], b[pos + 5])
    let len; let dados
    if (LONGAS.has(vr)) { len = dv.getUint32(pos + 8, true); dados = pos + 12 } else { len = dv.getUint16(pos + 6, true); dados = pos + 8 }
    if (len === 0xffffffff) throw new Error(`DICOM ${tag}: comprimento indefinido não é lido aqui`)
    if (dados + len > fim) throw new Error(`DICOM ${tag}: elemento passa do fim do conjunto`)
    let valor
    if (vr === 'SQ') {
      valor = []
      let p = dados
      while (p < dados + len) {
        if (dv.getUint16(p, true) !== 0xfffe || dv.getUint16(p + 2, true) !== 0xe000) throw new Error(`DICOM ${tag}: item malformado`)
        const n = dv.getUint32(p + 4, true)
        valor.push(lerElementos(b, p + 8, p + 8 + n))
        p += 8 + n
      }
    } else if (BINARIAS[vr]) {
      const tam = BINARIAS[vr]; valor = []
      for (let p = dados; p < dados + len; p += tam) {
        valor.push(vr === 'US' ? dv.getUint16(p, true) : vr === 'SS' ? dv.getInt16(p, true) : vr === 'UL' ? dv.getUint32(p, true)
          : vr === 'SL' ? dv.getInt32(p, true) : vr === 'FL' ? dv.getFloat32(p, true) : dv.getFloat64(p, true))
      }
    } else if (vr === 'AT') {
      valor = []
      for (let p = dados; p < dados + len; p += 4) valor.push((dv.getUint16(p, true).toString(16).padStart(4, '0') + dv.getUint16(p + 2, true).toString(16).padStart(4, '0')).toUpperCase())
    } else if (vr === 'OB' || vr === 'OW' || vr === 'UN') valor = b.subarray(dados, dados + len)
    else valor = dec.decode(b.subarray(dados, dados + len)).replace(/[\0 ]+$/, '')
    out.push([tag, vr, valor])
    pos = dados + len
  }
  return out
}

/** Lê um conjunto de dados gravado por codificarDataset → lista de [tag, VR, valor]. */
export const decodificarDataset = (bytes) => lerElementos(bytes, 0, bytes.length)

/** Lê um arquivo gravado por arquivoDicom → { meta, dados } (listas de elementos). */
export function lerArquivoDicom (bytes) {
  if (bytes.length < 144 || dec.decode(bytes.subarray(128, 132)) !== 'DICM') throw new Error('não é um arquivo DICOM com preâmbulo')
  const grupo = lerElementos(bytes, 132, 144)
  if (!grupo.length || grupo[0][0] !== '00020000') throw new Error('grupo 0002 sem comprimento')
  const fimMeta = 144 + grupo[0][2][0]
  return { meta: lerElementos(bytes, 144, fimMeta), dados: lerElementos(bytes, fimMeta, bytes.length) }
}

/** Valor de um elemento pelo tag (undefined se não existe). */
export const valorDe = (elementos, tag) => { const e = elementos.find(x => x[0] === tag.toUpperCase()); return e ? e[2] : undefined }

// limites de comprimento por VR (PS3.5, tabela 6.2-1), em caracteres por valor
const LIMITE = { AE: 16, AS: 4, CS: 16, DA: 8, DS: 16, IS: 12, LO: 64, SH: 16, TM: 14, UI: 64 }

/**
 * Confere um conjunto de dados contra as regras de formato das VR usadas aqui. Devolve a lista
 * de problemas (vazia = sem problema). Usado nos testes e antes de entregar o arquivo.
 */
export function conferirDataset (elementos, caminho = '') {
  const prob = []
  for (const [tag, vr, v] of elementos) {
    const onde = caminho + tag
    if (vr === 'SQ') { (v || []).forEach((item, i) => prob.push(...conferirDataset(item, `${onde}[${i}].`))); continue }
    if (vazio(v) || !TEXTO.has(vr)) continue
    const valores = vr === 'UT' || vr === 'ST' || vr === 'LT' ? [String(v)] : (Array.isArray(v) ? v.map(String) : String(v).split('\\'))
    for (const s of valores) {
      // LO e SH: conferidos em bytes de UTF-8, o critério mais estrito (o dciodvfy conta bytes)
      const tam = vr === 'LO' || vr === 'SH' ? enc.encode(s).length : [...s].length
      if (LIMITE[vr] && tam > LIMITE[vr]) prob.push(`${onde} (${vr}): "${s.slice(0, 24)}…" passa de ${LIMITE[vr]} ${vr === 'LO' || vr === 'SH' ? 'bytes' : 'caracteres'}`)
      if (vr === 'UI' && !/^[0-9]+(\.[0-9]+)*$/.test(s)) prob.push(`${onde} (UI): "${s}" não é um UID`)
      if (vr === 'UI' && /(^|\.)0[0-9]/.test(s)) prob.push(`${onde} (UI): componente com zero à esquerda em "${s}"`)
      if (vr === 'CS' && !/^[A-Z0-9_ ]*$/.test(s)) prob.push(`${onde} (CS): "${s}" tem caractere fora de A-Z, 0-9, _ e espaço`)
      if (vr === 'DS' && !/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s.trim())) prob.push(`${onde} (DS): "${s}" não é número decimal`)
      if (vr === 'IS' && !/^[+-]?\d+$/.test(s.trim())) prob.push(`${onde} (IS): "${s}" não é inteiro`)
      if (vr === 'DA' && !/^\d{8}$/.test(s)) prob.push(`${onde} (DA): "${s}" não é AAAAMMDD`)
      if (vr === 'TM' && !/^\d{2}(\d{2}(\d{2}(\.\d{1,6})?)?)?$/.test(s)) prob.push(`${onde} (TM): "${s}" não é HHMMSS`)
    }
  }
  return prob
}
