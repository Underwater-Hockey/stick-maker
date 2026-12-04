// File export: binary STL, stored zip, and the README that travels with a design. Pure: no DOM or three.js.
import { P } from "./params.js";
import { evaluate, statusLabel } from "./rules.js";

export const designName = (s) => `uwh-stick-${s.hand}-${Math.round(s.length)}mm`;
export const designJSON = (s) => JSON.stringify(s, null, 2);

export function readme(s, m) {
  const lines = ["Octopush Stick Lab export", "", "Units: millimetres. Stick lies flat, heel at x=0, tip along +x, z up.", "Print flat on the bed with supports under the hook and scoop if needed.", "", "Parameters:"];
  for (const p of P) lines.push(`  ${p.label}: ${p.type === "select" ? p.options[s[p.k]] : s[p.k] + " " + p.unit}`);
  lines.push("", "Rules check:");
  for (const r of evaluate(s, m)) lines.push(`  [${statusLabel(r.st).toUpperCase()}] ${r.name}: ${r.val}`);
  return lines.join("\n");
}

// The zip a maker downloads: the STL, the design JSON and the README.
export function designZip(s, g, m) {
  const name = designName(s);
  return zip([{ name: name + ".stl", data: stlBinary(g) }, { name: name + ".json", data: designJSON(s) }, { name: "README.txt", data: readme(s, m) }]);
}

export function stlBinary(g) {
  const p = g.pos, I = g.idx, n = I.length / 3;
  let minZ = Infinity; for (let i = 2; i < p.length; i += 3) minZ = Math.min(minZ, p[i]);
  const buf = new ArrayBuffer(84 + n * 50), dv = new DataView(buf);
  const head = "Octopush Stick Lab STL, units mm";
  for (let i = 0; i < 80; i++) dv.setUint8(i, i < head.length ? head.charCodeAt(i) : 32);
  dv.setUint32(80, n, true);
  let o = 84;
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
    const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2];
    const vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    for (const v of [nx, ny, nz]) { dv.setFloat32(o, v, true); o += 4; }
    for (const q of [a, b, c]) { dv.setFloat32(o, p[q], true); dv.setFloat32(o + 4, p[q + 1], true); dv.setFloat32(o + 8, p[q + 2] - minZ, true); o += 12; }
    dv.setUint16(o, 0, true); o += 2;
  }
  return new Uint8Array(buf);
}
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
export function crc32(u8) { let c = 0xffffffff; for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
export function zip(files) {
  const enc = new TextEncoder(); const chunks = []; const central = []; let off = 0;
  const now = new Date();
  const dt = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)) & 0xffff;
  const dd = (((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) & 0xffff;
  for (const f of files) {
    const name = enc.encode(f.name), data = typeof f.data === "string" ? enc.encode(f.data) : f.data, crc = crc32(data);
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0, true); h.setUint16(8, 0, true);
    h.setUint16(10, dt, true); h.setUint16(12, dd, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true);
    h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
    chunks.push(new Uint8Array(h.buffer), name, data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0, true); c.setUint16(10, 0, true);
    c.setUint16(12, dt, true); c.setUint16(14, dd, true); c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true);
    c.setUint16(28, name.length, true); c.setUint16(30, 0, true); c.setUint16(32, 0, true); c.setUint16(34, 0, true); c.setUint16(36, 0, true); c.setUint32(38, 0, true); c.setUint32(42, off, true);
    central.push(new Uint8Array(c.buffer), name);
    off += 30 + name.length + data.length;
  }
  const cdSize = central.reduce((s, u) => s + u.length, 0);
  const e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cdSize, true); e.setUint32(16, off, true);
  const all = [...chunks, ...central, new Uint8Array(e.buffer)];
  const out = new Uint8Array(all.reduce((s, u) => s + u.length, 0)); let p = 0; for (const u of all) { out.set(u, p); p += u.length; }
  return out;
}
