# stick-maker — project notes for Claude Code

@AGENTS.md

The rules for agents (and contributors) are in `AGENTS.md`, imported above. What follows is the
architecture reference for the codebase.

## Overview

A static page (`index.html`) plus plain JavaScript modules. No build, no package install.

| Folder | Runs in | What it holds |
| --- | --- | --- |
| `src/model/` | Node and browser | Pure model: limits, parameters, geometry, rules, weight, export |
| `src/stick.js` | Node and browser | Public entry point; re-exports `src/model/` |
| `src/app/` | Browser | `main.js` state and render loop, `controls.js`, `scene.js`, `readouts.js`, `files.js`, `styles.css` |

Dependencies point one way: `src/app/` imports `src/stick.js`, never the reverse.
three.js 0.160.0 and its `OrbitControls` load from jsDelivr through an import map; fonts load from
Google Fonts. Serve the folder over HTTP to run it (module imports do not work from `file://`).

## Data flow

1. State `S` is a flat object of parameter values keyed by `P[].k`. It is saved to `localStorage`
   (`stick-lab-design`) and restored through `sanitize`, which clamps numbers to each range and
   accepts only known options.
   `main.js` owns `S`; the other app modules get it as an argument and report changes through
   callbacks.
2. Any change calls `changed()`, which schedules `render()` on the next animation frame.
3. `render()` calls `buildStick(S)` → `measure()` → `evaluate()` and `weight()`, then hands the
   results to `scene.update` (mesh, puck, rules box, palm zone), `renderScore`, `controls.flag` and
   `renderStats`.

## Geometry (`buildStick`)

- The stick is lofted along x from 170 stations, spaced by a cosine so they bunch at heel and tip.
- Regions: heel overhang `[0, heel]`, grip `[heel, heel+grip]`, neck (handle shape blends into blade
  shape with a smoothstep), blade to the tip. Width and thickness interpolate handle → blade → tip.
- Each station is a rounded rectangle in (y, z) with `4 × K` points (`K = 8` per corner) and edge
  radius `edgeR`, clamped to fit.
- Surface details move points by a weight that is 1 on the face and 0 at the side: bevel lowers the
  top toward the edges in the blade, the thumb knob raises the top just behind the neck, the scoop
  and finger grooves raise the bottom.
- Plan-view corners at heel and tip use a true corner radius (`heelR`, `tipR`), and the thickness
  tapers in the cap so the end closes. Each end is closed with a triangle fan.
- The hook is a sideways centerline offset `hook · u²` from `hookStart` to the tip; sections are
  turned to stay normal to the centerline. Tip lift is a vertical offset `rocker · v²`.
- Left-handed sticks mirror the hook side only; the section is symmetric.

## Rules (`evaluate`)

CMAS International Rules for Underwater Hockey, 12th edition, Volume 1, rule 3.3.9. The numbers live
once in `LIMITS` (`src/model/limits.js`); thresholds the rules do not state are in `GUIDANCE`.
Each result is `{ id, st, name, val, flags }`: `flags` lists the parameter keys to highlight and is
empty when the rule passes. The page colours the rules box from results whose id starts `box-`.

| Check | How it is measured |
| --- | --- |
| 350 × 100 × 50 mm box | Axis-aligned bounds of the mesh, stick lying flat |
| 10 mm perimeter corner radius | Smaller of `tipR` / half tip width and `heelR` / half handle width |
| 25 mm behind the heel of the hand | The `heel` parameter |
| 50% puck encapsulation | Hook depth ÷ 80 mm puck diameter (an estimate; warns above 40%) |
| Uniformly black or white | The `color` parameter |
| Edges rounded | `edgeR` ≥ 2 mm passes, 1–2 mm warns (the rules give no number) |
| Does not surround puck or hand | Always passes: the model cannot make loops |

## Weight (`weight`)

Volume and surface area come from the mesh. Printed materials use a solid shell of `wall` mm plus
infill, assuming sealed air; solid materials use full density. Ballast is steel (7.8 g/cm³).
Effective density above 1.0 g/cm³ means the stick sinks in a pool.

## Export

`stlBinary` writes a binary STL in mm with the stick moved to sit on z = 0. `zip` writes a stored
(uncompressed) zip with CRC-32. `designZip` builds the `<name>.zip` the page saves: the STL, the
design JSON and the `readme` text. All of this is in `src/model/export.js`; `src/app/files.js` only
saves bytes. Inside a Claude artifact it saves through the `downloads` capability; on a normal page it
uses a blob link.

## Scene (`src/app/scene.js`)

three.js renders with the stick frame rotated −90° about X (stick z → scene y). The pool floor is a
generated 25 mm tile texture. The rules box and puck are sized from `LIMITS` and `PUCK`. Colours come from CSS tokens so the scene follows light and dark mode.
