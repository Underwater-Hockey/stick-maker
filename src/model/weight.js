// Weight and buoyancy estimate. Pure: no DOM or three.js.
import { MATERIALS } from "./params.js";
import { BALLAST_DENSITY, WATER_DENSITY } from "./limits.js";

export function weight(s, m) {
  const mat = MATERIALS[s.material];
  let mass, solidVol = m.vol;
  if (mat.printed) {
    const shell = Math.min(m.vol, m.area * (s.wall / 10));
    mass = mat.rho * (shell + (s.infill / 100) * (m.vol - shell));
  } else mass = mat.rho * m.vol;
  mass += s.ballast;
  const eff = mass / (solidVol + s.ballast / BALLAST_DENSITY);
  return { mass, eff, wet: mass - (solidVol + s.ballast / BALLAST_DENSITY) * WATER_DENSITY };
}
