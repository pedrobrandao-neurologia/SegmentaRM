// SHA-256 síncrono em JavaScript puro (FIPS 180-4). Serve para dar hash, no próprio
// dispositivo, a arquivos pequenos gerados pelo app (calibração do sítio, sidecars de
// proveniência) sem depender do crypto.subtle, que é assíncrono e exige contexto seguro.
// As constantes saem da definição (partes fracionárias de raízes de primos); o teste
// tests/unit/proveniencia.test.mjs compara o resultado com o SHA-256 do Node.

const primos = (n) => { const p = []; for (let x = 2; p.length < n; x++) if (p.every(q => x % q)) p.push(x); return p }
const frac32 = (x) => Math.floor((x - Math.floor(x)) * 4294967296) >>> 0
const K = Uint32Array.from(primos(64), p => frac32(Math.cbrt(p)))
const H0 = Uint32Array.from(primos(8), p => frac32(Math.sqrt(p)))
const rotr = (x, n) => (x >>> n) | (x << (32 - n))

/** SHA-256 de um Uint8Array (ou de uma string, em UTF-8), em hexadecimal minúsculo. */
export function sha256Hex (dados) {
  const bytes = typeof dados === 'string' ? new TextEncoder().encode(dados) : dados
  const n = bytes.length
  const total = ((n + 9 + 63) >> 6) << 6
  const buf = new Uint8Array(total)
  buf.set(bytes)
  buf[n] = 0x80
  const dv = new DataView(buf.buffer)
  dv.setUint32(total - 8, Math.floor(n / 536870912), false)
  dv.setUint32(total - 4, (n << 3) >>> 0, false)
  const h = Uint32Array.from(H0)
  const w = new Uint32Array(64)
  for (let o = 0; o < total; o += 64) {
    for (let i = 0; i < 16; i++) w[i] = dv.getUint32(o + 4 * i, false)
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3)
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10)
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0
    }
    let [a, b, c, d, e, f, g, hh] = h
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)
      const ch = (e & f) ^ (~e & g)
      const t1 = (hh + S1 + ch + K[i] + w[i]) >>> 0
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)
      const maj = (a & b) ^ (a & c) ^ (b & c)
      const t2 = (S0 + maj) >>> 0
      hh = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0
    }
    h[0] += a; h[1] += b; h[2] += c; h[3] += d; h[4] += e; h[5] += f; h[6] += g; h[7] += hh
  }
  return Array.from(h, x => x.toString(16).padStart(8, '0')).join('')
}

/** JSON canônico (chaves em ordem alfabética, sem espaços): o mesmo objeto dá sempre o mesmo texto. */
export function jsonCanonico (v) {
  if (v === null || typeof v !== 'object') return JSON.stringify(v === undefined ? null : v)
  if (Array.isArray(v)) return '[' + v.map(jsonCanonico).join(',') + ']'
  return '{' + Object.keys(v).filter(k => v[k] !== undefined).sort().map(k => JSON.stringify(k) + ':' + jsonCanonico(v[k])).join(',') + '}'
}

/** SHA-256 do JSON canônico de um objeto. */
export const sha256DoObjeto = (obj) => sha256Hex(jsonCanonico(obj))
