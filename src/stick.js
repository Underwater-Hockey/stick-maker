// Pure stick model: parameters, geometry, measurements, rules, weight and export.
// No DOM or three.js here, so it runs in Node for tests (tests/stick.test.mjs).

/* ---------- Parameter definitions ---------- */
export const MATERIALS = {
  pla:   { label: "PLA (3D printed)", rho: 1.24, printed: true },
  petg:  { label: "PETG (3D printed)", rho: 1.27, printed: true },
  asa:   { label: "ASA (3D printed)", rho: 1.07, printed: true },
  tpu:   { label: "TPU 95A (3D printed)", rho: 1.21, printed: true },
  pa12:  { label: "Nylon PA12 (SLS, solid)", rho: 1.01, printed: false },
  pu:    { label: "Cast polyurethane (solid)", rho: 1.15, printed: false },
  hdpe:  { label: "HDPE, machined (solid)", rho: 0.95, printed: false },
  wood:  { label: "Hardwood (solid)", rho: 0.75, printed: false },
};
export const P = [
  // Overall
  { k: "length", g: "Overall", label: "Overall length", unit: "mm", min: 150, max: 400, step: 1, def: 265,
    desc: "Heel to tip. Short pushers run about 200 to 240 mm, long flickers 260 to 300 mm.", rule: "Max 350" },
  { k: "hand", g: "Overall", label: "Playing hand", type: "select", def: "right",
    options: { right: "Right hand", left: "Left hand" }, desc: "Mirrors the hook and thumb side." },
  { k: "color", g: "Overall", label: "Colour", type: "select", def: "black",
    options: { black: "Black", white: "White", custom: "Other (practice only)" }, desc: "Teams play with black or white sticks.", rule: "Black or white" },
  // Handle
  { k: "heel", g: "Handle", label: "Heel overhang", unit: "mm", min: 0, max: 40, step: 1, def: 12,
    desc: "How far the stick sticks out behind the heel of your hand.", rule: "Max 25" },
  { k: "grip", g: "Handle", label: "Grip length", unit: "mm", min: 60, max: 140, step: 1, def: 98,
    desc: "Length under the palm, from heel of hand to where the index finger rests." },
  { k: "handleW", g: "Handle", label: "Handle width", unit: "mm", min: 22, max: 50, step: 0.5, def: 34,
    desc: "Side to side across the palm." },
  { k: "handleT", g: "Handle", label: "Handle thickness", unit: "mm", min: 14, max: 40, step: 0.5, def: 24,
    desc: "Top to bottom at the grip, before palm swell." },
  { k: "swell", g: "Handle", label: "Palm swell", unit: "mm", min: 0, max: 8, step: 0.5, def: 3,
    desc: "Extra thickness in the middle of the grip so it fills the palm." },
  { k: "grooves", g: "Handle", label: "Finger grooves", unit: "", min: 0, max: 5, step: 1, def: 3,
    desc: "Number of finger channels on the underside. 0 gives a smooth grip." },
  { k: "grooveD", g: "Handle", label: "Groove depth", unit: "mm", min: 0, max: 4, step: 0.1, def: 1.5,
    desc: "How deep each finger channel is." },
  { k: "knob", g: "Handle", label: "Thumb stop knob", unit: "mm", min: 0, max: 12, step: 0.5, def: 4,
    desc: "Raised ridge at the front of the grip that stops the hand sliding forward. Knobs are allowed by the rules." },
  { k: "heelR", g: "Handle", label: "Heel corner radius", unit: "mm", min: 4, max: 25, step: 0.5, def: 14,
    desc: "Plan-view rounding of the back corners.", rule: "Min 10" },
  // Blade
  { k: "neck", g: "Blade", label: "Neck length", unit: "mm", min: 5, max: 70, step: 1, def: 26,
    desc: "Transition from handle shape to blade shape." },
  { k: "bladeW", g: "Blade", label: "Blade width", unit: "mm", min: 30, max: 110, step: 0.5, def: 58,
    desc: "Width where the blade starts. Wider blades push and block more puck." },
  { k: "tipW", g: "Blade", label: "Tip width", unit: "mm", min: 20, max: 110, step: 0.5, def: 50,
    desc: "Width near the tip. Narrower tips are quicker for dribbling." },
  { k: "bladeT", g: "Blade", label: "Blade thickness", unit: "mm", min: 6, max: 30, step: 0.5, def: 17,
    desc: "Thickness where the blade starts. Taller edges give more flick height." },
  { k: "tipT", g: "Blade", label: "Tip thickness", unit: "mm", min: 4, max: 30, step: 0.5, def: 12,
    desc: "Thickness at the tip." },
  { k: "tipR", g: "Blade", label: "Tip corner radius", unit: "mm", min: 4, max: 55, step: 0.5, def: 22,
    desc: "Plan-view rounding of the tip corners. Half the tip width gives a fully round nose.", rule: "Min 10" },
  // Hook
  { k: "hook", g: "Hook & profile", label: "Hook depth", unit: "mm", min: 0, max: 50, step: 0.5, def: 14,
    desc: "How far the tip curls sideways to cradle the puck. 20 mm holds about a quarter of the puck.", rule: "Max 50% of puck" },
  { k: "hookStart", g: "Hook & profile", label: "Hook starts at", unit: "%", min: 0, max: 90, step: 1, def: 40,
    desc: "Where along the blade the curl begins. Higher values give a tight curl near the tip." },
  { k: "hookSide", g: "Hook & profile", label: "Hook side", type: "select", def: "thumb",
    options: { thumb: "Thumb side", pinky: "Little-finger side" }, desc: "Which edge the curl cups toward." },
  { k: "rocker", g: "Hook & profile", label: "Tip lift", unit: "mm", min: 0, max: 20, step: 0.5, def: 4,
    desc: "Upward curve of the blade toward the tip, seen from the side. Helps get under the puck." },
  { k: "rockerStart", g: "Hook & profile", label: "Lift starts at", unit: "%", min: 0, max: 90, step: 1, def: 50,
    desc: "Where along the blade the lift begins." },
  // Edges
  { k: "edgeR", g: "Edges & surfaces", label: "Edge radius", unit: "mm", min: 0.5, max: 12, step: 0.5, def: 5,
    desc: "Rounding where top, bottom and sides meet. Rules require edges rounded so they cannot cause harm.", rule: "Safe edges" },
  { k: "bevel", g: "Edges & surfaces", label: "Playing edge bevel", unit: "°", min: 0, max: 15, step: 0.5, def: 6,
    desc: "Top surface slopes down to the side edges. Long flickers often use around 9°." },
  { k: "scoop", g: "Edges & surfaces", label: "Underside scoop", unit: "mm", min: 0, max: 8, step: 0.25, def: 2,
    desc: "Concave channel under the blade that helps the puck ride up when flicking." },
  // Material
  { k: "material", g: "Material & weight", label: "Material", type: "select", def: "pla",
    options: Object.fromEntries(Object.entries(MATERIALS).map(([k, v]) => [k, v.label])), desc: "Sets density for weight and buoyancy." },
  { k: "infill", g: "Material & weight", label: "Infill", unit: "%", min: 5, max: 100, step: 1, def: 85,
    desc: "3D printing only. Lower infill traps air and can make the stick float." },
  { k: "wall", g: "Material & weight", label: "Wall thickness", unit: "mm", min: 0.4, max: 4, step: 0.1, def: 1.6,
    desc: "3D printing only. Solid outer shell thickness." },
  { k: "ballast", g: "Material & weight", label: "Added ballast", unit: "g", min: 0, max: 150, step: 1, def: 0,
    desc: "Weight insert (for example steel shot) to make a light stick sink and swing faster." },
];
export const GROUPS = [...new Set(P.map(p => p.g))];
export const DEFAULTS = Object.fromEntries(P.map(p => [p.k, p.def]));

export const PRESETS = {
  "Short pusher": { length: 225, heel: 10, grip: 95, handleW: 34, handleT: 25, swell: 3, grooves: 3, grooveD: 1.5, knob: 5, heelR: 14, neck: 20, bladeW: 62, tipW: 58, bladeT: 17, tipT: 14, tipR: 28, hook: 0, hookStart: 40, rocker: 2, rockerStart: 50, edgeR: 6, bevel: 0, scoop: 0 },
  "Hybrid": { length: 255, heel: 12, grip: 98, handleW: 34, handleT: 24, swell: 3, grooves: 3, grooveD: 1.5, knob: 4, heelR: 14, neck: 26, bladeW: 58, tipW: 50, bladeT: 17, tipT: 12, tipR: 22, hook: 12, hookStart: 40, rocker: 4, rockerStart: 50, edgeR: 5, bevel: 5, scoop: 2 },
  "Long flicker": { length: 285, heel: 12, grip: 100, handleW: 33, handleT: 23, swell: 3, grooves: 3, grooveD: 1.5, knob: 4, heelR: 13, neck: 30, bladeW: 54, tipW: 44, bladeT: 20, tipT: 11, tipR: 20, hook: 16, hookStart: 45, rocker: 6, rockerStart: 45, edgeR: 4.5, bevel: 9, scoop: 3 },
  "Big hook": { length: 275, heel: 12, grip: 98, handleW: 34, handleT: 24, swell: 3, grooves: 3, grooveD: 1.5, knob: 4, heelR: 14, neck: 26, bladeW: 56, tipW: 48, bladeT: 18, tipT: 12, tipR: 20, hook: 22, hookStart: 30, rocker: 5, rockerStart: 50, edgeR: 5, bevel: 9, scoop: 2.5 },
  "Junior": { length: 200, heel: 8, grip: 82, handleW: 30, handleT: 21, swell: 2, grooves: 3, grooveD: 1.2, knob: 3, heelR: 12, neck: 18, bladeW: 52, tipW: 46, bladeT: 15, tipT: 11, tipR: 22, hook: 6, hookStart: 45, rocker: 3, rockerStart: 50, edgeR: 5, bevel: 4, scoop: 1 },
};


export function sanitize(o) {
  const out = { ...DEFAULTS };
  for (const p of P) {
    if (!(p.k in o)) continue;
    if (p.type === "select") { if (Object.prototype.hasOwnProperty.call(p.options, o[p.k])) out[p.k] = o[p.k]; }
    else { const v = Number(o[p.k]); if (Number.isFinite(v)) out[p.k] = Math.min(p.max, Math.max(p.min, v)); }
  }
  return out;
}

/* ---------- Geometry ---------- */
const K = 8; // points per cross-section corner
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

export function buildStick(s) {
  const L = s.length, H = s.heel, xg = H + s.grip;
  const xb = Math.min(L - 5, xg + s.neck);           // blade fully formed
  const bladeLen = Math.max(1, L - xg);
  const handSign = s.hand === "right" ? 1 : -1;       // +y is the thumb side for a right hand
  const side = handSign * (s.hookSide === "thumb" ? 1 : -1);
  const xs = xg + (s.hookStart / 100) * bladeLen;
  const xr = xg + (s.rockerStart / 100) * bladeLen;
  const N = 170;
  const ring = 4 * K;
  const pos = [];
  const xsList = [];
  for (let i = 0; i < N; i++) xsList.push(L * (0.5 - 0.5 * Math.cos(Math.PI * i / (N - 1))));

  for (const x of xsList) {
    const fb = smooth(xg, xb, x);                     // 0 handle -> 1 blade
    const bladeT01 = Math.min(1, Math.max(0, (x - xb) / Math.max(1, L - xb)));
    let hw = lerp(s.handleW, lerp(s.bladeW, s.tipW, bladeT01), fb) / 2;
    const ug = Math.min(1, Math.max(0, (x - H) / s.grip));
    const swell = (x >= H && x <= xg) ? s.swell * Math.sin(Math.PI * ug) : 0;
    let hb = lerp(s.handleT + swell, lerp(s.bladeT, s.tipT, bladeT01), fb) / 2;

    // plan-view corner rounding at heel and tip
    const capAt = (d, R) => {
      const Re = Math.max(0.5, Math.min(R, hw - 0.05));
      if (d >= Re) return;
      const k = Math.sqrt(Math.max(0, Re * Re - (Re - d) * (Re - d))) / Re;
      hw = (hw - Re) + Re * k;
      hb = hb * (0.35 + 0.65 * Math.sqrt(k));
    };
    capAt(x, s.heelR); capAt(L - x, s.tipR);
    const a = Math.max(0.3, hw), b = Math.max(0.3, hb);
    const r = Math.max(0.05, Math.min(s.edgeR, a * 0.95, b * 0.95));

    // centerline
    let yc = 0, dy = 0;
    if (x > xs && s.hook > 0) { const L2 = L - xs, u = (x - xs) / L2; yc = side * s.hook * u * u; dy = side * s.hook * 2 * u / L2; }
    const th = Math.atan(dy), cs = Math.cos(th), sn = Math.sin(th);
    let zc = 0; if (x > xr) { const v = (x - xr) / Math.max(1, L - xr); zc = s.rocker * v * v; }

    const knob = s.knob * Math.exp(-Math.pow((x - (xg - 4)) / 5.5, 2));
    const gr = (s.grooves > 0 && x > H && x < xg) ? s.grooveD * (0.5 - 0.5 * Math.cos(2 * Math.PI * s.grooves * ug)) : 0;
    const scoopE = Math.min(s.scoop, b * 1.1) * fb;
    const bevT = Math.tan(s.bevel * Math.PI / 180) * fb;

    const cx = [a - r, -(a - r), -(a - r), a - r], cz = [b - r, b - r, -(b - r), -(b - r)];
    for (let c = 0; c < 4; c++) {
      for (let j = 0; j < K; j++) {
        const ang = (c * 90 + (j / (K - 1)) * 90) * Math.PI / 180;
        let py = cx[c] + r * Math.cos(ang), pz = cz[c] + r * Math.sin(ang);
        const ny = Math.min(1, Math.abs(py) / a);
        if (pz > 0) {
          const w = pz / b;
          pz -= bevT * Math.max(0, Math.abs(py) - 0.25 * a) * w;
          pz += knob * (1 - ny * ny) * w;
        } else {
          const w = -pz / b;
          pz += scoopE * (1 - ny * ny) * w;
          pz += gr * Math.pow(1 - ny * ny, 0.5) * w;
        }
        pos.push(x - py * sn, yc + py * cs, zc + pz);
      }
    }
  }
  // indices
  const idx = [];
  for (let i = 0; i < N - 1; i++) {
    for (let j = 0; j < ring; j++) {
      const a = i * ring + j, b = i * ring + (j + 1) % ring, c = (i + 1) * ring + (j + 1) % ring, d = (i + 1) * ring + j;
      idx.push(a, b, c, a, c, d);
    }
  }
  const capCenter = (i) => { let x = 0, y = 0, z = 0; for (let j = 0; j < ring; j++) { const o = (i * ring + j) * 3; x += pos[o]; y += pos[o + 1]; z += pos[o + 2]; } return [x / ring, y / ring, z / ring]; };
  const c0 = pos.length / 3; pos.push(...capCenter(0));
  for (let j = 0; j < ring; j++) idx.push(c0, (j + 1) % ring, j);
  const c1 = pos.length / 3; pos.push(...capCenter(N - 1));
  const base = (N - 1) * ring;
  for (let j = 0; j < ring; j++) idx.push(c1, base + j, base + (j + 1) % ring);

  // extra info for overlays
  const tipX = L - 45;
  let tipYc = 0; if (tipX > xs && s.hook > 0) { const u = (tipX - xs) / (L - xs); tipYc = side * s.hook * u * u; }
  const tipHw = lerp(s.bladeW, s.tipW, Math.min(1, Math.max(0, (tipX - xb) / Math.max(1, L - xb)))) / 2;
  return { pos: new Float32Array(pos), idx, side, handSign, H, xg, tipX, tipYc, tipHw };
}

export function measure(g) {
  const p = g.pos, I = g.idx;
  let mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < p.length; i += 3) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], p[i + k]); mx[k] = Math.max(mx[k], p[i + k]); }
  let vol = 0, area = 0;
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
    const ax = p[a], ay = p[a + 1], az = p[a + 2], bx = p[b], by = p[b + 1], bz = p[b + 2], cx = p[c], cy = p[c + 1], cz = p[c + 2];
    vol += (ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx)) / 6;
    const ux = bx - ax, uy = by - ay, uz = bz - az, vx = cx - ax, vy = cy - ay, vz = cz - az;
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    area += Math.sqrt(nx * nx + ny * ny + nz * nz) / 2;
  }
  return { mn, mx, size: [mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]], vol: Math.abs(vol) / 1000, area: area / 100 }; // cm^3, cm^2
}

/* ---------- Rules ---------- */
export function evaluate(s, m) {
  const R = [];
  const add = (st, name, val) => R.push({ st, name, val });
  const [lx, ly, lz] = m.size;
  add(lx <= 350 ? "ok" : "bad", "Length fits 350 mm box", `${lx.toFixed(1)} mm`);
  add(ly <= 100 ? "ok" : "bad", "Width fits 100 mm box", `${ly.toFixed(1)} mm`);
  add(lz <= 50 ? "ok" : "bad", "Height fits 50 mm box", `${lz.toFixed(1)} mm`);
  const minR = Math.min(Math.min(s.tipR, s.tipW / 2), Math.min(s.heelR, s.handleW / 2));
  add(minR >= 10 ? "ok" : "bad", "Perimeter corner radius ≥ 10 mm", `${minR.toFixed(1)} mm`);
  add(s.heel <= 25 ? "ok" : "bad", "Heel overhang ≤ 25 mm", `${s.heel} mm`);
  const enc = Math.min(100, (s.hook / 80) * 100);
  add(enc <= 50 ? (enc > 40 ? "warn" : "ok") : "bad", "Puck enclosure ≤ 50%", `${enc.toFixed(0)}%`);
  add(s.color === "custom" ? "bad" : "ok", "Uniformly black or white", s.color === "custom" ? "other" : s.color);
  add(s.edgeR >= 2 ? "ok" : (s.edgeR >= 1 ? "warn" : "bad"), "Edges rounded, cannot harm", `${s.edgeR} mm`);
  add("ok", "No loops around puck or hand", "open shape");
  return R;
}


export function weight(s, m) {
  const mat = MATERIALS[s.material];
  let mass, solidVol = m.vol;
  if (mat.printed) {
    const shell = Math.min(m.vol, m.area * (s.wall / 10));
    mass = mat.rho * (shell + (s.infill / 100) * (m.vol - shell));
  } else mass = mat.rho * m.vol;
  mass += s.ballast;
  const eff = mass / (solidVol + s.ballast / 7.8);
  return { mass, eff, wet: mass - (solidVol + s.ballast / 7.8) * 1.0 };
}

/* ---------- Export ---------- */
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
