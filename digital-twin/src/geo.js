// Geometry helpers: rounded sheet-metal boxes, tubes between points, rollers,
// fabric ribbons that follow a path, bolts, decals.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const geoCache = new Map();
function cached(key, make) {
  if (!geoCache.has(key)) geoCache.set(key, make());
  return geoCache.get(key);
}

/** Rounded box centred at (x,y,z). r = edge radius (sheet-metal fold radius). */
export function rbox(w, h, d, mat, x = 0, y = 0, z = 0, r = 0.008) {
  r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4);
  const g = cached(`rb${w.toFixed(4)},${h.toFixed(4)},${d.toFixed(4)},${r.toFixed(4)}`,
    () => new RoundedBoxGeometry(w, h, d, 3, Math.max(r, 0.0005)));
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  return m;
}

/** Axis-aligned rounded box from min/max corners. */
export function boxMM(x0, y0, z0, x1, y1, z1, mat, r = 0.008) {
  return rbox(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, r);
}

/** Square section tube (welded frame member) from a to b. */
export function sqTube(a, b, s, mat, r = 0.006) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const len = A.distanceTo(B);
  const m = rbox(s, len, s, mat, 0, 0, 0, r);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return m;
}

/** Round tube / shaft from a to b. */
export function rodAB(a, b, radius, mat, seg = 24) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b);
  const len = A.distanceTo(B);
  const g = cached(`cy${radius.toFixed(4)},${len.toFixed(4)},${seg}`, () => new THREE.CylinderGeometry(radius, radius, len, seg, 1));
  const m = new THREE.Mesh(g, mat);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.clone().sub(A).normalize());
  return m;
}

/** Cylinder along Z axis centred at (x,y,z). */
export function cylZ(r, len, mat, x, y, z = 0, seg = 40) {
  const g = cached(`cz${r.toFixed(4)},${len.toFixed(4)},${seg}`, () => {
    const gg = new THREE.CylinderGeometry(r, r, len, seg, 1);
    gg.rotateX(Math.PI / 2);
    return gg;
  });
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  return m;
}

/** Cylinder along Y. */
export function cylY(r, h, mat, x, y, z, seg = 32, rTop = r) {
  const g = cached(`cyy${r},${rTop},${h},${seg}`, () => new THREE.CylinderGeometry(rTop, r, h, seg, 1));
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  return m;
}

/** Cylinder along X. */
export function cylX(r, len, mat, x, y, z, seg = 32) {
  const g = cached(`cx${r},${len},${seg}`, () => { const gg = new THREE.CylinderGeometry(r, r, len, seg, 1); gg.rotateZ(Math.PI / 2); return gg; });
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  return m;
}

/**
 * Industrial roller along Z: polished shell + shaft stubs + bearing housings.
 * Returns a group whose `.userData.spin` mesh can be rotated for animation.
 */
export function roller(M, { r, len, x, y, z = 0, shell = M.chrome, bearings = true, shaftR = null }) {
  const g = new THREE.Group();
  const body = cylZ(r, len, shell, 0, 0, 0, 48);
  g.add(body);
  // chamfered ends
  const capG = cached(`cap${r}`, () => { const t = new THREE.TorusGeometry(r * 0.96, r * 0.05, 8, 40); return t; });
  [-1, 1].forEach(s => {
    const t = new THREE.Mesh(capG, shell); t.position.z = s * len / 2; g.add(t);
  });
  const sr = shaftR ?? Math.max(0.008, r * 0.35);
  g.add(cylZ(sr, len + 0.12, M.steel, 0, 0, 0, 20));
  if (bearings) {
    [-1, 1].forEach(s => {
      g.add(cylZ(sr * 2.0, 0.035, M.darkGray, 0, 0, s * (len / 2 + 0.045), 24));
    });
  }
  g.position.set(x, y, z);
  g.userData.spin = body;
  g.userData.spinR = r;
  return g;
}

/**
 * Fabric ribbon: sweeps a 2D path (in the XY plane) across Z from z0 to z1.
 * opts.wave adds hanging-cloth ripples, opts.tile = metres per texture repeat.
 */
export function ribbon(points, z0, z1, mat, opts = {}) {
  const { seg = 120, zSeg = 48, tile = 0.9, wave = 0, waveFreq = 3, edgeCurl = 0, thickness = 0 } = opts;
  const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(p[0], p[1], 0)), false, 'centripetal');
  const pts = curve.getSpacedPoints(seg);
  const lens = [0];
  for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + pts[i].distanceTo(pts[i - 1]));
  const L = lens[lens.length - 1];
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    const p = pts[i];
    const t = curve.getTangentAt(i / seg);
    const n = new THREE.Vector3(-t.y, t.x, 0); // in-plane normal
    const env = Math.sin(Math.PI * i / seg);
    for (let j = 0; j <= zSeg; j++) {
      const v = j / zSeg;
      const z = z0 + (z1 - z0) * v;
      let off = wave * env * Math.sin(v * Math.PI * waveFreq + lens[i] * 2.3) * Math.sin(Math.PI * v + 0.4);
      off += edgeCurl * (Math.pow(Math.abs(v - 0.5) * 2, 6));
      pos.push(p.x + n.x * off, p.y + n.y * off, z);
      uv.push(lens[i] / tile, (z - z0) / tile);
    }
  }
  const W = zSeg + 1;
  for (let i = 0; i < seg; i++) for (let j = 0; j < zSeg; j++) {
    const a = i * W + j, b = a + 1, c = a + W, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.userData.length = L;
  if (thickness > 0) {
    // second offset layer gives the quilted panel visible thickness at the edges
    const g = new THREE.Group(); g.add(m);
    const back = m.clone(); back.position.y -= thickness; g.add(back);
    return g;
  }
  return m;
}

/** Flat decal quad. normal axis: 'x+','x-','z+','z-','y+'. */
export function decal(mat, w, h, x, y, z, face = 'z+') {
  const g = cached(`pl${w},${h}`, () => new THREE.PlaneGeometry(w, h));
  const m = new THREE.Mesh(g, mat);
  m.position.set(x, y, z);
  const rot = { 'z+': [0, 0, 0], 'z-': [0, Math.PI, 0], 'x+': [0, Math.PI / 2, 0], 'x-': [0, -Math.PI / 2, 0], 'y+': [-Math.PI / 2, 0, 0] }[face];
  m.rotation.set(...rot);
  return m;
}

/** Hex socket cap screw head along an axis. */
export function bolt(M, x, y, z, axis = 'x', r = 0.007) {
  const g = cached(`bolt${r}`, () => new THREE.CylinderGeometry(r, r, r * 0.9, 6));
  const m = new THREE.Mesh(g, M.steel);
  m.position.set(x, y, z);
  if (axis === 'x') m.rotation.z = Math.PI / 2;
  if (axis === 'z') m.rotation.x = Math.PI / 2;
  return m;
}

/** Extruded plate from a 2D shape (in local XY) with thickness along Z. */
export function plate(shapePts, thick, mat, holes = []) {
  const s = new THREE.Shape(shapePts.map(p => new THREE.Vector2(p[0], p[1])));
  holes.forEach(([hx, hy, hr]) => { const h = new THREE.Path(); h.absarc(hx, hy, hr, 0, Math.PI * 2, true); s.holes.push(h); });
  const g = new THREE.ExtrudeGeometry(s, { depth: thick, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 2, curveSegments: 24 });
  g.translate(0, 0, -thick / 2);
  return new THREE.Mesh(g, mat);
}

/** Rounded-rectangle profile points (for plates). */
export function roundRect(w, h, r, cx = 0, cy = 0) {
  const pts = [];
  const corners = [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, Math.PI / 2], [-w / 2 + r, -h / 2 + r, Math.PI], [w / 2 - r, -h / 2 + r, 1.5 * Math.PI]];
  corners.forEach(([x, y, a0]) => { for (let i = 0; i <= 6; i++) { const a = a0 + i / 6 * Math.PI / 2; pts.push([cx + x + Math.cos(a) * r, cy + y + Math.sin(a) * r]); } });
  return pts;
}

/**
 * Two-sided quilted web: grey honeycomb ticking on the upper face (back faces of
 * the ribbon when the path runs +X) and white non-woven backing underneath.
 */
export function quiltRibbon(points, z0, z1, M, opts = {}) {
  const white = ribbon(points, z0, z1, M.quiltWhite, opts);
  const gray = new THREE.Mesh(white.geometry, M.quiltGray);
  const g = new THREE.Group();
  g.add(white, gray);
  return g;
}

/** Signal tower light: stacked lens on a chrome stem. */
export function towerLight(M, lensMat, x, y, z, h = 0.22) {
  const g = new THREE.Group();
  g.add(cylY(0.012, 0.12, M.chrome, x, y + 0.06, z, 12));
  g.add(cylY(0.03, 0.02, M.darkGray, x, y + 0.125, z, 20));
  g.add(cylY(0.026, h, lensMat, x, y + 0.135 + h / 2, z, 20));
  g.add(cylY(0.03, 0.02, M.darkGray, x, y + 0.145 + h, z, 20));
  return g;
}
