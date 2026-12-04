// Public entry point for the pure stick model. The page and the tests import from here.
// The code lives in src/model/: one file per job, none of them touch the DOM or three.js.
export { LIMITS, GUIDANCE, PUCK, BALLAST_DENSITY, WATER_DENSITY } from "./model/limits.js";
export { MATERIALS, P, GROUPS, DEFAULTS, PRESETS, sanitize } from "./model/params.js";
export { buildStick, measure } from "./model/geometry.js";
export { evaluate, puckEnclosure, isBoxRule, statusLabel } from "./model/rules.js";
export { weight } from "./model/weight.js";
export { stlBinary, crc32, zip, designName, designJSON, readme, designZip } from "./model/export.js";
