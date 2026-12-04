// Parameter definitions, presets and sanitize. Pure: no DOM or three.js.
// Each parameter is one entry in P; the UI, parameter guide and export README are generated from it.
import { LIMITS } from "./limits.js";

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
    desc: "Heel to tip. Short pushers run about 200 to 240 mm, long flickers 260 to 300 mm.", rule: `Max ${LIMITS.boxLength}` },
  { k: "hand", g: "Overall", label: "Playing hand", type: "select", def: "right",
    options: { right: "Right hand", left: "Left hand" }, desc: "Mirrors the hook and thumb side." },
  { k: "color", g: "Overall", label: "Colour", type: "select", def: "black",
    options: { black: "Black", white: "White", custom: "Other (practice only)" }, desc: "Teams play with black or white sticks.", rule: "Black or white" },
  // Handle
  { k: "heel", g: "Handle", label: "Heel overhang", unit: "mm", min: 0, max: 40, step: 1, def: 12,
    desc: "How far the stick sticks out behind the heel of your hand.", rule: `Max ${LIMITS.heelOverhang}` },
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
    desc: "Plan-view rounding of the back corners.", rule: `Min ${LIMITS.cornerRadius}` },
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
    desc: "Plan-view rounding of the tip corners. Half the tip width gives a fully round nose.", rule: `Min ${LIMITS.cornerRadius}` },
  // Hook
  { k: "hook", g: "Hook & profile", label: "Hook depth", unit: "mm", min: 0, max: 50, step: 0.5, def: 14,
    desc: "How far the tip curls sideways to cradle the puck. 20 mm holds about a quarter of the puck.", rule: `Max ${LIMITS.puckEnclosure}% of puck` },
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

// Read a design from untrusted input: only known keys, numbers clamped to range, options from the list.
export function sanitize(o) {
  const out = { ...DEFAULTS };
  for (const p of P) {
    if (!(p.k in o)) continue;
    if (p.type === "select") { if (Object.prototype.hasOwnProperty.call(p.options, o[p.k])) out[p.k] = o[p.k]; }
    else { const v = Number(o[p.k]); if (Number.isFinite(v)) out[p.k] = Math.min(p.max, Math.max(p.min, v)); }
  }
  return out;
}
