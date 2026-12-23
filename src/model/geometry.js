// Stick mesh (buildStick) and its measurements (measure). Pure: no DOM or three.js.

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
        const botLift = Math.min(scoopE * (1 - ny * ny) + gr * Math.pow(1 - ny * ny, 0.5), b * 1.1);
        if (pz > 0) {
          const w = pz / b;
          const bevDrop = Math.min(bevT * Math.max(0, Math.abs(py) - 0.25 * a), Math.min(0.9 * b, Math.max(0, 1.8 * b - botLift)));
          pz -= bevDrop * w;
          pz += knob * (1 - ny * ny) * w;
        } else {
          const w = -pz / b;
          pz += botLift * w;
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
