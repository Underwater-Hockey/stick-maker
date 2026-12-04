// Scorecard (verdict and rule list) and the stats row under the preview.
import { puckEnclosure, statusLabel } from "../stick.js";

const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);

export function renderScore(verdictEl, rulesEl, R) {
  const fails = R.filter(r => r.st === "bad").length, warns = R.filter(r => r.st === "warn").length;
  const dot = el("span", { className: "dot" });
  dot.style.background = fails ? "var(--bad)" : warns ? "var(--warn)" : "var(--ok)";
  const txt = el("span", { textContent: fails ? `${fails} rule ${fails > 1 ? "issues" : "issue"}` : warns ? "Legal, check warnings" : "Tournament legal" });
  txt.style.flex = "1";
  verdictEl.replaceChildren(dot, txt, el("span", { className: "label-sm", textContent: "rules" }));
  rulesEl.replaceChildren(...R.map(r => {
    const li = el("li");
    li.append(el("span", { className: "pill " + r.st, textContent: statusLabel(r.st) }),
      el("span", { textContent: r.name }), el("span", { className: "m", textContent: r.val }));
    return li;
  }));
}

export function renderStats(statsEl, S, M, w) {
  const stats = [
    [`${M.size[0].toFixed(0)} × ${M.size[1].toFixed(0)} × ${M.size[2].toFixed(0)}`, "L × W × H mm"],
    [`${w.mass.toFixed(0)} g`, "Est. weight"],
    [w.eff > 1.0 ? "Sinks" : "Floats", `in water (${w.eff.toFixed(2)} g/cm³)`],
    [`${M.vol.toFixed(0)} cm³`, "Volume"],
    [`${puckEnclosure(S).toFixed(0)}%`, "Puck enclosure"],
    [`${(S.length - S.heel - S.grip).toFixed(0)} mm`, "Playing area"],
  ];
  statsEl.replaceChildren(...stats.map(([v, l]) => {
    const d = el("div", { className: "stat" });
    d.append(el("b", { textContent: v }), el("span", { textContent: l }));
    return d;
  }));
}
