/* tautanku · pembuat ZIP berkata sandi (AES-256 WinZip AE-2 & ZipCrypto standar)
   Semua diproses di browser. Tanpa pustaka luar. */

/* ---------- CRC32 ---------- */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
export function crc32(d) { let c = 0xFFFFFFFF; for (let i = 0; i < d.length; i++) c = CRC[(c ^ d[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }

/* ---------- AES-256 (enkripsi blok saja, T-table) ---------- */
const SB = new Uint8Array(256), T0 = new Uint32Array(256), T1 = new Uint32Array(256), T2 = new Uint32Array(256), T3 = new Uint32Array(256);
(() => {
  const rotl8 = (x, s) => ((x << s) | (x >>> (8 - s))) & 255;
  let p = 1, q = 1;
  do {
    p = p ^ ((p << 1) & 255) ^ (p & 0x80 ? 0x1B : 0);
    q ^= q << 1; q ^= q << 2; q ^= q << 4; q &= 255; if (q & 0x80) q ^= 0x09;
    SB[p] = (q ^ rotl8(q, 1) ^ rotl8(q, 2) ^ rotl8(q, 3) ^ rotl8(q, 4) ^ 0x63) & 255;
  } while (p !== 1);
  SB[0] = 0x63;
  for (let i = 0; i < 256; i++) {
    const s = SB[i], s2 = ((s << 1) ^ (s & 0x80 ? 0x1B : 0)) & 255, s3 = s2 ^ s;
    const w = ((s2 << 24) | (s << 16) | (s << 8) | s3) >>> 0;
    T0[i] = w; T1[i] = ((w >>> 8) | (w << 24)) >>> 0; T2[i] = ((w >>> 16) | (w << 16)) >>> 0; T3[i] = ((w >>> 24) | (w << 8)) >>> 0;
  }
})();
function expandKey(key) { // 32 byte → 60 word
  const w = new Uint32Array(60), rcon = [1, 2, 4, 8, 16, 32, 64];
  for (let i = 0; i < 8; i++) w[i] = (key[4 * i] << 24 | key[4 * i + 1] << 16 | key[4 * i + 2] << 8 | key[4 * i + 3]) >>> 0;
  for (let i = 8; i < 60; i++) {
    let t = w[i - 1];
    if (i % 8 === 0) { t = ((t << 8) | (t >>> 24)) >>> 0; t = (SB[t >>> 24] << 24 | SB[(t >>> 16) & 255] << 16 | SB[(t >>> 8) & 255] << 8 | SB[t & 255]) ^ (rcon[i / 8 - 1] << 24); }
    else if (i % 8 === 4) t = SB[t >>> 24] << 24 | SB[(t >>> 16) & 255] << 16 | SB[(t >>> 8) & 255] << 8 | SB[t & 255];
    w[i] = (w[i - 8] ^ t) >>> 0;
  }
  return w;
}
function encBlock(rk, inp, out) {
  let s0 = (inp[0] << 24 | inp[1] << 16 | inp[2] << 8 | inp[3]) ^ rk[0], s1 = (inp[4] << 24 | inp[5] << 16 | inp[6] << 8 | inp[7]) ^ rk[1],
    s2 = (inp[8] << 24 | inp[9] << 16 | inp[10] << 8 | inp[11]) ^ rk[2], s3 = (inp[12] << 24 | inp[13] << 16 | inp[14] << 8 | inp[15]) ^ rk[3], k = 4;
  for (let r = 1; r < 14; r++, k += 4) {
    const t0 = T0[s0 >>> 24] ^ T1[(s1 >>> 16) & 255] ^ T2[(s2 >>> 8) & 255] ^ T3[s3 & 255] ^ rk[k];
    const t1 = T0[s1 >>> 24] ^ T1[(s2 >>> 16) & 255] ^ T2[(s3 >>> 8) & 255] ^ T3[s0 & 255] ^ rk[k + 1];
    const t2 = T0[s2 >>> 24] ^ T1[(s3 >>> 16) & 255] ^ T2[(s0 >>> 8) & 255] ^ T3[s1 & 255] ^ rk[k + 2];
    const t3 = T0[s3 >>> 24] ^ T1[(s0 >>> 16) & 255] ^ T2[(s1 >>> 8) & 255] ^ T3[s2 & 255] ^ rk[k + 3];
    s0 = t0; s1 = t1; s2 = t2; s3 = t3;
  }
  const f = (a, b, c, d, kk) => ((SB[a >>> 24] << 24 | SB[(b >>> 16) & 255] << 16 | SB[(c >>> 8) & 255] << 8 | SB[d & 255]) ^ rk[kk]) >>> 0;
  const o0 = f(s0, s1, s2, s3, k), o1 = f(s1, s2, s3, s0, k + 1), o2 = f(s2, s3, s0, s1, k + 2), o3 = f(s3, s0, s1, s2, k + 3);
  [o0, o1, o2, o3].forEach((v, i) => { out[4 * i] = v >>> 24; out[4 * i + 1] = (v >>> 16) & 255; out[4 * i + 2] = (v >>> 8) & 255; out[4 * i + 3] = v & 255; });
}
export const _aesTest = (key, block) => { const o = new Uint8Array(16); encBlock(expandKey(key), block, o); return o; };

/* AES-CTR gaya WinZip: penghitung little-endian, mulai dari 1 */
function aesCtrWinzip(key, data) {
  const rk = expandKey(key), ctr = new Uint8Array(16), ks = new Uint8Array(16);
  for (let i = 0; i < data.length; i += 16) {
    for (let j = 0; j < 16; j++) { ctr[j] = (ctr[j] + 1) & 255; if (ctr[j] !== 0) break; } // +1 little-endian
    encBlock(rk, ctr, ks);
    const n = Math.min(16, data.length - i); for (let j = 0; j < n; j++) data[i + j] ^= ks[j];
  }
  return data;
}

/* ---------- ZipCrypto (standar lama) ---------- */
function zipCryptoEncrypt(pw, header12, data) {
  let k0 = 305419896, k1 = 591751049, k2 = 878082192;
  const upd = b => { k0 = (CRC[(k0 ^ b) & 255] ^ (k0 >>> 8)) >>> 0; k1 = (k1 + (k0 & 255)) >>> 0; k1 = (Math.imul(k1, 134775813) + 1) >>> 0; k2 = (CRC[(k2 ^ (k1 >>> 24)) & 255] ^ (k2 >>> 8)) >>> 0; };
  const db = () => { const t = (k2 | 2) & 0xFFFF; return (Math.imul(t, t ^ 1) >>> 8) & 255; };
  for (const b of pw) upd(b);
  const out = new Uint8Array(12 + data.length);
  for (let i = 0; i < 12; i++) { const c = header12[i]; out[i] = c ^ db(); upd(c); }
  for (let i = 0; i < data.length; i++) { const c = data[i]; out[12 + i] = c ^ db(); upd(c); }
  return out;
}

/* ---------- deflate mentah ---------- */
async function deflateRaw(d) {
  if (!window.CompressionStream) return null;
  try { return new Uint8Array(await new Response(new Blob([d]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); } catch (e) { return null; }
}
const NOSQUEEZE = /\.(jpe?g|png|gif|webp|avif|heic|mp4|mov|mkv|webm|mp3|aac|m4a|ogg|zip|rar|7z|gz|pdf|docx|xlsx|pptx|apk)$/i;

function dos(dt) { const d = new Date(dt || Date.now()); const y = Math.max(1980, d.getFullYear()); return { time: (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), date: ((y - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate() }; }

/**
 * files: [{ name, data: Uint8Array, date }]
 * opt: { password: string, method: 'aes' | 'zipcrypto', onProgress(p) }
 */
export async function buildZip(files, opt) {
  opt = opt || {};
  const enc = new TextEncoder(), pw = opt.password ? enc.encode(opt.password) : null, aes = pw && opt.method !== 'zipcrypto';
  const parts = [], central = []; let off = 0, total = files.reduce((s, f) => s + f.data.length, 0) || 1, done = 0;
  for (const f of files) {
    const name = enc.encode(f.name), raw = f.data, crc = crc32(raw), t = dos(f.date);
    let method = 0, body = raw;
    if (!NOSQUEEZE.test(f.name) && raw.length > 64) { const z = await deflateRaw(raw); if (z && z.length < raw.length) { method = 8; body = z; } }
    let extra = new Uint8Array(0), flags = 0x0800, ver = 20, storedMethod = method, crcField = crc;
    if (pw && aes) {
      const salt = crypto.getRandomValues(new Uint8Array(16));
      const base = await crypto.subtle.importKey('raw', pw, 'PBKDF2', false, ['deriveBits']);
      const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', salt, iterations: 1000, hash: 'SHA-1' }, base, 66 * 8));
      const ekey = bits.slice(0, 32), hkey = bits.slice(32, 64), verif = bits.slice(64, 66);
      const ct = aesCtrWinzip(ekey, new Uint8Array(body));
      const hk = await crypto.subtle.importKey('raw', hkey, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
      const mac = new Uint8Array(await crypto.subtle.sign('HMAC', hk, ct)).slice(0, 10);
      body = new Uint8Array(16 + 2 + ct.length + 10); body.set(salt, 0); body.set(verif, 16); body.set(ct, 18); body.set(mac, 18 + ct.length);
      extra = new Uint8Array([0x01, 0x99, 7, 0, 2, 0, 0x41, 0x45, 3, method & 255, method >> 8]);
      storedMethod = 99; flags |= 1; ver = 51; crcField = 0; // AE-2: CRC tidak disimpan, keaslian dicek lewat HMAC
    } else if (pw) {
      const h = crypto.getRandomValues(new Uint8Array(12)); h[11] = crc >>> 24;
      body = zipCryptoEncrypt(pw, h, body); flags |= 1;
    }
    const lh = new Uint8Array(30 + name.length + extra.length), v = new DataView(lh.buffer);
    v.setUint32(0, 0x04034b50, true); v.setUint16(4, ver, true); v.setUint16(6, flags, true); v.setUint16(8, storedMethod, true);
    v.setUint16(10, t.time, true); v.setUint16(12, t.date, true); v.setUint32(14, crcField, true); v.setUint32(18, body.length, true); v.setUint32(22, raw.length, true);
    v.setUint16(26, name.length, true); v.setUint16(28, extra.length, true); lh.set(name, 30); lh.set(extra, 30 + name.length);
    const ch = new Uint8Array(46 + name.length + extra.length), c = new DataView(ch.buffer);
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 0x0300 | ver, true); c.setUint16(6, ver, true); c.setUint16(8, flags, true); c.setUint16(10, storedMethod, true);
    c.setUint16(12, t.time, true); c.setUint16(14, t.date, true); c.setUint32(16, crcField, true); c.setUint32(20, body.length, true); c.setUint32(24, raw.length, true);
    c.setUint16(28, name.length, true); c.setUint16(30, extra.length, true); c.setUint32(38, 0o100644 << 16, true); c.setUint32(42, off, true); ch.set(name, 46); ch.set(extra, 46 + name.length);
    parts.push(lh, body); central.push(ch); off += lh.length + body.length;
    done += raw.length; opt.onProgress && opt.onProgress(done / total);
  }
  const cdSize = central.reduce((s, x) => s + x.length, 0), eo = new Uint8Array(22), e = new DataView(eo.buffer);
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cdSize, true); e.setUint32(16, off, true);
  return new Blob([...parts, ...central, eo], { type: 'application/zip' });
}
