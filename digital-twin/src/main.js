import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createMaterials } from './materials.js';
import { buildQuilter } from './quilter.js';
import { buildCutter } from './cutter.js';
import { buildTransfer, buildPile, buildFloor, buildHall, CUTTER_X } from './line.js';

const params = new URLSearchParams(location.search);
const container = document.getElementById('viewport');

/* --------------------------------- Renderer ---------------------------------- */
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: params.has('capture') });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(container.clientWidth, container.clientHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.84;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8d939a);
scene.fog = new THREE.Fog(0x8d939a, 30, 90);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
scene.environmentIntensity = 0.55;

const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.05, 200);
camera.position.set(-6, 3.4, -7);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.screenSpacePanning = true;
controls.minDistance = 0.4;
controls.maxDistance = 40;
controls.maxPolarAngle = Math.PI * 0.495;
controls.target.set(3, 1.2, 0);
controls.zoomToCursor = true;

/* ---------------------------------- Lighting ---------------------------------- */
// High-bay factory lighting: cool overhead key + sky/ground bounce + window fill.
const hemi = new THREE.HemisphereLight(0xeef3ff, 0x5a5856, 0.75);
scene.add(hemi);
const key = new THREE.DirectionalLight(0xffffff, 2.0);
key.position.set(-3, 14, -6);
key.target.position.set(3, 0, 0);
key.castShadow = true;
key.shadow.mapSize.set(4096, 4096);
Object.assign(key.shadow.camera, { left: -9, right: 9, top: 7, bottom: -7, near: 2, far: 30 });
key.shadow.bias = -0.0002;
key.shadow.normalBias = 0.02;
key.shadow.radius = 4;
scene.add(key, key.target);
const fill = new THREE.DirectionalLight(0xdfe8ff, 0.7);
fill.position.set(10, 6, 9);
scene.add(fill);
const rim = new THREE.DirectionalLight(0xfff4e6, 0.45);
rim.position.set(14, 5, -8);
scene.add(rim);

/* ---------------------------------- Models ------------------------------------ */
const M = createMaterials(renderer);
const components = []; // {group, name, machine, desc}
const makeReg = machine => (group, name, desc) => {
  group.userData.component = { name, machine, desc };
  components.push({ group, name, machine, desc });
};

const quilter = buildQuilter(M, makeReg('Multi-Needle Quilting Machine'));
scene.add(quilter.root);

const cutter = buildCutter(M, makeReg('HY-FQ-2 Panel Cutter'));
cutter.root.position.x = CUTTER_X;
scene.add(cutter.root);

const transfer = buildTransfer(M, makeReg('Transfer Line'));
scene.add(transfer.root);
scene.add(buildPile(M, makeReg('Transfer Line')));
scene.add(buildFloor(M));
if (!params.has('nohall')) scene.add(buildHall(M));

const machines = {
  line: { label: 'Full Production Line', obj: scene, box: null },
  quilter: { label: 'Multi-Needle Quilting Machine', obj: quilter.root },
  cutter: { label: 'HY-FQ-2 Panel Cutter', obj: cutter.root },
};
function machineBox(key) {
  if (key === 'line') {
    const b = new THREE.Box3();
    [quilter.root, cutter.root, transfer.root].forEach(o => b.expandByObject(o));
    return b;
  }
  return new THREE.Box3().setFromObject(machines[key].obj);
}

/* ----------------------------- Post-processing -------------------------------- */
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const gtao = new GTAOPass(scene, camera, container.clientWidth, container.clientHeight);
gtao.updateGtaoMaterial({ radius: 0.35, distanceExponent: 1.5, thickness: 1.0, scale: 1.0, samples: 16 });
gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
gtao.blendIntensity = 0.85;
composer.addPass(gtao);
composer.addPass(new OutputPass());
let useAO = !params.has('noao');

/* ------------------------------- Camera views --------------------------------- */
let currentMachine = 'line';
let tween = null;
function flyTo(pos, target, dur = 1.1, fov = null) {
  tween = {
    p0: camera.position.clone(), p1: pos.clone(), t0: controls.target.clone(), t1: target.clone(),
    f0: camera.fov, f1: fov ?? 45, start: performance.now(), dur: dur * 1000,
  };
}
function viewDir(name) {
  return {
    perspective: new THREE.Vector3(-0.55, 0.34, -0.76),
    front: new THREE.Vector3(0, 0.08, -1),
    rear: new THREE.Vector3(0, 0.08, 1),
    left: new THREE.Vector3(-1, 0.08, 0),
    right: new THREE.Vector3(1, 0.08, 0),
    top: new THREE.Vector3(0, 1, 0.002),
  }[name].normalize();
}
function setView(name, instant = false) {
  const box = machineBox(currentMachine);
  const c = box.getCenter(new THREE.Vector3());
  const size = box.getSize(new THREE.Vector3());
  const d = viewDir(name);
  // fit the projected extent of the box
  const aspect = camera.aspect;
  const vfov = THREE.MathUtils.degToRad(45);
  const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect);
  let w, h;
  if (name === 'top') { w = size.x; h = size.z; }
  else if (name === 'front' || name === 'rear') { w = size.x; h = size.y; }
  else if (name === 'left' || name === 'right') { w = size.z; h = size.y; }
  else { w = Math.hypot(size.x, size.z) * 0.9; h = size.y * 1.1; }
  const dist = Math.max((h / 2) / Math.tan(vfov / 2), (w / 2) / Math.tan(hfov / 2)) * 1.05 + (name === 'top' ? size.y : 0);
  const target = c.clone();
  if (name !== 'top') target.y = Math.min(c.y, 1.3);
  const pos = target.clone().addScaledVector(d, dist);
  if (instant) { camera.position.copy(pos); controls.target.copy(target); camera.fov = 45; camera.updateProjectionMatrix(); }
  else flyTo(pos, target);
  setActive('#views button', name);
}

// Camera stations reconstructed from the three reference photographs
// (phone ultra-wide lens ≈ 78° vertical FOV at 4:3).
const PHOTO_VIEWS = {
  photo1: { pos: [-7.0, 1.55, 1.2], target: [-1.2, 1.25, -0.7], fov: 76, img: 'reference/ref01.jpg' },
  photo2: { pos: [-3.7, 1.55, -1.9], target: [-0.4, 1.3, -1.1], fov: 70, img: 'reference/ref02.jpg' },
  photo3: { pos: [1.6, 1.55, -3.4], target: [3.7, 1.1, -0.6], fov: 72, img: 'reference/ref03.jpg' },
  photo4: { pos: [2.1, 1.55, -3.9], target: [2.1, 1.5, 1.5], fov: 78, img: 'reference/ref04.jpg' },
  photo5: { pos: [2.3, 1.55, -2.3], target: [3.6, 1.25, -0.9], fov: 70, img: 'reference/ref05.jpg' },
  photo6: { pos: [5.6, 1.45, -3.6], target: [7.3, 1.0, 0.4], fov: 74, img: 'reference/ref06.jpg' },
  photo7: { pos: [7.4, 1.45, -3.3], target: [9.0, 1.1, 0.0], fov: 74, img: 'reference/ref07.jpg' },
  photo8: { pos: [3.6, 1.75, -0.9], target: [4.5, 1.15, 0.6], fov: 68, img: 'reference/ref08.jpg' },
  photo9: { pos: [1.75, 1.3, 0.5], target: [0.3, 1.25, -1.3], fov: 72, img: 'reference/ref09.jpg' },
};
function setPhotoView(key) {
  const v = PHOTO_VIEWS[key];
  flyTo(new THREE.Vector3(...v.pos), new THREE.Vector3(...v.target), 1.3, v.fov);
  const ref = document.getElementById('refimg');
  ref.src = v.img;
  document.getElementById('refwrap').classList.add('show');
  setActive('#photos button', key);
}

/* ------------------------------ Selection / hover ------------------------------ */
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let hovered = null, selected = null;
const highlightCache = new WeakMap();

function findComponent(obj) {
  while (obj) { if (obj.userData.component) return obj; obj = obj.parent; }
  return null;
}
function setHighlight(group, mode) {
  group.traverse(o => {
    if (!o.isMesh) return;
    if (!highlightCache.has(o)) highlightCache.set(o, o.material);
    const orig = highlightCache.get(o);
    if (!mode) { o.material = orig; return; }
    const m = orig.clone();
    if (m.emissive) {
      m.emissive = new THREE.Color(mode === 'select' ? 0x1e78ff : 0x3a8cff);
      m.emissiveIntensity = mode === 'select' ? 0.35 : 0.18;
    }
    o.material = m;
  });
}
function pick(ev) {
  const r = renderer.domElement.getBoundingClientRect();
  pointer.x = ((ev.clientX - r.left) / r.width) * 2 - 1;
  pointer.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects([quilter.root, cutter.root, transfer.root, ...scene.children.filter(c => c.userData.component)], true);
  for (const h of hits) { const c = findComponent(h.object); if (c) return c; }
  return null;
}
let downAt = null;
renderer.domElement.addEventListener('pointerdown', e => { downAt = [e.clientX, e.clientY]; });
renderer.domElement.addEventListener('pointerup', e => {
  if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 5) return;
  select(pick(e));
});
renderer.domElement.addEventListener('pointermove', e => {
  if (e.buttons) return;
  const c = pick(e);
  const tip = document.getElementById('tooltip');
  if (c !== hovered) {
    if (hovered && hovered !== selected) setHighlight(hovered, null);
    hovered = c;
    if (hovered && hovered !== selected) setHighlight(hovered, 'hover');
  }
  if (c) {
    tip.textContent = c.userData.component.name;
    tip.style.transform = `translate(${e.clientX + 14}px, ${e.clientY + 12}px)`;
    tip.classList.add('show');
    renderer.domElement.style.cursor = 'pointer';
  } else { tip.classList.remove('show'); renderer.domElement.style.cursor = ''; }
});

function select(c, focus = false) {
  if (selected) setHighlight(selected, null);
  selected = c;
  const card = document.getElementById('info');
  document.querySelectorAll('#parts li').forEach(li => li.classList.toggle('active', c && li.dataset.name === c.userData.component.name));
  if (!c) { card.classList.remove('show'); return; }
  setHighlight(c, 'select');
  const info = c.userData.component;
  const box = new THREE.Box3().setFromObject(c);
  const size = box.getSize(new THREE.Vector3());
  card.querySelector('.machine').textContent = info.machine;
  card.querySelector('h2').textContent = info.name;
  card.querySelector('p').textContent = info.desc;
  card.querySelector('.dims').textContent = `Envelope ≈ ${(size.x * 1000).toFixed(0)} × ${(size.z * 1000).toFixed(0)} × ${(size.y * 1000).toFixed(0)} mm (L × W × H)`;
  card.classList.add('show');
  if (focus) focusOn(c);
}
function focusOn(obj) {
  const box = new THREE.Box3().setFromObject(obj);
  const c = box.getCenter(new THREE.Vector3());
  const r = box.getSize(new THREE.Vector3()).length() * 0.5;
  // approach from the operator's side, slightly above, so canopies and frames never sit between camera and part
  const dir = camera.position.clone().sub(controls.target).setY(0).normalize();
  if (!isFinite(dir.x)) dir.set(-0.7, 0, -0.7).normalize();
  dir.y = 0.3; dir.normalize();
  const dist = Math.max(1.2, r / Math.sin(THREE.MathUtils.degToRad(45) / 2) * 0.85);
  flyTo(c.clone().addScaledVector(dir, dist), c);
}

/* ------------------------------------ UI -------------------------------------- */
function setActive(sel, key) {
  document.querySelectorAll(sel).forEach(b => b.classList.toggle('active', b.dataset.key === key));
}
document.querySelectorAll('#views button').forEach(b => b.addEventListener('click', () => {
  document.getElementById('refwrap').classList.remove('show');
  setActive('#photos button', null);
  setView(b.dataset.key);
}));
document.querySelectorAll('#machines button').forEach(b => b.addEventListener('click', () => {
  currentMachine = b.dataset.key;
  setActive('#machines button', currentMachine);
  buildPartsList();
  setView('perspective');
}));
document.querySelectorAll('#photos button').forEach(b => b.addEventListener('click', () => setPhotoView(b.dataset.key)));
document.getElementById('refopacity').addEventListener('input', e => {
  document.getElementById('refimg').style.opacity = e.target.value;
});
document.getElementById('refmode').addEventListener('click', e => {
  const w = document.getElementById('refwrap');
  w.classList.toggle('overlay');
  e.target.textContent = w.classList.contains('overlay') ? 'Picture-in-picture' : 'Overlay on 3D';
});
document.getElementById('refclose').addEventListener('click', () => document.getElementById('refwrap').classList.remove('show'));
document.getElementById('info').querySelector('.close').addEventListener('click', () => select(null));
document.getElementById('info').querySelector('.focus').addEventListener('click', () => selected && focusOn(selected));

let animate = !params.has('still');
const animBtn = document.getElementById('animate');
animBtn.classList.toggle('active', animate);
animBtn.addEventListener('click', () => { animate = !animate; animBtn.classList.toggle('active', animate); });
const aoBtn = document.getElementById('ao');
aoBtn.classList.toggle('active', useAO);
aoBtn.addEventListener('click', () => { useAO = !useAO; aoBtn.classList.toggle('active', useAO); });
document.getElementById('autorotate').addEventListener('click', e => {
  controls.autoRotate = !controls.autoRotate; controls.autoRotateSpeed = 0.6;
  e.currentTarget.classList.toggle('active', controls.autoRotate);
});

function buildPartsList() {
  const ul = document.getElementById('parts');
  ul.innerHTML = '';
  const machineName = currentMachine === 'line' ? null : machines[currentMachine].label;
  components.filter(c => !machineName || c.machine === machineName).forEach(c => {
    const li = document.createElement('li');
    li.dataset.name = c.name;
    li.innerHTML = `<span>${c.name}</span><small>${c.machine}</small>`;
    li.addEventListener('click', () => select(c.group, true));
    li.addEventListener('mouseenter', () => { if (c.group !== selected) setHighlight(c.group, 'hover'); });
    li.addEventListener('mouseleave', () => { if (c.group !== selected) setHighlight(c.group, null); });
    ul.appendChild(li);
  });
}
buildPartsList();

/* ---------------------------------- Loop -------------------------------------- */
const clock = new THREE.Clock();
let t = 0;
const allRollers = [...quilter.anim.rollers, ...cutter.anim.rollers, ...transfer.anim.rollers];
function tick() {
  const dt = Math.min(clock.getDelta(), 0.05);
  if (tween) {
    const k = Math.min(1, (performance.now() - tween.start) / tween.dur);
    const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    camera.position.lerpVectors(tween.p0, tween.p1, e);
    controls.target.lerpVectors(tween.t0, tween.t1, e);
    camera.fov = THREE.MathUtils.lerp(tween.f0, tween.f1, e);
    camera.updateProjectionMatrix();
    if (k >= 1) tween = null;
  }
  if (animate) {
    t += dt;
    const web = 0.12; // m/s surface speed
    allRollers.forEach(r => { const s = r.userData.spin; if (s) s.rotation.z -= dt * web / (r.userData.spinR || 0.05); });
    quilter.anim.needles.forEach(n => { n.obj.position.y = -0.012 * (0.5 + 0.5 * Math.sin(t * 14 + n.phase)); });
    // cross-cut heads traverse the web in opposite directions, then return
    const k = 0.5 - 0.5 * Math.cos(t * 0.5);
    cutter.anim.heads[0].obj.position.z = -1.15 + k * 1.0;
    cutter.anim.heads[1].obj.position.z = 1.15 - k * 1.0;
    if (cutter.anim.belt) cutter.anim.belt.offset.x -= dt * web * 8 / 2.7;
    if (cutter.anim.gripper) {
      const g = cutter.anim.gripper, b0 = cutter.anim.gripperBase, p = (t * 0.25) % 1;
      g.position.x = b0.x + 1.1 * Math.sin(Math.PI * p);
      g.position.y = b0.y - 0.35 * Math.max(0, Math.sin(Math.PI * 2 * p));
    }
  }
  controls.update();
  if (useAO) composer.render(); else renderer.render(scene, camera);
  requestAnimationFrame(tick);
}

function resize() {
  const w = container.clientWidth, h = container.clientHeight;
  camera.aspect = w / h; camera.updateProjectionMatrix();
  renderer.setSize(w, h);
  composer.setSize(w, h);
}
window.addEventListener('resize', resize);

// start view (URL ?view=front|photo1|... for direct links)
const startView = params.get('view') || 'perspective';
if (params.get('machine') && machines[params.get('machine')]) {
  currentMachine = params.get('machine');
  setActive('#machines button', currentMachine);
  buildPartsList();
}
if (PHOTO_VIEWS[startView]) {
  const v = PHOTO_VIEWS[startView];
  camera.position.set(...v.pos); controls.target.set(...v.target); camera.fov = v.fov; camera.updateProjectionMatrix();
  if (!params.has('capture')) setPhotoView(startView);
} else setView(startView, true);
if (params.get('select')) {
  const c = components.find(c => c.name === params.get('select'));
  if (c) select(c.group);
}
document.getElementById('loading').classList.add('done');
tick();
window.__twin = { scene, camera, controls, components, ready: true };
