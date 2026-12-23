// Tests for the pure stick model. Run with: node --test
// They assert relations (legal or not, closed mesh, mirrored) rather than exact numbers we chose.
import test from "node:test";
import assert from "node:assert/strict";
import { P, DEFAULTS, PRESETS, MATERIALS, LIMITS, sanitize, buildStick, measure, evaluate, weight, stlBinary, zip, crc32, isBoxRule, readme, designZip } from "../src/stick.js";

const design = (over = {}) => sanitize({ ...DEFAULTS, ...over });
const rules = (s) => { const g = buildStick(s); return evaluate(s, measure(g)); };
const failing = (s) => rules(s).filter(r => r.st === "bad").map(r => r.name);

test("default design and every preset pass the CMAS rules", () => {
  assert.deepEqual(failing(design()), []);
  for (const [name, p] of Object.entries(PRESETS)) assert.deepEqual(failing(design(p)), [], name);
});

test("every preset only sets known parameters inside their ranges", () => {
  const byKey = Object.fromEntries(P.map(p => [p.k, p]));
  for (const [name, preset] of Object.entries(PRESETS)) {
    for (const [k, v] of Object.entries(preset)) {
      const p = byKey[k];
      assert.ok(p, `${name}: unknown parameter ${k}`);
      assert.ok(v >= p.min && v <= p.max, `${name}: ${k}=${v} outside ${p.min}..${p.max}`);
    }
  }
});

test("each rule fails when its limit is broken", () => {
  assert.ok(failing(design({ length: 380 })).some(n => n.includes("350")));
  assert.ok(failing(design({ heel: 30 })).some(n => n.includes("Heel")));
  assert.ok(failing(design({ tipR: 6 })).some(n => n.includes("corner radius")));
  assert.ok(failing(design({ heelR: 6 })).some(n => n.includes("corner radius")));
  assert.ok(failing(design({ hook: 45 })).some(n => n.includes("enclosure")));
  assert.ok(failing(design({ color: "custom" })).some(n => n.includes("black or white")));
  assert.ok(failing(design({ bladeW: 110, tipW: 110, hook: 30 })).some(n => n.includes("100 mm")));
});

test("measured length tracks the length parameter and stays inside the box when legal", () => {
  const a = measure(buildStick(design({ length: 220 }))), b = measure(buildStick(design({ length: 300 })));
  assert.ok(b.size[0] > a.size[0]);
  assert.ok(b.size[0] <= 350);
});

test("mesh is closed: every edge is shared by exactly two triangles", () => {
  for (const s of [design(), design(PRESETS["Big hook"]), design({ hand: "left", grooves: 0, knob: 0 })]) {
    const g = buildStick(s), count = new Map();
    for (let t = 0; t < g.idx.length; t += 3) {
      const tri = [g.idx[t], g.idx[t + 1], g.idx[t + 2]];
      for (let e = 0; e < 3; e++) {
        const a = tri[e], b = tri[(e + 1) % 3], key = a < b ? `${a},${b}` : `${b},${a}`;
        count.set(key, (count.get(key) || 0) + 1);
      }
    }
    for (const [k, c] of count) assert.equal(c, 2, `edge ${k} used ${c} times`);
  }
});

test("triangles face outward (positive signed volume)", () => {
  const g = buildStick(design()), p = g.pos, I = g.idx;
  let v = 0;
  for (let t = 0; t < I.length; t += 3) {
    const [a, b, c] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3];
    v += p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) - p[a + 1] * (p[b] * p[c + 2] - p[b + 2] * p[c]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c]);
  }
  assert.ok(v > 0);
});

test("left-handed stick mirrors the right-handed one", () => {
  const r = measure(buildStick(design({ hand: "right" }))), l = measure(buildStick(design({ hand: "left" })));
  assert.ok(Math.abs(r.mx[1] + l.mn[1]) < 1e-3 && Math.abs(r.mn[1] + l.mx[1]) < 1e-3);
  assert.ok(Math.abs(r.vol - l.vol) / r.vol < 1e-3); // quad diagonals are not mirrored, so allow 0.1%
});

test("a deeper hook encloses more puck and a wider stick", () => {
  const w = (h) => measure(buildStick(design({ hook: h }))).size[1];
  assert.ok(w(25) > w(10));
});

test("weight: denser material is heavier, low infill can float, ballast adds mass", () => {
  const m = measure(buildStick(design()));
  const pla = weight(design({ material: "pla", infill: 100 }), m), wood = weight(design({ material: "wood" }), m);
  assert.ok(pla.mass > wood.mass);
  assert.ok(pla.eff > 1 && wood.eff < 1);
  assert.ok(weight(design({ material: "pla", infill: 10 }), m).eff < pla.eff);
  assert.ok(weight(design({ ballast: 50 }), m).mass > weight(design(), m).mass);
  for (const k of Object.keys(MATERIALS)) assert.ok(weight(design({ material: k }), m).mass > 0, k);
});

test("sanitize clamps numbers and rejects unknown options", () => {
  const s = sanitize({ length: 9999, heel: -5, hand: "both", color: "white", bogus: 1 });
  assert.equal(s.length, 400);
  assert.equal(s.heel, 0);
  assert.equal(s.hand, DEFAULTS.hand);
  assert.equal(s.color, "white");
  assert.ok(!("bogus" in s));
});

test("binary STL is well formed and sits on z = 0", () => {
  const g = buildStick(design()), stl = stlBinary(g), dv = new DataView(stl.buffer);
  const n = dv.getUint32(80, true);
  assert.equal(n, g.idx.length / 3);
  assert.equal(stl.length, 84 + 50 * n);
  let minZ = Infinity;
  for (let t = 0; t < n; t++) for (let v = 0; v < 3; v++) minZ = Math.min(minZ, dv.getFloat32(84 + t * 50 + 12 + v * 12 + 8, true));
  assert.ok(Math.abs(minZ) < 1e-3);
});

test("zip has one entry per file with matching CRCs", () => {
  const files = [{ name: "a.txt", data: "hello" }, { name: "b.bin", data: new Uint8Array([1, 2, 3]) }];
  const z = zip(files), dv = new DataView(z.buffer);
  const eocd = z.length - 22;
  assert.equal(dv.getUint32(eocd, true), 0x06054b50);
  assert.equal(dv.getUint16(eocd + 10, true), 2);
  assert.equal(dv.getUint32(0, true), 0x04034b50);
  assert.equal(dv.getUint32(14, true), crc32(new TextEncoder().encode("hello")));
  assert.equal(crc32(new TextEncoder().encode("123456789")), 0xcbf43926);
});

const flagged = (s) => new Set(rules(s).flatMap(r => r.flags));

test("rule results flag exactly the parameter whose limit was broken", () => {
  assert.deepEqual([...flagged(design())], []);
  assert.deepEqual([...flagged(design({ length: 380 }))], ["length"]);
  assert.deepEqual([...flagged(design({ heel: 30 }))], ["heel"]);
  assert.deepEqual([...flagged(design({ tipR: 6 }))], ["tipR"]);
  assert.deepEqual([...flagged(design({ heelR: 6 }))], ["heelR"]);
  assert.deepEqual([...flagged(design({ hook: 45 }))], ["hook"]);
  assert.deepEqual([...flagged(design({ edgeR: 1.5 }))], ["edgeR"]); // a warning still points at the input
  for (const r of rules(design({ length: 380, hook: 45 }))) if (r.st === "ok") assert.deepEqual(r.flags, [], r.id);
});

test("rule ids are unique and the three box checks are found by id, not position", () => {
  const R = rules(design());
  assert.equal(new Set(R.map(r => r.id)).size, R.length);
  assert.equal(R.filter(isBoxRule).length, 3);
  assert.ok(rules(design({ length: 380 })).some(r => isBoxRule(r) && r.st === "bad"));
  assert.ok(!rules(design({ heel: 30 })).some(r => isBoxRule(r) && r.st === "bad"));
});

test("limits come from LIMITS: at the limit passes, past it fails", () => {
  const heelOk = (h) => !failing(design({ heel: h })).some(n => n.includes("Heel"));
  assert.ok(heelOk(LIMITS.heelOverhang) && !heelOk(LIMITS.heelOverhang + 1));
  const cornerOk = (r) => !failing(design({ tipR: r })).some(n => n.includes("corner radius"));
  assert.ok(cornerOk(LIMITS.cornerRadius) && !cornerOk(LIMITS.cornerRadius - 0.5));
});

test("parameter rule tags quote the same limits the rules check", () => {
  const tag = (k) => P.find(p => p.k === k).rule;
  assert.ok(tag("length").includes(String(LIMITS.boxLength)));
  assert.ok(tag("heel").includes(String(LIMITS.heelOverhang)));
  assert.ok(tag("tipR").includes(String(LIMITS.cornerRadius)) && tag("heelR").includes(String(LIMITS.cornerRadius)));
  assert.ok(tag("hook").includes(String(LIMITS.puckEnclosure)));
});

test("export README lists every parameter and every rule, and the zip holds STL, JSON and README", () => {
  const s = design(), g = buildStick(s), m = measure(g), text = readme(s, m);
  for (const p of P) assert.ok(text.includes(p.label + ":"), p.k);
  for (const r of evaluate(s, m)) assert.ok(text.includes(r.name), r.id);
  const z = designZip(s, g, m), dv = new DataView(z.buffer);
  assert.equal(dv.getUint16(z.length - 22 + 10, true), 3);
});

test("top surface stays above bottom surface on wide, thin, beveled blades", () => {
  const cases = [
    design({ bladeW: 90, tipW: 85, bladeT: 10, tipT: 6, bevel: 12, scoop: 0, edgeR: 2, hook: 0 }),
    design({ bladeW: 80, tipW: 70, bladeT: 8, tipT: 4, bevel: 10, scoop: 8, edgeR: 2 }),
    design({ bladeW: 110, tipW: 110, bladeT: 6, tipT: 4, bevel: 15, scoop: 8, edgeR: 0.5 }),
  ];
  const ring = 32;
  for (const s of cases) {
    const g = buildStick(s), p = g.pos, I = g.idx;
    const stations = (p.length / 3 - 2) / ring;
    for (let i = 1; i < stations - 1; i++) {
      for (let j = 0; j < ring / 2; j++) {
        const topZ = p[(i * ring + j) * 3 + 2];
        const botZ = p[(i * ring + (ring - 1 - j)) * 3 + 2];
        assert.ok(topZ >= botZ, `station ${i} vertex ${j}: top ${topZ} below bottom ${botZ}`);
      }
    }
    const L = s.length, xg = s.heel + s.grip, xs = xg + (s.hookStart / 100) * Math.max(1, L - xg);
    const dy = (L > xs && s.hook > 0) ? g.side * s.hook * 2 / (L - xs) : 0;
    const th = Math.atan(dy), cs = Math.cos(th), sn = Math.sin(th);
    for (let t = I.length - ring * 3; t < I.length; t += 3) {
      const [a, b, c] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3];
      const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2];
      const vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz;
      assert.ok(nx * cs + ny * sn >= -1e-6, `tip cap triangle ${(t - (I.length - ring * 3)) / 3} faces inward`);
    }
    let signedVol = 0;
    for (let t = 0; t < I.length; t += 3) {
      const [a, b, c] = [I[t] * 3, I[t + 1] * 3, I[t + 2] * 3];
      signedVol += p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) - p[a + 1] * (p[b] * p[c + 2] - p[b + 2] * p[c]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c]);
    }
    assert.ok(signedVol > 0);
  }
});
