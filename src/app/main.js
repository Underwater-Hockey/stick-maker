// Page entry: owns the design state and wires the controls, scene, readouts and file buttons.
// Any change calls changed(), which schedules render() on the next animation frame.
import { DEFAULTS, PRESETS, sanitize, buildStick, measure, evaluate, weight, isBoxRule, designName, designJSON, designZip } from "../stick.js";
import { createControls } from "./controls.js";
import { createScene } from "./scene.js";
import { renderScore, renderStats } from "./readouts.js";
import { saveFile, copyText } from "./files.js";

const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "stick-lab-design";

/* ---------- State ---------- */
let S = { ...DEFAULTS };
try { const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null"); if (saved) S = sanitize(saved); } catch (e) {}
function persist() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(S)); } catch (e) {} }
let G = null, M = null; // current mesh and its measurements, kept for export

/* ---------- Controls ---------- */
const controls = createControls({
  groupsEl: $("groups"), presetsEl: $("presets"), guideEl: $("guide"),
  onInput(k, v, sync) { S[k] = v; changed(sync); },
  onPreset(name) { S = sanitize({ ...S, ...PRESETS[name] }); changed(true); controls.markPreset(name); },
});

/* ---------- Scene ---------- */
if (matchMedia("(max-width: 820px)").matches) $("score").open = false;
const view = createScene($("view"));
$("loading").remove();
document.querySelectorAll("[data-cam]").forEach(b => b.addEventListener("click", () => view.setCam(b.dataset.cam)));
for (const [id, obj] of [["t-puck", view.overlays.puck], ["t-box", view.overlays.box], ["t-hand", view.overlays.hand]]) {
  const b = $(id);
  b.addEventListener("click", () => { obj.visible = !obj.visible; b.classList.toggle("on", obj.visible); b.setAttribute("aria-pressed", String(obj.visible)); });
}

/* ---------- Render ---------- */
function render() {
  G = buildStick(S); M = measure(G);
  const R = evaluate(S, M);
  view.update(S, G, M, R.some(r => isBoxRule(r) && r.st === "bad"));
  renderScore($("verdict"), $("rules"), R);
  controls.flag(new Set(R.flatMap(r => r.flags)));
  renderStats($("stats"), S, M, weight(S, M));
}
let raf = 0;
function changed(sync) {
  if (sync) controls.sync(S); else controls.showMaterialRows(S);
  controls.markPreset(null); persist();
  cancelAnimationFrame(raf); raf = requestAnimationFrame(render);
}

/* ---------- Export & share ---------- */
const say = (t) => { $("note").textContent = t; };
$("dl-stl").addEventListener("click", () => saveFile(designName(S) + ".zip", designZip(S, G, M), say));
$("dl-json").addEventListener("click", () => saveFile(designName(S) + ".json", new TextEncoder().encode(designJSON(S)), say));
$("copy-json").addEventListener("click", async () => {
  const ok = await copyText(JSON.stringify(S), $("load-json"));
  say(ok ? "Design code copied. Paste it into Load a design code to restore it." : "Copy blocked here. The code is selected in the box below; copy it manually.");
});
$("load-btn").addEventListener("click", () => {
  const raw = $("load-json").value.trim();
  try { S = sanitize(JSON.parse(raw)); changed(true); say("Design loaded."); } catch (e) { say("That code isn't valid. Paste the full design code, starting with {."); }
});
$("reset-btn").addEventListener("click", () => { S = { ...DEFAULTS }; changed(true); say("Reset to the default stick."); });

controls.sync(S); render();
