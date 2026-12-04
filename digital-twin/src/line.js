// Inter-machine equipment: overhead festoon frame across the aisle, quilted web path,
// off-cut pile, factory floor and hall.
import * as THREE from 'three';
import { boxMM, sqTube, rodAB, cylZ, cylY, cylX, roller, ribbon, quiltRibbon } from './geo.js';

export const CUTTER_X = 3.45; // world X of the cutter's infeed nose (aisle ≈ 1.9 m, ref04)

export function buildTransfer(M, reg) {
  const root = new THREE.Group();
  const anim = { rollers: [] };
  const XA = 1.22, XC = 2.95, ZL = -1.88, ZR = 1.88, H = 2.72;

  const frame = new THREE.Group();
  // posts
  [XA, XC].forEach(x => [ZL, ZR].forEach(z => {
    frame.add(sqTube([x, 0, z], [x, H, z], 0.07, M.frameWhite));
    frame.add(boxMM(x - 0.09, 0, z - 0.09, x + 0.09, 0.012, z + 0.09, M.frameWhite, 0.003));
    frame.add(cylY(0.03, 0.02, M.darkGray, x, 0.02, z, 16));
  }));
  // white box beams along the aisle with LED strip underneath (ref03/ref04)
  [ZL, ZR].forEach(z => {
    frame.add(boxMM(XA - 0.25, H, z - 0.08, XC + 0.15, H + 0.2, z + 0.08, M.frameWhite, 0.02));
    frame.add(boxMM(XA - 0.2, H - 0.012, z - 0.012, XC + 0.1, H, z + 0.012, M.ledTube, 0.002));
  });
  // wide box beam across the aisle on the cutter side (the big white beam in ref04)
  frame.add(boxMM(XC - 0.1, H, ZL - 0.08, XC + 0.15, H + 0.24, ZR + 0.08, M.frameWhite, 0.02));
  frame.add(boxMM(XC - 0.05, H - 0.012, ZL, XC + 0.1, H, ZR, M.ledTube, 0.002));
  frame.add(boxMM(XA - 0.08, H, ZL, XA + 0.08, H + 0.16, ZR, M.frameWhite, 0.015));
  // aluminium rollers on round bearing plates
  [[XA + 0.05, H + 0.32], [2.05, H + 0.36], [XC - 0.12, H + 0.32]].forEach(([x, y]) => {
    const rl = roller(M, { r: 0.045, len: ZR - ZL - 0.2, x, y, shell: M.alu });
    frame.add(rl); anim.rollers.push(rl);
    [ZL + 0.03, ZR - 0.03].forEach(z => {
      frame.add(cylZ(0.1, 0.012, M.frameWhite, x, y, z, 32));
      frame.add(boxMM(x - 0.05, H + 0.2, z - 0.01, x + 0.05, y, z + 0.01, M.frameWhite, 0.004));
    });
  });
  // low return frame with bottom roller in front of the cutter (ref03)
  const LX0 = XC - 0.05, LX1 = CUTTER_X - 0.62, LH = 0.78;
  [ZL + 0.2, ZR - 0.2].forEach(z => {
    frame.add(sqTube([LX0, 0, z], [LX0, LH, z], 0.05, M.frameWhite));
    frame.add(sqTube([LX1, 0, z], [LX1, LH, z], 0.05, M.frameWhite));
    frame.add(sqTube([LX0, LH, z], [LX1, LH, z], 0.05, M.frameWhite));
    frame.add(sqTube([LX0, 0.05, z], [LX1, 0.05, z], 0.05, M.frameWhite));
    frame.add(boxMM(LX1 - 0.04, LH - 0.03, z - 0.05, LX1 + 0.06, LH + 0.07, z + 0.05, M.black, 0.01));
  });
  const lr = roller(M, { r: 0.05, len: ZR - ZL - 0.5, x: LX1, y: LH + 0.02, shell: M.frameWhite }); frame.add(lr); anim.rollers.push(lr);
  // red air blow-gun & blue hose on the cutter-side post (ref03, ref04)
  {
    const x = XC + 0.05, z = ZL + 0.06;
    frame.add(rodAB([x, 0.05, z], [x, 2.6, z], 0.008, M.blueHose, 8));
    frame.add(rodAB([x + 0.02, 0.05, z], [x + 0.02, 2.6, z], 0.008, M.black, 8));
    const gun = new THREE.Group();
    gun.add(boxMM(0, 0, -0.015, 0.05, 0.12, 0.015, M.estop, 0.01));
    gun.add(rodAB([0.02, 0.1, 0], [0.2, 0.13, 0], 0.008, M.estop, 10));
    gun.position.set(x + 0.04, 0.95, z); frame.add(gun);
  }
  root.add(frame);
  reg(frame, 'Overhead Festoon Frame', 'White square-post frame bridging the aisle between quilter and cutter: box beams with LED light strips, aluminium idlers on round bearing plates, and a low return frame that guides the web up onto the cutter table.');

  // quilted web: up over the black take-off rollers, across the aisle, down into the festoon,
  // round the low roller and over the cutter nose onto the table
  const T = 0.96 + 0.005;
  const web = quiltRibbon([
    [0.45, 1.278], [0.68, 1.33], [0.84, 1.55], [0.93, 1.85], [0.92, 2.05], [0.82, 2.17], [0.7, 2.27], [0.85, 2.55],
    [XA + 0.05, H + 0.37], [1.65, H + 0.36], [2.05, H + 0.41], [2.45, H + 0.36], [XC - 0.12, H + 0.37],
    [XC - 0.02, H + 0.1], [XC - 0.02, 2.0], [XC + 0.02, 1.3], [LX1 - 0.1, LH - 0.05], [LX1, LH - 0.035],
    [LX1 + 0.1, LH + 0.02], [CUTTER_X - 0.28, T - 0.12], [CUTTER_X - 0.11, T - 0.02], [CUTTER_X + 0.05, T + 0.01],
    [CUTTER_X + 0.5, T + 0.02], [CUTTER_X + 1.17, T + 0.005],
  ], -1.45, 1.45, M, { seg: 460, zSeg: 70, tile: 0.7, wave: 0.03, waveFreq: 5 });
  root.add(web);
  reg(web, 'Quilted Panel Web', 'Continuous quilted web: grey honeycomb-stitched ticking on top, white non-woven backing underneath. It runs from the quilting machine over the festoon frame into the cutter.');

  return { root, anim };
}

/** Pile of quilted selvedge off-cuts beside the cutter (ref03, ref06, photo3). */
export function buildPile(M, reg) {
  const g = new THREE.Group();
  let s = 99; const R = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const cx = CUTTER_X + 2.4, cz = -2.75;
  for (let i = 0; i < 46; i++) {
    const pts = [];
    const n = 6 + Math.floor(R() * 5);
    let x = (R() - 0.5) * 1.2, y = 0.02;
    const maxH = 0.75 * (1 - Math.min(1, Math.abs(x) / 0.8));
    for (let k = 0; k < n; k++) {
      pts.push([x, y]);
      x += (R() - 0.3) * 0.3;
      y = Math.max(0.02, Math.min(0.06 + maxH, y + (R() - 0.45) * 0.3));
    }
    const w = 0.12 + R() * 0.16;
    const strip = quiltRibbon(pts, -w / 2, w / 2, M, { seg: 60, zSeg: 6, tile: 0.5, wave: 0.03, waveFreq: 2 });
    const holder = new THREE.Group();
    holder.add(strip);
    holder.rotation.set((R() - 0.5) * 0.6, R() * Math.PI * 2, (R() - 0.5) * 0.3);
    const rr = Math.sqrt(R()) * 0.7, a = R() * Math.PI * 2;
    holder.position.set(cx + Math.cos(a) * rr, 0, cz + Math.sin(a) * rr * 0.7);
    g.add(holder);
  }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  reg(g, 'Selvedge Off-cut Pile', 'Trimmed selvedge strips (grey ticking with white backing) from the edging head, collected beside the cutter for recycling.');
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
