// Multi-needle chain-stitch quilting machine ("Auto Quilting & Interlock #01").
// Reference photos: ref01/ref02 (feed side), ref04/ref09 (output side), photo1.
// Local frame: fabric travels +X (feed side -X, output +X), width along Z,
// operator / console end at -Z, Y up, metres.
import * as THREE from 'three';
import { rbox, boxMM, sqTube, rodAB, cylZ, cylY, cylX, roller, ribbon, quiltRibbon, decal, plate, towerLight } from './geo.js';

export function buildQuilter(M, reg) {
  const root = new THREE.Group();
  root.name = 'Multi-Needle Quilting Machine';
  const anim = { rollers: [], needles: [] };

  const SPAN0 = -1.62, SPAN1 = 1.62, SPAN = SPAN1 - SPAN0;

  /* ------------------------------ End housings (both ends) ------------------------------ */
  // Each end: rounded lower tower on red anti-vibration mounts + upper "camera" box carrying
  // a dark round control plate with blue reset and red E-stop (ref02, photo1).
  function endHousing(z0, z1, side) {
    const g = new THREE.Group();
    const X0 = -0.62, X1 = 0.74, zi = side < 0 ? z1 : z0, zo = side < 0 ? z0 : z1;
    g.add(boxMM(X0 + 0.04, 0.0, z0 + 0.04, X1 - 0.04, 0.12, z1 - 0.04, M.creamPaint, 0.01));
    g.add(boxMM(X0, 0.12, z0, X1, 1.5, z1, M.whitePaint, 0.05));
    // upper box, proud of the feed face
    g.add(boxMM(X0 - 0.05, 1.5, z0 + 0.02, X1 - 0.18, 1.98, z1 - 0.02, M.whitePaint, 0.045));
    g.add(boxMM(X0 - 0.04, 1.975, z0 + 0.03, X1 - 0.19, 1.99, z1 - 0.03, M.creamPaint, 0.006));
    const fx = X0 - 0.051, zc = (z0 + z1) / 2;
    // hinged inspection flap on the upper box with lift latches
    g.add(boxMM(fx - 0.004, 1.58, zc - 0.25, fx, 1.92, zc + 0.25, M.frameWhite, 0.01));
    [zc - 0.18, zc + 0.18].forEach(z => g.add(boxMM(fx - 0.02, 1.56, z - 0.02, fx - 0.004, 1.6, z + 0.02, M.steel, 0.003)));
    // round control plate: dark rounded "face" with blue reset + red E-stop
    const face = cylX(0.085, 0.012, M.darkGray, fx - 0.01, 1.76, zc, 40); face.scale.set(1, 0.8, 1.25); g.add(face);
    g.add(cylX(0.02, 0.03, M.blueParts, fx - 0.025, 1.79, zc - 0.04, 20));
    g.add(cylX(0.028, 0.035, M.estop, fx - 0.03, 1.79, zc + 0.04, 24));
    g.add(boxMM(fx - 0.02, 1.665, zc - 0.03, fx - 0.012, 1.69, zc + 0.03, M.yellow, 0.002));
    // yellow labels
    g.add(decal(M.warning, 0.06, 0.075, fx - 0.002, 1.66, zc + 0.3, 'x-'));
    g.add(decal(M.warning, 0.06, 0.075, X1 - 0.18 + 0.002, 1.74, zc, 'x+'));
    // feed-face lower panel & service door
    g.add(boxMM(X0 - 0.006, 0.22, z0 + 0.08, X0, 1.42, z1 - 0.08, M.frameWhite, 0.02));
    g.add(boxMM(X0 - 0.014, 0.66, zo + (side < 0 ? 0.1 : -0.13), X0 - 0.004, 0.86, zo + (side < 0 ? 0.13 : -0.1), M.steel, 0.004));
    // outer side door (large, with black latch as in ref03 foreground)
    const sz = side < 0 ? z0 - 0.008 : z1;
    g.add(boxMM(X0 + 0.12, 0.24, sz, X1 - 0.1, 1.4, sz + 0.008, M.frameWhite, 0.02));
    g.add(boxMM(X1 - 0.2, 0.78, side < 0 ? z0 - 0.03 : z1 + 0.008, X1 - 0.16, 0.98, side < 0 ? z0 - 0.008 : z1 + 0.03, M.black, 0.004));
    // red levelling mounts
    [[X0 + 0.1, z0 + 0.1], [X1 - 0.1, z0 + 0.1], [X0 + 0.1, z1 - 0.1], [X1 - 0.1, z1 - 0.1]].forEach(([x, z]) => {
      g.add(boxMM(x - 0.11, 0.0, z - 0.08, x + 0.11, 0.075, z + 0.08, M.redMount, 0.01));
      g.add(cylY(0.018, 0.06, M.steel, x, 0.1, z, 12));
    });
    return g;
  }

  const headL = endHousing(-2.42, -1.66, -1);
  {
    // black bellows guard on the feed face, next to the rollers (ref02)
    for (let i = 0; i < 24; i++) headL.add(boxMM(-0.69, 0.5 + i * 0.038, -1.92, -0.63, 0.5 + i * 0.038 + 0.032, -1.68, M.black, 0.006));
    // grey operator panel on the output face (ref09): reset, stop, E-stop on yellow ring, selector
    const px = 0.745;
    headL.add(boxMM(px, 0.78, -2.32, px + 0.012, 1.0, -1.76, M.anthracite, 0.006));
    headL.add(cylX(0.012, 0.02, M.black, px + 0.02, 0.9, -2.22, 16));
    headL.add(cylX(0.014, 0.025, M.estop, px + 0.02, 0.9, -2.12, 16));
    headL.add(cylX(0.04, 0.008, M.yellow, px + 0.016, 0.89, -1.98, 32));
    headL.add(cylX(0.026, 0.035, M.estop, px + 0.03, 0.89, -1.98, 24));
    headL.add(cylX(0.012, 0.03, M.black, px + 0.02, 0.9, -1.84, 16));
    // door with vertical latch above it & cable slot below
    headL.add(boxMM(px, 1.05, -2.3, px + 0.008, 1.45, -1.8, M.frameWhite, 0.01));
    headL.add(boxMM(px + 0.008, 1.2, -1.86, px + 0.02, 1.34, -1.83, M.black, 0.003));
    headL.add(boxMM(px, 0.3, -2.2, px + 0.006, 0.42, -1.9, M.black, 0.004));
  }
  root.add(headL);
  reg(headL, 'Head-End Drive Housing (operator end)',
    'Main servo/crank housing on the operator end. Black bellows on the feed face, upper box with blue reset and red E-stop, grey operator panel with E-stop on the output face; red anti-vibration levelling mounts.');

  const headR = endHousing(1.66, 2.42, 1);
  root.add(headR);
  reg(headR, 'Tail-End Housing', 'Opposite end housing carrying the far end of the needle beam, bed and roller shafts, with its own upper control box and E-stop.');

  /* ------------------------------- Base & bed rails -------------------------------- */
  const base = new THREE.Group();
  base.add(boxMM(-0.42, 0.12, -1.66, 0.3, 0.46, 1.66, M.whitePaint, 0.03));
  base.add(rodAB([-0.52, 0.62, -1.66], [-0.52, 0.62, 1.66], 0.03, M.frameWhite));
  base.add(boxMM(-0.36, 1.16, SPAN0 - 0.02, 0.44, 1.27, SPAN1 + 0.02, M.black, 0.01));
  base.add(boxMM(-0.38, 1.255, SPAN0, 0.46, 1.275, SPAN1, M.steel, 0.003));
  base.add(boxMM(-0.2, 0.98, SPAN0, 0.3, 1.16, SPAN1, M.whitePaint, 0.02));
  // looper row with blue looper holders on the output side (ref09)
  for (let i = 0; i < 30; i++) {
    const z = SPAN0 + 0.06 + i * (SPAN - 0.12) / 29;
    base.add(boxMM(0.3, 1.03, z - 0.012, 0.4, 1.1, z + 0.012, M.steel, 0.003));
    base.add(boxMM(0.36, 1.05, z - 0.01, 0.42, 1.075, z + 0.01, M.blueParts, 0.002));
  }
  base.add(rodAB([0.38, 1.14, SPAN0], [0.38, 1.14, SPAN1], 0.014, M.steel));
  [-1.1, -0.3, 0.5, 1.3].forEach(z => base.add(cylZ(0.03, 0.05, M.steel, 0.38, 1.14, z, 20)));
  root.add(base);
  reg(base, 'Base Beam, Needle Bed & Loopers', 'Box-section base beam tying both end frames, black needle bed with needle plates, and the chain-stitch looper row (blue holders) on the output side.');

  /* --------------------------- Bobbin/thread-cone baskets ------------------------- */
  const bask = new THREE.Group();
  {
    // perforated angle-iron basket frame under the bed on the output side (ref09, ref04)
    const X0 = 0.32, X1 = 0.92, levels = [0.08, 0.32, 0.56, 0.8];
    levels.forEach(y => {
      [X0, X1].forEach(x => bask.add(boxMM(x - 0.015, y - 0.015, SPAN0, x + 0.015, y + 0.015, SPAN1, M.perforated, 0.002)));
    });
    for (let z = SPAN0; z <= SPAN1 + 0.01; z += SPAN / 6) {
      [X0, X1].forEach(x => bask.add(boxMM(x - 0.015, 0.0, z - 0.015, x + 0.015, 0.95, z + 0.015, M.perforated, 0.002)));
      bask.add(boxMM(X0, 0.065, z - 0.012, X1, 0.095, z + 0.012, M.perforated, 0.002));
    }
    // perforation dots along the front bars
    const holeG = new THREE.CircleGeometry(0.004, 8);
    const holes = new THREE.InstancedMesh(holeG, M.darkGray, 4 * 80);
    const m4 = new THREE.Matrix4(); let n = 0;
    levels.forEach(y => { for (let k = 0; k < 80; k++) { m4.makeRotationY(Math.PI / 2); m4.setPosition(X1 + 0.016, y, SPAN0 + 0.02 + k * SPAN / 80); holes.setMatrixAt(n++, m4); } });
    bask.add(holes);
    // white thread cones lying horizontally, pointing to the loopers
    const coneG = new THREE.CylinderGeometry(0.03, 0.055, 0.15, 20); coneG.rotateZ(Math.PI / 2);
    const coneTip = new THREE.CylinderGeometry(0.012, 0.012, 0.03, 10); coneTip.rotateZ(Math.PI / 2);
    const perRow = 24, rows = [0.15, 0.39, 0.63];
    const cones = new THREE.InstancedMesh(coneG, M.threadCone, perRow * rows.length * 2);
    const tips = new THREE.InstancedMesh(coneTip, M.black, perRow * rows.length * 2);
    let c = 0;
    rows.forEach((y, ri) => [0.5, 0.74].forEach(x => {
      for (let k = 0; k < perRow; k++) {
        const z = SPAN0 + 0.08 + k * (SPAN - 0.16) / (perRow - 1) + (ri % 2) * 0.03;
        m4.makeTranslation(x, y + 0.03, z); cones.setMatrixAt(c, m4);
        m4.makeTranslation(x - 0.09, y + 0.03, z); tips.setMatrixAt(c, m4); c++;
      }
    }));
    bask.add(cones, tips);
  }
  root.add(bask);
  reg(bask, 'Looper Thread-Cone Baskets', 'Perforated angle-iron baskets under the needle bed holding the looper (bottom) thread cones, one per needle, threaded up to the loopers.');

  /* ------------------------------- Needle beam / heads ----------------------------- */
  const nb = new THREE.Group();
  {
    nb.add(boxMM(-0.34, 1.52, SPAN0, 0.46, 1.9, SPAN1, M.whitePaint, 0.035));
    nb.add(boxMM(-0.3, 1.9, SPAN0 + 0.02, 0.4, 1.96, SPAN1 - 0.02, M.creamPaint, 0.01));
    for (let i = 0; i < 26; i++) {
      const z = SPAN0 + 0.06 + i * (SPAN - 0.12) / 25;
      nb.add(boxMM(-0.3, 1.96, z - 0.012, -0.12, 2.02, z + 0.012, M.frameWhite, 0.005));
      nb.add(cylZ(0.02, 0.03, M.darkGray, -0.22, 2.0, z, 16));
    }
    nb.add(rodAB([-0.22, 2.0, SPAN0], [-0.22, 2.0, SPAN1], 0.012, M.steel));
    // thread-guide comb with eyelets & bars
    const N = 23;
    for (let i = 0; i < N; i++) {
      const z = SPAN0 + 0.08 + i * (SPAN - 0.16) / (N - 1);
      nb.add(boxMM(-0.4, 1.62, z - 0.012, -0.34, 1.86, z + 0.012, M.frameWhite, 0.005));
      nb.add(cylX(0.008, 0.07, M.steel, -0.4, 1.83, z, 12));
    }
    nb.add(rodAB([-0.42, 1.8, SPAN0], [-0.42, 1.8, SPAN1], 0.01, M.steel));
    nb.add(rodAB([-0.42, 1.66, SPAN0], [-0.42, 1.66, SPAN1], 0.01, M.steel));
    // white presser-foot brackets (the white "teeth" under the beam in ref02)
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < N; i++) {
        const z = SPAN0 + 0.08 + i * (SPAN - 0.16) / (N - 1) + (row ? 0.07 : 0);
        if (z > SPAN1 - 0.04) continue;
        const x = row ? -0.18 : -0.37;
        const h = new THREE.Group();
        h.add(boxMM(x - 0.03, 1.4, z - 0.022, x + 0.03, 1.53, z + 0.022, row ? M.darkGray : M.frameWhite, 0.006));
        h.add(boxMM(x - 0.032, 1.48, z - 0.024, x + 0.032, 1.5, z + 0.024, M.black, 0.003));
        const bar = new THREE.Group();
        bar.add(rodAB([x, 1.3, z], [x, 1.42, z], 0.006, M.chrome, 12));
        bar.add(rodAB([x, 1.282, z], [x, 1.3, z], 0.0015, M.chrome, 6));
        bar.add(boxMM(x - 0.014, 1.34, z - 0.008, x + 0.014, 1.36, z + 0.008, M.steel, 0.002));
        h.add(bar);
        h.add(boxMM(x - 0.025, 1.278, z - 0.016, x + 0.025, 1.29, z + 0.016, M.black, 0.003));
        nb.add(h);
        anim.needles.push({ obj: bar, phase: (i * 0.37 + row) });
      }
    }
  }
  root.add(nb);
  reg(nb, 'Needle Beam & Sewing Heads', 'Full-width needle beam with two staggered rows of chain-stitch needle bars and presser feet, thread-guide comb, and top drive-shaft cover.');

  /* ----------------------------- Top canopy & needle-thread rack ------------------------- */
  const can = new THREE.Group();
  {
    const X0 = -1.25, X1 = 0.62, Z0 = -1.95, Z1 = 1.95, Y0 = 2.06, Y1 = 3.02;
    [[X0, Z0], [X0, Z1], [X1, Z0], [X1, Z1]].forEach(([x, z]) => can.add(sqTube([x, Y0 - 0.1, z], [x, Y1, z], 0.04, M.frameWhite)));
    [Y0, Y1].forEach(y => {
      [Z0, Z1].forEach(z => can.add(sqTube([X0, y, z], [X1, y, z], 0.04, M.frameWhite)));
      [X0, X1].forEach(x => can.add(sqTube([x, y, Z0], [x, y, Z1], 0.04, M.frameWhite)));
    });
    // thread rack: two rows of cones lying horizontally, ends facing the feed side (circles seen through the net in ref01)
    can.add(boxMM(-0.95, 2.2, Z0 + 0.1, -0.75, 2.23, Z1 - 0.1, M.frameWhite, 0.004));
    can.add(boxMM(-0.95, 2.52, Z0 + 0.1, -0.75, 2.55, Z1 - 0.1, M.frameWhite, 0.004));
    const coneG = new THREE.CylinderGeometry(0.035, 0.065, 0.17, 24); coneG.rotateZ(Math.PI / 2);
    const cones = new THREE.InstancedMesh(coneG, M.threadCone, 2 * 26);
    const m4 = new THREE.Matrix4(); let c = 0;
    [2.3, 2.62].forEach(y => { for (let k = 0; k < 26; k++) { m4.makeTranslation(-0.86, y, Z0 + 0.2 + k * (Z1 - Z0 - 0.4) / 25); cones.setMatrixAt(c++, m4); } });
    can.add(cones);
    // translucent dust net: top, front, back and ends
    const sheet = (w, h, x, y, z, ry, rx = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), M.sheet); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); can.add(m); };
    sheet(X1 - X0, Z1 - Z0, (X0 + X1) / 2, Y1 + 0.02, 0, 0, -Math.PI / 2);
    sheet(Z1 - Z0, Y1 - Y0, X0 - 0.02, (Y0 + Y1) / 2, 0, Math.PI / 2);
    sheet(Z1 - Z0, (Y1 - Y0) * 0.6, X1 + 0.02, Y1 - (Y1 - Y0) * 0.3, 0, Math.PI / 2);
    sheet(X1 - X0, Y1 - Y0, (X0 + X1) / 2, (Y0 + Y1) / 2, Z0 - 0.02, 0);
    sheet(X1 - X0, Y1 - Y0, (X0 + X1) / 2, (Y0 + Y1) / 2, Z1 + 0.02, 0);
    // solid white end board at the tail end (ref02)
    can.add(boxMM(X0 - 0.02, 2.1, Z1 - 0.5, X0 + 0.02, 2.98, Z1 - 0.02, M.frameWhite, 0.01));
  }
  root.add(can);
  reg(can, 'Top Canopy & Needle-Thread Rack', 'Square-tube canopy on top of the machine, wrapped in translucent dust net, housing the needle-thread cone rack that feeds the needle beam from above.');

  /* ------------------------------ Front feed roller set ---------------------------- */
  const feed = new THREE.Group();
  {
    const prof = [[0, 0], [0.18, 0], [0.62, 0.55], [0.7, 0.86], [0.66, 0.96], [0.42, 0.96], [0.0, 0.42]];
    [SPAN0 - 0.02, SPAN1 + 0.02].forEach(z => {
      const p = plate(prof, 0.025, M.frameWhite, [[0.5, 0.82, 0.03], [0.3, 0.68, 0.025], [0.12, 0.3, 0.025]]);
      p.rotation.y = Math.PI; p.position.set(-0.36, 0.52, z); feed.add(p);
      // round hub disc on bracket (large white disc in ref02)
      feed.add(cylZ(0.12, 0.02, M.frameWhite, -0.86, 1.25, z + (z < 0 ? -0.02 : 0.02), 40));
      feed.add(cylZ(0.025, 0.05, M.steel, -0.86, 1.25, z + (z < 0 ? -0.03 : 0.03), 16));
    });
    [{ r: 0.046, x: -0.48, y: 1.41 }, { r: 0.036, x: -0.64, y: 1.33 }, { r: 0.042, x: -1.02, y: 1.02 },
      { r: 0.05, x: -0.70, y: 0.93 }, { r: 0.036, x: -0.9, y: 0.74 }, { r: 0.04, x: -0.56, y: 0.7 }].forEach(o => {
      const rl = roller(M, { ...o, len: SPAN - 0.04, z: 0 }); feed.add(rl); anim.rollers.push(rl);
    });
    // long chrome guide bars
    feed.add(rodAB([-1.12, 1.06, SPAN0], [-1.12, 1.06, SPAN1 + 0.5], 0.022, M.chrome));
    feed.add(rodAB([-1.1, 0.96, SPAN0], [-1.1, 0.96, SPAN1 + 0.5], 0.018, M.chrome));
    feed.add(decal(M.warning, 0.05, 0.062, -0.98, 1.2, SPAN1 + 0.035, 'z+'));
  }
  root.add(feed);
  reg(feed, 'Front Feed & Tension Rollers', 'Polished chrome guide, spreader and tension rollers on shaped side brackets with large hub discs; they align ticking, wadding and backing before the needle zone.');

  /* --------------------------- Grey ticking (top fabric) rolls --------------------------- */
  const tick = new THREE.Group();
  {
    const L = SPAN - 0.18;
    const r1 = 0.16, r2 = 0.13;
    const a = cylZ(r1, L, M.ticking, -0.83, 1.25, 0, 64); tick.add(a);
    const b = cylZ(r2, L, M.ticking, -0.6, 1.56, 0, 64); tick.add(b);
    [[a, r1, -0.83, 1.25], [b, r2, -0.6, 1.56]].forEach(([m, r, x, y]) => [-1, 1].forEach(s => {
      const e = new THREE.Mesh(new THREE.CircleGeometry(r, 48), M.anthracite); e.position.set(x, y, s * L / 2); if (s < 0) e.rotation.y = Math.PI; tick.add(e);
      tick.add(cylZ(0.022, SPAN + 0.02, M.steel, x, y, 0, 16));
    }));
    tick.add(ribbon([[-0.83, 1.41], [-0.62, 1.38], [-0.48, 1.456], [-0.34, 1.29], [0.0, 1.278], [0.45, 1.278]], -L / 2, L / 2, M.ticking, { tile: 0.6, seg: 60, zSeg: 24 }));
    anim.rollers.push({ userData: { spin: a, spinR: r1 } }, { userData: { spin: b, spinR: r2 } });
  }
  root.add(tick);
  reg(tick, 'Grey Ticking Rolls (Top Fabric)', 'Grey mattress ticking rolls on quick-release shafts above the feed rollers. The ticking becomes the top face of the quilted panel.');

  /* ---------------------------- Lower backing feed & curtain -------------------------- */
  const low = new THREE.Group();
  {
    const r = 0.16, L = SPAN - 0.3;
    low.add(cylZ(r, L, M.batting, -0.3, 0.3, 0, 64));
    [-1, 1].forEach(s => { const e = new THREE.Mesh(new THREE.CircleGeometry(r, 64), M.rollEnd); e.position.set(-0.3, 0.3, s * L / 2); if (s < 0) e.rotation.y = Math.PI; low.add(e); });
    low.add(ribbon([[-1.02, 1.065], [-1.08, 0.8], [-1.0, 0.45], [-0.96, 0.22], [-0.82, 0.12], [-0.6, 0.16], [-0.48, 0.5], [-0.42, 0.9], [-0.33, 1.2], [0.2, 1.262]], SPAN0 + 0.12, SPAN1 - 0.12, M.batting, { tile: 0.7, wave: 0.03, waveFreq: 5, zSeg: 64 }));
  }
  root.add(low);
  reg(low, 'Backing Layer Feed', 'White non-woven backing roll in the machine base; the backing loops down in front of the bed and is drawn up under the needle plate.');

  /* ---------------------------- Output black-roller take-off ---------------------------- */
  const out = new THREE.Group();
  {
    const rlA = roller(M, { r: 0.075, len: SPAN + 0.1, x: 0.86, y: 2.02, shell: M.rubberRoll });
    const rlB = roller(M, { r: 0.065, len: SPAN + 0.1, x: 0.66, y: 2.2, shell: M.rubberRoll });
    const rlC = roller(M, { r: 0.06, len: SPAN + 0.1, x: 0.74, y: 1.78, shell: M.brownRoll });
    [rlA, rlB, rlC].forEach(r => { out.add(r); anim.rollers.push(r); });
    // white pivot arms with lightening holes at both ends (ref09)
    [SPAN0 - 0.13, SPAN1 + 0.13].forEach(z => {
      const arm = plate([[0, 0], [0.42, 0], [0.5, 0.62], [0.3, 0.7], [0.05, 0.3]], 0.05, M.frameWhite, [[0.3, 0.15, 0.025], [0.36, 0.3, 0.025], [0.4, 0.45, 0.025]]);
      arm.position.set(0.48, 1.55, z); out.add(arm);
    });
    // air cylinder on the arm
    out.add(rodAB([0.6, 1.3, SPAN0 - 0.2], [0.8, 1.6, SPAN0 - 0.2], 0.025, M.alu));
  }
  root.add(out);
  reg(out, 'Output Take-off Rollers', 'Black rubber-covered pull rollers and a brown friction roller on white pivot arms, lifting the quilted panel off the bed and up to the overhead festoon frame.');

  /* ------------------------------ Pattern control console --------------------------- */
  const con = new THREE.Group();
  {
    const x0 = -1.62, x1 = -1.06, z0 = -3.1, z1 = -2.58, H = 1.62;
    con.add(boxMM(x0 + 0.02, 0, z0 + 0.02, x1 - 0.02, 0.05, z1 - 0.02, M.darkGray, 0.005));
    con.add(boxMM(x0, 0.05, z0, x1, H, z1, M.machineGray, 0.015));
    // front (-X) face: door seam, red rotary isolator, paper signs
    con.add(boxMM(x0 - 0.004, 0.1, z0 + 0.04, x0, H - 0.05, z1 - 0.04, M.creamPaint, 0.006));
    con.add(boxMM(x0 - 0.02, 1.22, z0 + 0.3, x0 - 0.004, 1.34, z0 + 0.42, M.yellow, 0.004));
    const iso = cylX(0.035, 0.03, M.estop, x0 - 0.035, 1.28, z0 + 0.36, 24); con.add(iso);
    con.add(boxMM(x0 - 0.06, 1.27, z0 + 0.3, x0 - 0.04, 1.29, z0 + 0.42, M.estop, 0.003));
    con.add(decal(M.signWork, 0.2, 0.27, x0 - 0.006, 1.38, z0 + 0.13, 'x-'));
    con.add(decal(M.signQuilt, 0.24, 0.32, x0 - 0.006, 0.98, z0 + 0.25, 'x-'));
    con.add(decal(M.signWork, 0.24, 0.32, x0 - 0.006, 0.55, z0 + 0.25, 'x-'));
    // side (+Z) face: recessed monitor, buttons, keyboard shelf
    con.add(boxMM(x0 + 0.08, 0.95, z1, x1 - 0.1, 1.45, z1 + 0.012, M.black, 0.006));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.4), M.screen); scr.position.set((x0 + x1) / 2 - 0.01, 1.2, z1 + 0.014); con.add(scr);
    con.add(boxMM(x0 + 0.08, 0.72, z1, x1 - 0.1, 0.9, z1 + 0.012, M.anthracite, 0.006));
    [[0.78, M.towerGreen], [0.78, M.estop], [0.84, M.estop], [0.84, M.blueParts]].forEach(([y, m], i) => con.add(cylZ(0.014, 0.025, m, x0 + 0.16 + (i % 2) * 0.1, y, z1 + 0.02, 16)));
    con.add(boxMM(x0 + 0.06, 0.6, z1, x1 - 0.06, 0.62, z1 + 0.2, M.darkGray, 0.004));
    // top: vented UPS box, tower light
    con.add(boxMM(x0 + 0.04, H, z0 + 0.05, x1 - 0.06, H + 0.14, z1 - 0.15, M.frameWhite, 0.01));
    for (let i = 0; i < 10; i++) con.add(boxMM(x0 + 0.039, H + 0.03, z0 + 0.1 + i * 0.022, x0 + 0.042, H + 0.11, z0 + 0.11 + i * 0.022, M.black, 0.001));
    con.add(towerLight(M, M.towerGreen, x1 - 0.08, H, z1 - 0.07, 0.18));
    // cable to the machine
    con.add(rodAB([x1, 0.05, z1 - 0.1], [-0.62, 0.05, -2.2], 0.025, M.black));
  }
  root.add(con);
  reg(con, 'Pattern Control Console (HMI)', 'Free-standing electrical cabinet with the pattern touchscreen, start/stop buttons, red main isolator, signal tower and work-instruction sheets ("Auto Quilting & Interlock #01").');

  /* -------------------------------- Blue access step -------------------------------- */
  const step = new THREE.Group();
  {
    const z0 = -1.62, z1 = -0.55;
    step.add(boxMM(-1.42, 0.42, z0, -0.98, 0.45, z1, M.blueStep, 0.006));
    step.add(boxMM(-1.72, 0.19, z0, -1.42, 0.22, z1, M.blueStep, 0.006));
    [z0 + 0.02, z1 - 0.02].forEach(z => {
      step.add(boxMM(-1.42, 0.0, z - 0.02, -1.38, 0.42, z + 0.02, M.blueStepSide, 0.004));
      step.add(boxMM(-1.02, 0.0, z - 0.02, -0.98, 0.42, z + 0.02, M.blueStepSide, 0.004));
      step.add(boxMM(-1.72, 0.0, z - 0.02, -1.68, 0.19, z + 0.02, M.blueStepSide, 0.004));
    });
    step.add(boxMM(-1.42, 0.38, z0, -0.98, 0.42, z0 + 0.03, M.blueStepSide, 0.004));
    step.add(boxMM(-1.42, 0.38, z1 - 0.03, -0.98, 0.42, z1, M.blueStepSide, 0.004));
  }
  root.add(step);
  reg(step, 'Operator Access Step', 'Two-level blue steel step with raised-diamond tread plate in front of the head end, for threading and needle changes.');

  /* ------------------------- Feed rack & batting unwind roll ------------------------- */
  const rack = new THREE.Group();
  {
    const XF = -3.75, XB = -2.05, Z = 1.9, H = 2.05, S = 0.045;
    [XF, XB].forEach(x => [-Z, Z].forEach(z => {
      rack.add(sqTube([x, 0, z], [x, H, z], S, M.frameWhite));
      rack.add(boxMM(x - 0.06, 0, z - 0.06, x + 0.06, 0.01, z + 0.06, M.frameWhite, 0.003));
    }));
    [-Z, Z].forEach(z => {
      rack.add(sqTube([XF, H, z], [XB, H, z], S, M.frameWhite));
      rack.add(sqTube([XF, 0.04, z], [XB, 0.04, z], S, M.frameWhite));
      rack.add(sqTube([XF, 1.12, z], [XB, 1.12, z], S, M.frameWhite));
    });
    [XF, XB].forEach(x => { rack.add(sqTube([x, H, -Z], [x, H, Z], S, M.frameWhite)); rack.add(sqTube([x, 0.04, -Z], [x, 0.04, Z], S, M.frameWhite)); });
    // low guide rods across the base (sloping bed of rods seen in ref01)
    for (let i = 0; i < 6; i++) {
      const x = XF + 0.18 + i * 0.27, y = 0.12 + i * 0.05;
      rack.add(rodAB([x, y, -Z], [x, y, Z], 0.018, M.frameWhite, 16));
      [-Z, Z].forEach(z => rack.add(cylZ(0.024, 0.03, M.darkGray, x, y, z * 0.985, 12)));
    }
    // short top tube with chrome idler at the machine side
    rack.add(roller(M, { r: 0.03, len: 2 * Z - 0.12, x: XB, y: H - 0.12, z: 0 }));
    // big cream wadding roll on a shaft resting in orange saddle brackets
    const r = 0.38, L = 2.25, RX = -2.45, RY = 1.2;
    const roll = cylZ(r, L, M.creamRoll, RX, RY, 0, 80); rack.add(roll);
    [-1, 1].forEach(s => { const e = new THREE.Mesh(new THREE.CircleGeometry(r, 80), M.creamEnd); e.position.set(RX, RY, s * L / 2); if (s < 0) e.rotation.y = Math.PI; rack.add(e); });
    rack.add(cylZ(0.03, 2 * Z + 0.2, M.steel, RX, RY, 0, 20));
    [-1, 1].forEach(s => {
      const sad = new THREE.Group();
      sad.add(boxMM(-0.11, -0.06, -0.012, 0.11, 0.06, 0.012, M.stackerOrange, 0.006));
      sad.add(boxMM(-0.04, -0.16, -0.012, 0.04, -0.06, 0.012, M.stackerOrange, 0.004));
      sad.position.set(RX, RY - 0.02, s * (L / 2 + 0.12)); rack.add(sad);
      rack.add(cylZ(0.05, 0.05, M.darkGray, RX, RY, s * (L / 2 + 0.03), 24));
      rack.add(sqTube([RX, RY - 0.18, s * Z], [RX, 1.12, s * Z], 0.04, M.frameWhite));
      rack.add(sqTube([RX, RY - 0.18, s * Z], [RX, RY - 0.18, s * (L / 2 + 0.12)], 0.035, M.frameWhite));
    });
    anim.rollers.push({ userData: { spin: roll, spinR: r } });
    // wadding web running to the machine
    rack.add(ribbon([[RX, RY - r], [-2.1, 0.74], [-1.7, 0.66], [-1.3, 0.72], [-1.1, 0.92], [-1.02, 1.06]], -L / 2 + 0.03, L / 2 - 0.03, M.creamRoll, { tile: 0.8, seg: 80, zSeg: 48, wave: 0.02 }));
  }
  root.add(rack);
  reg(rack, 'Feed Rack & Wadding Unwind Roll', 'Free-standing square-tube rack with a sloping bed of guide rods. The large cream wadding roll sits on its shaft in orange saddle brackets and unwinds into the front feed rollers.');

  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { root, anim };
}
