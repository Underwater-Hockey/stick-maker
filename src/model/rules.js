// CMAS rule checks (12th edition, Vol. 1, rule 3.3.9). Pure: no DOM or three.js.
// Limits come from limits.js. Each result carries:
//   id     stable key, so the page can find a rule without relying on order
//   st     "ok", "warn" or "bad"
//   name   short label for the scorecard
//   val    the measured value as text
//   flags  parameter keys to highlight in the controls, empty when nothing needs changing
import { LIMITS, GUIDANCE, PUCK } from "./limits.js";

// Share of the puck the hook can cradle, in percent. An estimate: hook depth over puck diameter.
export const puckEnclosure = (s) => Math.min(100, (s.hook / PUCK.diameter) * 100);

export function evaluate(s, m) {
  const R = [];
  const add = (id, st, name, val, flags = []) => R.push({ id, st, name, val, flags: st === "ok" ? [] : flags });
  const [lx, ly, lz] = m.size;

  add("box-length", lx <= LIMITS.boxLength ? "ok" : "bad", `Length fits ${LIMITS.boxLength} mm box`, `${lx.toFixed(1)} mm`, ["length"]);
  add("box-width", ly <= LIMITS.boxWidth ? "ok" : "bad", `Width fits ${LIMITS.boxWidth} mm box`, `${ly.toFixed(1)} mm`);
  add("box-height", lz <= LIMITS.boxHeight ? "ok" : "bad", `Height fits ${LIMITS.boxHeight} mm box`, `${lz.toFixed(1)} mm`);

  const tipR = Math.min(s.tipR, s.tipW / 2), heelR = Math.min(s.heelR, s.handleW / 2);
  const minR = Math.min(tipR, heelR);
  add("corner-radius", minR >= LIMITS.cornerRadius ? "ok" : "bad", `Perimeter corner radius ≥ ${LIMITS.cornerRadius} mm`, `${minR.toFixed(1)} mm`,
    [tipR < LIMITS.cornerRadius && "tipR", heelR < LIMITS.cornerRadius && "heelR"].filter(Boolean));

  add("heel", s.heel <= LIMITS.heelOverhang ? "ok" : "bad", `Heel overhang ≤ ${LIMITS.heelOverhang} mm`, `${s.heel} mm`, ["heel"]);

  const enc = puckEnclosure(s);
  const encSt = enc > LIMITS.puckEnclosure ? "bad" : enc > GUIDANCE.puckEnclosureWarn ? "warn" : "ok";
  add("puck-enclosure", encSt, `Puck enclosure ≤ ${LIMITS.puckEnclosure}%`, `${enc.toFixed(0)}%`, encSt === "bad" ? ["hook"] : []);

  const legalColor = LIMITS.colors.includes(s.color);
  add("color", legalColor ? "ok" : "bad", "Uniformly black or white", legalColor ? s.color : "other");

  const edgeSt = s.edgeR >= GUIDANCE.edgeRadiusOk ? "ok" : s.edgeR >= GUIDANCE.edgeRadiusWarn ? "warn" : "bad";
  add("edges", edgeSt, "Edges rounded, cannot harm", `${s.edgeR} mm`, ["edgeR"]);

  // The lofted model is a single open bar: it cannot form a loop, so this holds by construction.
  add("no-loops", "ok", "No loops around puck or hand", "open shape");
  return R;
}

export const isBoxRule = (r) => r.id.startsWith("box-");
export const statusLabel = (st) => (st === "ok" ? "pass" : st === "warn" ? "check" : "fail");
