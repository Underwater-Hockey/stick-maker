// The control rail: parameter inputs, presets and the parameter guide, all generated from P.
// Talks to the rest of the page only through the callbacks it is given.
import { MATERIALS, P, GROUPS, PRESETS } from "../stick.js";

const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);

// onInput(key, value, sync): a parameter changed. sync = true asks for the inputs to be redrawn.
// onPreset(name): a preset button was pressed.
export function createControls({ groupsEl, presetsEl, guideEl, onInput, onPreset }) {
  const inputs = {};
  const rows = {};

  GROUPS.forEach((g, gi) => {
    const d = el("details", { className: "group", open: gi < 3 });
    d.appendChild(el("summary", { textContent: g }));
    const wrap = el("div", { className: "params" });
    d.appendChild(wrap);
    for (const p of P.filter(p => p.g === g)) wrap.appendChild(paramRow(p));
    groupsEl.appendChild(d);
  });

  function paramRow(p) {
    const row = el("div", { className: "p", id: "row-" + p.k });
    const lab = el("label", { htmlFor: "in-" + p.k, textContent: p.label });
    if (p.rule) lab.appendChild(el("span", { className: "rule-tag", textContent: "rule: " + p.rule }));
    row.appendChild(lab);
    if (p.type === "select") {
      row.appendChild(el("span"));
      const sel = el("select", { id: "in-" + p.k });
      for (const [v, t] of Object.entries(p.options)) sel.appendChild(el("option", { value: v, textContent: t }));
      sel.addEventListener("change", () => onInput(p.k, sel.value, false));
      row.appendChild(sel);
      inputs[p.k] = { sel };
    } else {
      const val = el("div", { className: "val" });
      const num = el("input", { type: "number", id: "num-" + p.k, min: p.min, max: p.max, step: p.step });
      num.setAttribute("aria-label", p.label + (p.unit ? " in " + p.unit : ""));
      val.append(num, el("span", { textContent: p.unit }));
      row.appendChild(val);
      const rng = el("input", { type: "range", id: "in-" + p.k, min: p.min, max: p.max, step: p.step });
      rng.addEventListener("input", () => { num.value = rng.value; onInput(p.k, Number(rng.value), false); });
      num.addEventListener("change", () => {
        let v = Number(num.value);
        if (!Number.isFinite(v)) v = p.def;
        onInput(p.k, Math.min(p.max, Math.max(p.min, v)), true);
      });
      row.appendChild(rng);
      inputs[p.k] = { rng, num };
    }
    row.appendChild(el("div", { className: "hint", textContent: p.desc }));
    rows[p.k] = row;
    return row;
  }

  for (const name of Object.keys(PRESETS)) {
    const b = el("button", { className: "chipbtn", type: "button", textContent: name });
    b.addEventListener("click", () => onPreset(name));
    presetsEl.appendChild(b);
  }

  guideEl.appendChild(guideTable());

  // Infill and wall only apply to printed materials.
  function showMaterialRows(S) {
    const printed = MATERIALS[S.material].printed;
    rows.infill.hidden = !printed;
    rows.wall.hidden = !printed;
  }

  return {
    // Write the state back into every input.
    sync(S) {
      for (const p of P) {
        const i = inputs[p.k];
        if (i.sel) i.sel.value = S[p.k];
        else { i.rng.value = S[p.k]; i.num.value = S[p.k]; }
      }
      showMaterialRows(S);
    },
    showMaterialRows,
    markPreset(name) {
      for (const b of presetsEl.children) b.classList.toggle("on", b.textContent === name);
    },
    // Highlight the inputs the rules flagged. keys: a Set of parameter keys.
    flag(keys) {
      for (const p of P) rows[p.k].classList.toggle("fail", keys.has(p.k));
    },
  };
}

function guideTable() {
  const t = el("table");
  const head = t.createTHead().insertRow();
  for (const h of ["Parameter", "Range", "Default", "Rule", "What it does"]) head.appendChild(el("th", { textContent: h }));
  const tb = t.createTBody();
  for (const p of P) {
    const tr = tb.insertRow();
    const cells = [p.label,
      p.type === "select" ? Object.values(p.options).join(" / ") : `${p.min}–${p.max} ${p.unit}`,
      p.type === "select" ? p.options[p.def] : `${p.def} ${p.unit}`,
      p.rule || "–", p.desc];
    cells.forEach((c, i) => tr.appendChild(el("td", { textContent: c, className: i === 1 || i === 2 ? "n" : "" })));
  }
  return t;
}
