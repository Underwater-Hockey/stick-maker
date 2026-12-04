// CMAS International Rules for Underwater Hockey, 12th edition, Volume 1.
// Every rule number the app checks lives here, so the rules, parameter tags, scene overlays and
// tests all read the same values. Rule 3.3.9 is the stick; rule 4.5.6 is the puck.

export const LIMITS = Object.freeze({
  boxLength: 350,     // 3.3.9: the stick fits in a 350 x 100 x 50 mm box
  boxWidth: 100,
  boxHeight: 50,
  cornerRadius: 10,   // 3.3.9: perimeter corners rounded to at least 10 mm
  heelOverhang: 25,   // 3.3.9: at most 25 mm behind the heel of the hand
  puckEnclosure: 50,  // 3.3.9: encloses at most 50% of the puck (percent)
  colors: Object.freeze(["black", "white"]), // 3.3.9: uniformly black or white
});

// Thresholds the rules do not state. The app uses them to warn, never to pass a rule it cannot check.
export const GUIDANCE = Object.freeze({
  puckEnclosureWarn: 40, // percent: warn before the 50% limit because enclosure is only estimated
  edgeRadiusOk: 2,       // mm: edges at least this round pass
  edgeRadiusWarn: 1,     // mm: between this and edgeRadiusOk, ask the maker to check
});

export const PUCK = Object.freeze({ diameter: 80, thickness: 30, mass: 1300 }); // 4.5.6: mm, mm, g

export const BALLAST_DENSITY = 7.8; // g/cm³, steel
export const WATER_DENSITY = 1.0;   // g/cm³, pool water
