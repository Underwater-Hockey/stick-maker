# stick-maker

Octopush Stick Lab: a parametric underwater hockey stick designer that runs in the browser.

- Live 3D preview (three.js) on a pool floor, with a regulation puck and the CMAS rules box
- About 30 parameters across handle, blade, hook and profile, edges, and material
- Live rules check against CMAS International Rules for Underwater Hockey, 12th edition, rule 3.3.9
- Weight and buoyancy estimate for common 3D printing and solid materials
- STL export (zipped with the design settings and a README) for 3D printing
- Save, copy and load designs as JSON

## Run it

It is a static page plus one JavaScript module, with no build step. Serve the folder and open it
(module imports do not load from `file://`):

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

Run the tests with `node --test` (Node 20 or newer).

To host it, turn on GitHub Pages for the `main` branch (Settings → Pages → Deploy from a branch → `/ (root)`).

## Rules checked (CMAS 12th edition, rule 3.3.9)

| Rule | Limit |
| --- | --- |
| Fits in a box | 350 × 100 × 50 mm |
| Perimeter corner radius | at least 10 mm |
| Protrusion behind the heel of the hand | at most 25 mm |
| Puck encapsulation | at most 50% |
| Colour | uniformly black or white |
| Edges | rounded so they cannot cause harm |
| Shape | must not surround the puck or any part of the hand |

Puck enclosure is estimated as hook depth divided by the 80 mm puck diameter. Local leagues can have their own rules, so check before a tournament.

## Parameters

| Group | Parameters |
| --- | --- |
| Overall | length, playing hand, colour |
| Handle | heel overhang, grip length, handle width, handle thickness, palm swell, finger grooves, groove depth, thumb stop knob, heel corner radius |
| Blade | neck length, blade width, tip width, blade thickness, tip thickness, tip corner radius |
| Hook & profile | hook depth, hook start (% of blade), hook side, tip lift, lift start (% of blade) |
| Edges & surfaces | edge radius, playing edge bevel, underside scoop |
| Material & weight | material, infill, wall thickness, added ballast |

The full table of ranges and defaults is in the app under **Parameter guide**.

## Export coordinates

STL units are millimetres. The heel is at x = 0, the tip points along +x, z is up, and the bottom of the stick sits on z = 0, ready to print flat.

## Contributing

Players, stick makers and developers are all welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md).
Coding agents follow [AGENTS.md](AGENTS.md). Bigger changes go through the proposal process in
[GOVERNANCE.md](GOVERNANCE.md), and the plan is in [ROADMAP.md](ROADMAP.md).

## License

stick-maker is licensed under the [Apache License 2.0](LICENSE). Third-party notices are in
[NOTICE](NOTICE).
