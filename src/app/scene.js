// The three.js preview: pool floor, stick, puck, rules box and palm zone.
// Stick coordinates are mm with z up; the stick mesh is rotated -90° about X, so scene
// X = x - L/2, Y = z - floorZ, Z = -y.
import * as THREE from "three";
import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/controls/OrbitControls.js";
import { LIMITS, PUCK } from "../stick.js";

const STICK_COLORS = { white: 0xf1f1ee, black: 0x1b1d1f, custom: 0x2f6fd6 };
const BOX_OK = 0x1d8a4e, BOX_BAD = 0xc7264f;
const PUCK_GAP = 1; // mm between the tip edge and the puck in the preview

export function createScene(view) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  view.prepend(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 1, 6000);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true; controls.dampingFactor = 0.12; controls.maxPolarAngle = Math.PI * 0.495;

  scene.add(new THREE.HemisphereLight(0xe8f8ff, 0x2a5560, 1.1));
  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(-150, 500, 260); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -350, right: 350, top: 350, bottom: -350, near: 10, far: 1500 });
  scene.add(sun); scene.add(sun.target);
  const fill = new THREE.DirectionalLight(0x9fe3ff, 0.5); fill.position.set(300, 120, -300); scene.add(fill);

  const floorMat = new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(3000, 3000), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

  const stickMat = new THREE.MeshStandardMaterial({ color: STICK_COLORS.black, roughness: 0.5, metalness: 0.0 });
  const stickGeo = new THREE.BufferGeometry();
  const stick = new THREE.Mesh(stickGeo, stickMat);
  stick.rotation.x = -Math.PI / 2; stick.castShadow = true; stick.receiveShadow = true;
  scene.add(stick);

  const puckR = PUCK.diameter / 2;
  const puck = new THREE.Mesh(new THREE.CylinderGeometry(puckR, puckR, PUCK.thickness, 64), new THREE.MeshStandardMaterial({ color: 0xff3f8a, roughness: 0.45 }));
  puck.castShadow = true; scene.add(puck);
  // BoxGeometry(width, height, depth) is scene X, Y, Z: stick length, height, width.
  const boxMat = new THREE.LineBasicMaterial({ color: BOX_OK });
  const box = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(LIMITS.boxLength, LIMITS.boxHeight, LIMITS.boxWidth)), boxMat);
  scene.add(box);
  const handMat = new THREE.MeshStandardMaterial({ color: 0xffb27a, transparent: true, opacity: 0.32, roughness: 1, depthWrite: false });
  const hand = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), handMat); hand.visible = false; scene.add(hand);

  let length = 350, placed = false;

  function setCam(kind) {
    const L = Math.max(LIMITS.boxLength, length) * (camera.aspect < 1.2 ? Math.pow(1.2 / camera.aspect, 0.75) : 1);
    const d = L * 1.55;
    controls.target.set(0, 10, 0);
    if (kind === "top") camera.position.set(0, d * 1.25, 0.01);
    else if (kind === "side") camera.position.set(0, 25, d * 1.1);
    else if (kind === "end") camera.position.set(d * 0.9, 60, 0.01);
    else camera.position.set(-L * 0.55, L * 0.9, L * 1.05);
    controls.update();
  }

  // S: design, G: buildStick(S), M: measure(G), boxBad: a box rule failed.
  function update(S, G, M, boxBad) {
    length = S.length;
    stickGeo.setAttribute("position", new THREE.BufferAttribute(G.pos, 3));
    stickGeo.setIndex(G.idx); stickGeo.computeVertexNormals();
    stickGeo.computeBoundingSphere();
    const floorZ = M.mn[2];
    stick.position.set(-S.length / 2, -floorZ, 0);
    stickMat.color.setHex(STICK_COLORS[S.color]);
    const py = G.tipYc + G.side * (G.tipHw + puckR + PUCK_GAP);
    puck.position.set(G.tipX - S.length / 2, PUCK.thickness / 2, -py);
    const cy = (M.mn[1] + M.mx[1]) / 2;
    box.position.set(M.mn[0] + LIMITS.boxLength / 2 - S.length / 2, LIMITS.boxHeight / 2, -cy);
    boxMat.color.set(boxBad ? BOX_BAD : BOX_OK);
    hand.scale.set(S.grip, 26, S.handleW + 18);
    hand.position.set(G.H + S.grip / 2 - S.length / 2, (M.mx[2] - floorZ) + 6, 0);
    if (!placed) { setCam("iso"); placed = true; }
  }

  // Pool floor: 25 mm mosaic tiles, coloured to suit light or dark mode.
  function applyTheme() {
    const cs = getComputedStyle(document.documentElement);
    const sceneCol = cs.getPropertyValue("--scene").trim() || "#cfe6ec";
    scene.background = new THREE.Color(sceneCol);
    scene.fog = new THREE.Fog(sceneCol, 900, 2600);
    const dark = cs.colorScheme && cs.colorScheme.includes("dark");
    if (floorMat.map) floorMat.map.dispose();
    floorMat.map = tileTexture(dark); floorMat.needsUpdate = true;
  }
  applyTheme();
  try { matchMedia("(prefers-color-scheme: dark)").addEventListener("change", applyTheme); } catch (e) {}
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  let sized = false;
  function resize() {
    const w = view.clientWidth, h = view.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    if (!sized) { sized = true; setCam("iso"); }
  }
  new ResizeObserver(resize).observe(view); resize();
  renderer.setAnimationLoop(() => { controls.update(); renderer.render(scene, camera); });

  return { update, setCam, overlays: { puck, box, hand } };
}

function tileTexture(dark) {
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d");
  g.fillStyle = dark ? "#0c3a46" : "#a9d9e3"; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const v = ((i * 7 + j * 13) % 5) / 5;
    g.fillStyle = dark ? `hsl(192, 55%, ${18 + v * 4}%)` : `hsl(190, 55%, ${74 + v * 5}%)`;
    g.fillRect(i * 64 + 3, j * 64 + 3, 58, 58);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 30); t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8; return t;
}
