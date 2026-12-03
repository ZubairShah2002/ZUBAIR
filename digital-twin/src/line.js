// Inter-machine equipment: overhead transfer/festoon frame, quilted web path,
// off-cut pile, and the factory floor.
import * as THREE from 'three';
import { boxMM, sqTube, rodAB, cylZ, cylY, roller, ribbon } from './geo.js';

export const CUTTER_X = 5.0; // world X of the cutter's infeed

export function buildTransfer(M, reg) {
  const root = new THREE.Group();
  const anim = { rollers: [] };
  const PX = [1.15, 2.85, 4.55], ZL = -1.85, ZR = 1.85, H = 2.86, S = 0.06;

  const frame = new THREE.Group();
  PX.forEach(x => {
    [ZL, ZR].forEach(z => {
      frame.add(sqTube([x, 0, z], [x, H, z], S, M.frameWhite));
      frame.add(boxMM(x - 0.08, 0, z - 0.08, x + 0.08, 0.012, z + 0.08, M.frameWhite, 0.003));
      frame.add(cylY(0.006, 0.03, M.steel, x + 0.05, 0.02, z + 0.05, 8));
      // diagonal knee brace
      frame.add(sqTube([x, H - 0.4, z], [x + (x < 4 ? 0.35 : -0.35), H - 0.03, z], 0.04, M.frameWhite));
    });
    frame.add(sqTube([x, H, ZL], [x, H, ZR], S, M.frameWhite));
    const rl = roller(M, { r: 0.05, len: ZR - ZL - 0.16, x, y: H + 0.09, z: 0 });
    frame.add(rl); anim.rollers.push(rl);
    [ZL + 0.06, ZR - 0.06].forEach(z => frame.add(boxMM(x - 0.07, H + 0.02, z - 0.015, x + 0.07, H + 0.16, z + 0.015, M.frameWhite, 0.006)));
  });
  [ZL, ZR].forEach(z => frame.add(sqTube([PX[0], H, z], [PX[2], H, z], S, M.frameWhite)));
  // rails continuing to the cutter's top frame
  [ZL + 0.25, ZR - 0.25].forEach(z => frame.add(sqTube([PX[2], H - 0.5, z], [CUTTER_X + 0.02, 2.0, z], 0.05, M.frameWhite)));
  // LED batten under the frame (lit tube visible in photo 2)
  frame.add(rodAB([PX[0] + 0.1, H - 0.08, 0], [PX[2] - 0.1, H - 0.08, 0], 0.018, M.ledTube, 16));
  frame.add(sqTube([PX[0], H - 0.04, 0], [PX[2], H - 0.04, 0], 0.03, M.frameWhite));
  [PX[0], PX[1], PX[2]].forEach(x => frame.add(sqTube([x, H - 0.04, ZL], [x, H - 0.04, ZR], 0.03, M.frameWhite)));
  // electrical box & red cable on post (seen in photo 2)
  frame.add(boxMM(PX[1] + 0.03, 1.2, ZL - 0.08, PX[1] + 0.2, 1.42, ZL + 0.06, M.frameWhite, 0.01));
  root.add(frame);
  reg(frame, 'Overhead Transfer & Festoon Frame', 'Square-tube portal frames carrying idler rollers at 2.9 m. The quilted web is lifted over the aisle, forms a hanging festoon loop as a buffer between quilting and cutting, then runs down into the HY-FQ-2.');

  // quilted web path from quilter output to cutter gantry
  const web = ribbon([
    [0.62, 1.36], [0.82, 1.72], [1.0, 2.45], [1.1, 2.93], [1.25, 2.97],
    [1.45, 2.55], [1.58, 1.7], [1.78, 1.12], [2.1, 0.98], [2.42, 1.15], [2.62, 1.75], [2.76, 2.6], [2.86, 2.98],
    [3.3, 2.95], [3.7, 2.9], [4.1, 2.94], [4.55, 2.98], [4.72, 2.8], [4.9, 2.35], [4.98, 2.1], [5.06, 2.06], [5.17, 1.92],
    [5.2, 1.55], [5.22, 1.05], [5.32, 0.885], [5.7, 0.875], [6.08, 0.875],
  ], -1.45, 1.45, M.quilted, { seg: 420, zSeg: 70, tile: 0.75, wave: 0.035, waveFreq: 5 });
  root.add(web);
  reg(web, 'Quilted Panel Web', 'Continuous quilted ticking (top fabric + batting + backing stitched together) travelling from the quilting machine, through the overhead festoon buffer, into the cutter.');

  return { root, anim };
}

/** Pile of quilted off-cuts beside the cutter (present in all three photos). */
export function buildPile(M, reg) {
  const g = new THREE.Group();
  let s = 99; const R = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const cx = 6.55, cz = 2.3;
  for (let i = 0; i < 40; i++) {
    const pts = [];
    const n = 6 + Math.floor(R() * 4);
    let x = (R() - 0.5) * 0.9, y = 0.02;
    const maxH = 1.05 * (1 - Math.min(1, Math.abs(x) / 0.7));
    for (let k = 0; k < n; k++) {
      pts.push([x, y]);
      x += (R() - 0.3) * 0.28;
      y = Math.max(0.02, Math.min(0.08 + maxH, y + (R() - 0.45) * 0.35));
    }
    const w = 0.22 + R() * 0.25;
    const strip = ribbon(pts, -w / 2, w / 2, M.quilted, { seg: 60, zSeg: 10, tile: 0.5, wave: 0.04, waveFreq: 2 });
    const holder = new THREE.Group();
    holder.add(strip);
    holder.rotation.set((R() - 0.5) * 0.5, R() * Math.PI * 2, (R() - 0.5) * 0.3);
    const rr = Math.sqrt(R()) * 0.6;
    const a = R() * Math.PI * 2;
    holder.position.set(cx + Math.cos(a) * rr * 0.8, 0, cz + Math.sin(a) * rr);
    g.add(holder);
  }
  // a couple of fat folded bundles to give the mound volume
  for (let i = 0; i < 9; i++) {
    const geo = new THREE.SphereGeometry(0.3 + R() * 0.16, 40, 24);
    const p = geo.attributes.position;
    for (let k = 0; k < p.count; k++) {
      const vx = p.getX(k), vy = p.getY(k), vz = p.getZ(k);
      const n = 1 + 0.18 * Math.sin(vx * 17 + i) * Math.sin(vz * 13) + 0.1 * Math.sin(vy * 23 + vx * 9);
      p.setXYZ(k, vx * n * 1.2, Math.max(-0.05, vy * n * 0.8), vz * n);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, M.quilted);
    const rr2 = R(); m.position.set(cx + (R() - 0.5) * 0.8 * (1 - rr2 * 0.5), 0.12 + rr2 * 0.5, cz + (R() - 0.5) * 1.0 * (1 - rr2 * 0.5));
    m.rotation.y = R() * 3;
    g.add(m);
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  reg(g, 'Quilted Off-cut Pile', 'Trimmed selvedge and start-up off-cuts collected beside the cutter for recycling.');
  return g;
}

export function buildFloor(M) {
  const g = new THREE.Group();
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(72, 44), M.floor);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(6, 0, 6);
  floor.material.map.repeat.set(12, 7.3);
  floor.material.roughnessMap.repeat.set(12, 7.3);
  floor.receiveShadow = true;
  g.add(floor);
  return g;
}

/**
 * Factory hall shell matching the photos: grey profiled-sheet walls with tall
 * vertical translucent light strips, steel portal frames (dark grey rafters),
 * red-painted sprinkler pipes and round high-bay LED lamps.
 */
export function buildHall(M) {
  const g = new THREE.Group();
  const L = 72, W = 44, EAVE = 9.5, RIDGE = 12.0, X0 = -30, Z0 = -16;
  const cx = X0 + L / 2, cz = Z0 + W / 2;

  // profiled wall cladding texture
  const c = document.createElement('canvas'); c.width = 256; c.height = 16;
  const ctx = c.getContext('2d');
  for (let x = 0; x < 256; x++) { const v = 150 + 40 * Math.sin(x / 256 * Math.PI * 16) ** 7; ctx.fillStyle = `rgb(${v},${v + 3},${v + 6})`; ctx.fillRect(x, 0, 1, 16); }
  const wt = new THREE.CanvasTexture(c); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.colorSpace = THREE.SRGBColorSpace;
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xb4b9be, map: wt, roughness: 0.6, metalness: 0.3, side: THREE.DoubleSide });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0xa2a6ab, map: wt.clone(), roughness: 0.5, metalness: 0.4, side: THREE.DoubleSide });
  roofMat.map.repeat.set(30, 1);
  const steel = new THREE.MeshStandardMaterial({ color: 0x3f4347, roughness: 0.55, metalness: 0.5 });
  const red = new THREE.MeshStandardMaterial({ color: 0x9c2a2a, roughness: 0.5, metalness: 0.3 });
  const glow = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xf4f8ff, emissiveIntensity: 1.25 });

  const wall = (w, h, x, y, z, ry, rep) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallMat.clone());
    m.material.map = wt.clone(); m.material.map.repeat.set(rep, 1); m.material.map.needsUpdate = true;
    m.position.set(x, y, z); m.rotation.y = ry; g.add(m); return m;
  };
  wall(L, EAVE, cx, EAVE / 2, Z0, 0, L / 1.0);
  wall(L, EAVE, cx, EAVE / 2, Z0 + W, Math.PI, L / 1.0);
  wall(W, EAVE, X0, EAVE / 2, cz, Math.PI / 2, W);
  wall(W, EAVE, X0 + L, EAVE / 2, cz, -Math.PI / 2, W);
  // vertical light strips on long walls (bright slots seen in every photo)
  for (let x = X0 + 4; x < X0 + L; x += 6) {
    [Z0 + 0.05, Z0 + W - 0.05].forEach(z => {
      const s = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 5.2), glow);
      s.position.set(x, 4.6, z); s.rotation.y = z < cz ? 0 : Math.PI; g.add(s);
    });
  }
  // gable roof
  const half = W / 2, slope = Math.hypot(half, RIDGE - EAVE), ang = Math.atan2(RIDGE - EAVE, half);
  [-1, 1].forEach(sd => {
    const r = new THREE.Mesh(new THREE.PlaneGeometry(L, slope), roofMat);
    r.position.set(cx, (EAVE + RIDGE) / 2, cz + sd * half / 2);
    r.rotation.x = sd > 0 ? Math.PI / 2 + ang : Math.PI / 2 - ang;
    g.add(r);
    // roof skylight strips
    for (let x = X0 + 3; x < X0 + L; x += 4.5) {
      const sk = new THREE.Mesh(new THREE.PlaneGeometry(1.0, slope * 0.8), glow);
      sk.position.copy(r.position).add(new THREE.Vector3(x - cx, -0.05, 0));
      sk.rotation.copy(r.rotation); g.add(sk);
    }
  });
  // portal frames + purlins + bracing
  const beam = (a, b, s, mat) => { const m = sqTube(a, b, s, mat); m.castShadow = false; g.add(m); };
  for (let x = X0 + 6; x < X0 + L; x += 8) {
    [Z0 + 0.3, Z0 + W - 0.3].forEach(z => beam([x, 0, z], [x, EAVE, z], 0.4, steel));
    beam([x, EAVE - 0.3, Z0 + 0.3], [x, RIDGE - 0.35, cz], 0.5, steel);
    beam([x, EAVE - 0.3, Z0 + W - 0.3], [x, RIDGE - 0.35, cz], 0.5, steel);
    // X-bracing rods in roof bays
    if (x + 8 < X0 + L) {
      beam([x, EAVE, Z0 + 3], [x + 8, RIDGE - 0.6, cz - 3], 0.04, steel);
      beam([x + 8, EAVE, Z0 + 3], [x, RIDGE - 0.6, cz - 3], 0.04, steel);
      beam([x, EAVE, Z0 + W - 3], [x + 8, RIDGE - 0.6, cz + 3], 0.04, steel);
      beam([x + 8, EAVE, Z0 + W - 3], [x, RIDGE - 0.6, cz + 3], 0.04, steel);
    }
  }
  for (let t = 0.02; t < 1; t += 0.085) {
    [-1, 1].forEach(sd => {
      const z = cz + sd * (half * (1 - t));
      const y = EAVE + (RIDGE - EAVE) * t - 0.45;
      beam([X0, y, z], [X0 + L, y, z], 0.12, steel);
    });
  }
  // red sprinkler mains
  [-6, 6].forEach(dz => {
    const y = EAVE + (RIDGE - EAVE) * (1 - Math.abs(dz) / half) - 1.0;
    beam([X0, y, cz + dz], [X0 + L, y, cz + dz], 0.12, red);
  });
  beam([X0, EAVE - 1.2, Z0 + 4], [X0 + L, EAVE - 1.2, Z0 + 4], 0.1, red);
  // high-bay lamps
  const lampG = new THREE.CylinderGeometry(0.25, 0.32, 0.18, 24);
  const lampFace = new THREE.CircleGeometry(0.28, 24);
  for (let x = X0 + 4; x < X0 + L; x += 6) {
    for (let z = Z0 + 6; z < Z0 + W - 4; z += 7) {
      const y = EAVE + (RIDGE - EAVE) * (1 - Math.abs(z - cz) / half) - 1.6;
      const l = new THREE.Mesh(lampG, steel); l.position.set(x, y, z); g.add(l);
      const f = new THREE.Mesh(lampFace, glow); f.rotation.x = Math.PI / 2; f.position.set(x, y - 0.095, z); g.add(f);
      beam([x, y, z], [x, y + 1.2, z], 0.01, steel);
    }
  }
  return g;
}
