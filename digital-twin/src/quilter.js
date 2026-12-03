// Multi-needle chain-stitch quilting machine (photo 1, and left side of photo 2).
// Local frame: fabric travels +X (feed side at -X, output at +X), machine width along Z,
// head-end drive housing at +Z, operator side / pattern console at -Z, Y up, metres.
import * as THREE from 'three';
import { rbox, boxMM, sqTube, rodAB, cylZ, cylY, cylX, roller, ribbon, decal, bolt, plate, roundRect } from './geo.js';

export function buildQuilter(M, reg) {
  const root = new THREE.Group();
  root.name = 'Multi-Needle Quilting Machine';
  const anim = { rollers: [], needles: [], fabrics: [] };

  const HEAD_Z0 = 1.66, HEAD_Z1 = 2.52;   // head-end housing
  const LEND_Z0 = -1.96, LEND_Z1 = -1.66; // operator-side end housing
  const SPAN0 = -1.62, SPAN1 = 1.62;      // working width between end housings
  const SPAN = SPAN1 - SPAN0;

  /* ----------------------------- Head-end drive housing -------------------------- */
  const head = new THREE.Group();
  {
    const X0 = -0.64, X1 = 0.74;
    // plinth & main tower with large-radius folded corners
    head.add(boxMM(X0 + 0.04, 0.0, HEAD_Z0 + 0.04, X1 - 0.04, 0.12, HEAD_Z1 - 0.04, M.creamPaint, 0.01));
    head.add(boxMM(X0, 0.12, HEAD_Z0, X1, 1.46, HEAD_Z1, M.whitePaint, 0.05));
    // upper control box, slightly proud on the front (-X) face
    head.add(boxMM(X0 - 0.03, 1.46, HEAD_Z0 + 0.02, X1 - 0.12, 1.93, HEAD_Z1 + 0.02, M.whitePaint, 0.045));
    // top lid seam
    head.add(boxMM(X0 - 0.02, 1.925, HEAD_Z0 + 0.03, X1 - 0.13, 1.94, HEAD_Z1 + 0.01, M.creamPaint, 0.006));
    // black hinged-flap front panel with E-stop: yellow square + red mushroom + black round legend
    const fx = X0 - 0.031;
    head.add(boxMM(fx - 0.006, 1.6, 2.08, fx, 1.78, 2.26, M.yellow, 0.004));
    const es = cylX(0.04, 0.03, M.estop, fx - 0.02, 1.69, 2.17, 32); head.add(es);
    head.add(cylX(0.026, 0.03, M.darkGray, fx - 0.008, 1.69, 2.17, 24));
    const legend = cylX(0.055, 0.004, M.black, fx - 0.002, 1.84, 1.92, 32); head.add(legend);
    // latch handle and lock barrels
    [1.55, 1.86].forEach(y => head.add(cylX(0.012, 0.02, M.steel, fx - 0.008, y, 2.42, 16)));
    // lower full-height service door on the front face (recessed outline + latches)
    head.add(boxMM(X0 - 0.006, 0.22, HEAD_Z0 + 0.1, X0, 1.38, HEAD_Z1 - 0.08, M.frameWhite, 0.02));
    head.add(boxMM(X0 - 0.012, 0.66, HEAD_Z1 - 0.15, X0 - 0.004, 0.88, HEAD_Z1 - 0.12, M.steel, 0.004));
    // big access door on the outer (+Z) side
    head.add(boxMM(X0 + 0.12, 0.24, HEAD_Z1, X1 - 0.1, 1.36, HEAD_Z1 + 0.008, M.frameWhite, 0.02));
    [0.42, 1.18].forEach(y => head.add(boxMM(X1 - 0.16, y, HEAD_Z1 + 0.008, X1 - 0.12, y + 0.08, HEAD_Z1 + 0.02, M.darkGray, 0.004)));
    // inner (-Z) face: black brush/bellows slot where the drive shaft passes into the head
    const slot = new THREE.Group();
    for (let i = 0; i < 22; i++) {
      slot.add(boxMM(X0 + 0.42, 0.62 + i * 0.036, HEAD_Z0 - 0.025, X0 + 0.72, 0.62 + i * 0.036 + 0.03, HEAD_Z0, M.black, 0.006));
    }
    head.add(slot);
    // warning decals (yellow labels seen on the head end)
    head.add(decal(M.warning, 0.06, 0.075, X0 + 0.28, 1.65, HEAD_Z0 - 0.003, 'z-'));
    head.add(decal(M.warning, 0.06, 0.075, X0 + 0.28, 1.52, HEAD_Z0 - 0.003, 'z-'));
    head.add(decal(M.warning, 0.05, 0.062, X0 - 0.034, 1.53, 1.85, 'x-'));
    // vent louvres on the side door
    for (let i = 0; i < 8; i++) head.add(boxMM(X0 + 0.28, 1.0 + i * 0.03, HEAD_Z1 + 0.008, X0 + 0.62, 1.0 + i * 0.03 + 0.012, HEAD_Z1 + 0.016, M.creamPaint, 0.003));
    // red anti-vibration levelling mounts
    [[X0 + 0.1, HEAD_Z0 + 0.1], [X1 - 0.1, HEAD_Z0 + 0.1], [X0 + 0.1, HEAD_Z1 - 0.1], [X1 - 0.1, HEAD_Z1 - 0.1]].forEach(([x, z]) => {
      head.add(boxMM(x - 0.11, 0.0, z - 0.08, x + 0.11, 0.075, z + 0.08, M.redMount, 0.01));
      head.add(cylY(0.018, 0.06, M.steel, x, 0.1, z, 12));
    });
    // floor-level control foot pedal box (front)
    head.add(boxMM(X0 - 0.3, 0.0, 1.95, X0 - 0.08, 0.09, 2.2, M.redMount, 0.01));
  }
  root.add(head);
  reg(head, 'Head-End Drive Housing',
    'Main servo drive & crank housing of the quilting machine. Upper control box carries the emergency-stop mushroom on its yellow plate; lower doors give access to the main shaft drive. Sits on red anti-vibration levelling mounts.');

  /* ---------------------------- Operator-side end housing --------------------------- */
  const lend = new THREE.Group();
  {
    lend.add(boxMM(-0.5, 0.0, LEND_Z0, 0.62, 0.12, LEND_Z1, M.creamPaint, 0.01));
    lend.add(boxMM(-0.52, 0.12, LEND_Z0, 0.64, 1.93, LEND_Z1, M.whitePaint, 0.04));
    lend.add(boxMM(-0.40, 0.3, LEND_Z0 - 0.008, 0.5, 1.7, LEND_Z0, M.frameWhite, 0.02));
    lend.add(decal(M.warning, 0.06, 0.075, -0.25, 1.55, LEND_Z0 - 0.012, 'z-'));
    [[-0.4], [0.5]].forEach(([x]) => lend.add(boxMM(x - 0.1, 0, LEND_Z0 + 0.02, x + 0.1, 0.07, LEND_Z1 - 0.02, M.redMount, 0.01)));
  }
  root.add(lend);
  reg(lend, 'Operator-Side End Frame', 'Cast/fabricated end frame supporting the needle beam, bed and roller shafts on the operator side.');

  /* ------------------------------- Base & bed rails -------------------------------- */
  const base = new THREE.Group();
  base.add(boxMM(-0.42, 0.12, LEND_Z1, 0.52, 0.46, HEAD_Z0, M.whitePaint, 0.03));
  base.add(boxMM(-0.32, 0.46, LEND_Z1, 0.42, 0.52, HEAD_Z0, M.creamPaint, 0.01));
  // lower rail tube (white) visible below rollers at front
  base.add(rodAB([-0.52, 0.62, LEND_Z1], [-0.52, 0.62, HEAD_Z0], 0.03, M.frameWhite));
  // needle-plate bed (black band under the needle row)
  base.add(boxMM(-0.36, 1.16, SPAN0 - 0.02, 0.44, 1.27, SPAN1 + 0.02, M.black, 0.01));
  base.add(boxMM(-0.38, 1.255, SPAN0, 0.46, 1.275, SPAN1, M.steel, 0.003));
  // looper shaft housing under bed
  base.add(boxMM(-0.2, 0.98, SPAN0, 0.3, 1.16, SPAN1, M.whitePaint, 0.02));
  root.add(base);
  reg(base, 'Base Beam & Needle Bed', 'Box-section base beam tying both end frames. The black needle bed carries the needle plates; the chain-stitch loopers run in the housing beneath it.');

  /* ------------------------------- Needle beam / heads ----------------------------- */
  const nb = new THREE.Group();
  {
    // main needle beam
    nb.add(boxMM(-0.34, 1.52, SPAN0, 0.46, 1.9, SPAN1, M.whitePaint, 0.035));
    // ribbed top cover with drive shafts & motors
    nb.add(boxMM(-0.3, 1.9, SPAN0 + 0.02, 0.4, 1.96, SPAN1 - 0.02, M.creamPaint, 0.01));
    for (let i = 0; i < 26; i++) {
      const z = SPAN0 + 0.06 + i * (SPAN - 0.12) / 25;
      nb.add(boxMM(-0.3, 1.96, z - 0.012, -0.12, 2.02, z + 0.012, M.frameWhite, 0.005));
      nb.add(cylZ(0.02, 0.03, M.darkGray, -0.22, 2.0, z, 16));
    }
    nb.add(rodAB([-0.22, 2.0, SPAN0], [-0.22, 2.0, SPAN1], 0.012, M.steel));
    nb.add(boxMM(0.14, 1.96, -0.5, 0.42, 2.18, -0.1, M.darkGray, 0.02));   // presser-bar servo
    nb.add(cylX(0.07, 0.2, M.black, 0.28, 2.1, -0.3, 32));
    // thread-guide comb along the front of the beam (white teeth with eyelets)
    const N = 23;
    for (let i = 0; i < N; i++) {
      const z = SPAN0 + 0.08 + i * (SPAN - 0.16) / (N - 1);
      nb.add(boxMM(-0.4, 1.62, z - 0.012, -0.34, 1.86, z + 0.012, M.frameWhite, 0.005));
      nb.add(cylX(0.008, 0.07, M.steel, -0.4, 1.83, z, 12));
    }
    nb.add(rodAB([-0.42, 1.8, SPAN0], [-0.42, 1.8, SPAN1], 0.01, M.steel));
    nb.add(rodAB([-0.42, 1.66, SPAN0], [-0.42, 1.66, SPAN1], 0.01, M.steel));
    // sewing heads: 2 staggered rows of needle bars with presser feet
    for (let row = 0; row < 2; row++) {
      for (let i = 0; i < N; i++) {
        const z = SPAN0 + 0.08 + i * (SPAN - 0.16) / (N - 1) + (row ? 0.07 : 0);
        if (z > SPAN1 - 0.04) continue;
        const x = row ? -0.18 : -0.37;
        const h = new THREE.Group();
        h.add(boxMM(x - 0.03, 1.4, z - 0.022, x + 0.03, 1.53, z + 0.022, M.darkGray, 0.006));
        h.add(boxMM(x - 0.032, 1.48, z - 0.024, x + 0.032, 1.5, z + 0.024, M.black, 0.003));
        const bar = new THREE.Group();
        bar.add(rodAB([x, 1.3, z], [x, 1.42, z], 0.006, M.chrome, 12));
        bar.add(rodAB([x, 1.282, z], [x, 1.3, z], 0.0015, M.chrome, 6)); // needle
        bar.add(boxMM(x - 0.014, 1.34, z - 0.008, x + 0.014, 1.36, z + 0.008, M.steel, 0.002)); // clamp
        h.add(bar);
        // presser foot
        h.add(boxMM(x - 0.025, 1.278, z - 0.016, x + 0.025, 1.29, z + 0.016, M.black, 0.003));
        nb.add(h);
        anim.needles.push({ obj: bar, phase: (i * 0.37 + row) });
      }
    }
    // red stitch-length indicator stripe & name plate area
    nb.add(boxMM(-0.345, 1.875, -0.4, -0.338, 1.895, 0.4, M.creamPaint, 0.002));
  }
  root.add(nb);
  reg(nb, 'Needle Beam & Sewing Heads',
    'Full-width needle beam with two staggered rows of chain-stitch needle bars and presser feet, front thread-guide comb, and top drive-shaft cover with presser-bar servo.');

  /* ------------------------------ Front feed roller set ---------------------------- */
  const feed = new THREE.Group();
  {
    // shaped side brackets (white) on both sides
    const prof = [[0, 0], [0.18, 0], [0.62, 0.55], [0.7, 0.86], [0.66, 0.96], [0.42, 0.96], [0.0, 0.42]];
    [SPAN0 - 0.02, SPAN1 + 0.02].forEach(z => {
      const p = plate(prof, 0.025, M.frameWhite, [[0.5, 0.82, 0.03], [0.3, 0.68, 0.025], [0.12, 0.3, 0.025]]);
      p.rotation.y = Math.PI; // face -X
      p.position.set(-0.36, 0.52, z);
      feed.add(p);
      // round boss / hub on bracket face (seen in photo)
      feed.add(cylZ(0.05, 0.04, M.frameWhite, -0.86, 1.25, z + (z < 0 ? -0.02 : 0.02), 32));
      feed.add(cylZ(0.02, 0.05, M.steel, -0.86, 1.25, z + (z < 0 ? -0.03 : 0.03), 16));
    });
    const rollers = [
      { r: 0.046, x: -0.48, y: 1.41 },
      { r: 0.036, x: -0.64, y: 1.33 },
      { r: 0.042, x: -1.02, y: 1.02 },
      { r: 0.05, x: -0.70, y: 0.93 },
      { r: 0.036, x: -0.9, y: 0.74 },
      { r: 0.04, x: -0.56, y: 0.7 },
    ];
    rollers.forEach(o => {
      const rl = roller(M, { ...o, len: SPAN - 0.04, z: 0 });
      feed.add(rl); anim.rollers.push(rl);
    });
    // long chrome guide bars projecting past the head end (seen running right in photo 1)
    feed.add(rodAB([-1.12, 1.06, SPAN0], [-1.12, 1.06, HEAD_Z1 + 0.25], 0.022, M.chrome));
    feed.add(rodAB([-1.1, 0.96, SPAN0], [-1.1, 0.96, HEAD_Z1 + 0.25], 0.018, M.chrome));
    feed.add(boxMM(-1.16, 0.9, HEAD_Z1 + 0.2, -1.06, 1.12, HEAD_Z1 + 0.28, M.frameWhite, 0.01));
    feed.add(sqTube([-1.11, 0.0, HEAD_Z1 + 0.24], [-1.11, 0.9, HEAD_Z1 + 0.24], 0.05, M.frameWhite));
    // yellow labels on bracket
    feed.add(decal(M.warning, 0.05, 0.062, -0.98, 1.2, SPAN1 + 0.035, 'z+'));
    feed.add(decal(M.warning, 0.05, 0.062, -0.98, 1.1, SPAN1 + 0.035, 'z+'));
  }
  root.add(feed);
  reg(feed, 'Front Feed & Tension Rollers', 'Polished chrome guide, spreader and tension rollers carried on shaped side brackets. They align the ticking, batting and backing layers before the needle zone.');

  /* ----------------------------- Batting / top-layer roll --------------------------- */
  const bat = new THREE.Group();
  {
    const r = 0.19, L = SPAN - 0.18;
    const roll = cylZ(r, L, M.batting, -0.83, 1.23, 0, 64);
    roll.material = M.batting;
    bat.add(roll);
    [-1, 1].forEach(s => {
      const e = new THREE.Mesh(new THREE.CircleGeometry(r, 64), M.rollEnd);
      e.position.set(-0.83, 1.23, s * L / 2); if (s < 0) e.rotation.y = Math.PI; bat.add(e);
    });
    bat.add(cylZ(0.022, SPAN + 0.02, M.steel, -0.83, 1.23, 0, 16));
    // layer going into the needle zone
    const f = ribbon([[-0.83, 1.42], [-0.62, 1.38], [-0.48, 1.456], [-0.34, 1.29], [0.0, 1.278], [0.45, 1.278]], -L / 2, L / 2, M.batting, { tile: 0.6, seg: 60, zSeg: 24 });
    bat.add(f);
    anim.rollers.push({ userData: { spin: roll, spinR: r } });
  }
  root.add(bat);
  reg(bat, 'Batting / Top Layer Roll', 'Polyester wadding (batting) roll on a quick-release shaft, unwinding over the chrome spreader rollers into the needle zone.');

  /* ---------------------------- Lower backing feed & curtain -------------------------- */
  const low = new THREE.Group();
  {
    const r = 0.16, L = SPAN - 0.3;
    const roll = cylZ(r, L, M.batting, -0.3, 0.3, 0, 64); low.add(roll);
    [-1, 1].forEach(s => { const e = new THREE.Mesh(new THREE.CircleGeometry(r, 64), M.rollEnd); e.position.set(-0.3, 0.3, s * L / 2); if (s < 0) e.rotation.y = Math.PI; low.add(e); });
    // backing sheet hanging in front of the machine (white curtain behind the step)
    const curtain = ribbon([[-1.02, 1.065], [-1.08, 0.8], [-1.0, 0.45], [-0.96, 0.22], [-0.82, 0.12], [-0.6, 0.16], [-0.48, 0.5], [-0.42, 0.9], [-0.33, 1.2], [0.2, 1.262]], SPAN0 + 0.12, SPAN1 - 0.12, M.batting, { tile: 0.7, wave: 0.03, waveFreq: 5, zSeg: 64 });
    low.add(curtain);
  }
  root.add(low);
  reg(low, 'Backing Layer Feed', 'Non-woven backing roll in the machine base; the backing sheet loops down in front of the bed and is drawn up under the needle plate together with the top layers.');

  /* ------------------------------ Output take-up side ------------------------------ */
  const out = new THREE.Group();
  {
    [{ r: 0.05, x: 0.6, y: 1.3 }, { r: 0.04, x: 0.72, y: 1.12 }, { r: 0.06, x: 0.6, y: 0.9 }].forEach(o => {
      const rl = roller(M, { ...o, len: SPAN - 0.04 }); out.add(rl); anim.rollers.push(rl);
    });
    [SPAN0 - 0.02, SPAN1 + 0.02].forEach(z => out.add(boxMM(0.46, 0.8, z - 0.012, 0.82, 1.4, z + 0.012, M.frameWhite, 0.01)));
    // pull-roller gear-motor
    out.add(boxMM(0.55, 0.95, SPAN1 + 0.04, 0.72, 1.12, SPAN1 + 0.2, M.darkGray, 0.015));
    out.add(cylZ(0.06, 0.2, M.darkGray, 0.63, 1.03, SPAN1 + 0.28, 32));
  }
  root.add(out);
  reg(out, 'Output Pull Rollers', 'Driven pull-roller set that advances the quilted panel by the programmed stitch length and delivers it to the overhead transfer frame.');

  /* ------------------------------ Pattern control console --------------------------- */
  const con = new THREE.Group();
  {
    const x = -1.32, z = -2.3;
    con.add(boxMM(x - 0.2, 0, z - 0.25, x + 0.2, 0.05, z + 0.25, M.creamPaint, 0.01));
    con.add(boxMM(x - 0.15, 0.05, z - 0.2, x + 0.15, 1.08, z + 0.2, M.whitePaint, 0.025));
    // tilted HMI head
    const hmi = new THREE.Group();
    hmi.add(rbox(0.12, 0.42, 0.56, M.whitePaint, 0, 0, 0, 0.02));
    hmi.add(rbox(0.01, 0.31, 0.42, M.black, -0.06, 0.02, 0, 0.004));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.28), M.screen);
    scr.rotation.y = -Math.PI / 2; scr.position.set(-0.066, 0.02, 0); hmi.add(scr);
    hmi.add(cylX(0.022, 0.03, M.estop, -0.07, -0.16, 0.2, 24));
    hmi.add(cylX(0.012, 0.03, M.black, -0.07, -0.16, -0.2, 16));
    hmi.position.set(x - 0.02, 1.3, z); hmi.rotation.z = -0.22;
    con.add(hmi);
    con.add(boxMM(x - 0.06, 1.06, z - 0.08, x + 0.06, 1.14, z + 0.08, M.darkGray, 0.01));
    // cable trunk to machine
    con.add(rodAB([x + 0.1, 0.05, z + 0.15], [-0.45, 0.05, LEND_Z0], 0.02, M.black));
  }
  root.add(con);
  reg(con, 'Pattern Control Console (HMI)', 'Free-standing touchscreen console for pattern selection, stitch length, speed and production counters. Includes its own emergency stop.');

  /* -------------------------------- Blue access step -------------------------------- */
  const step = new THREE.Group();
  {
    const sx0 = -1.95, sx1 = -1.18, z0 = -0.35, z1 = 1.5;
    // upper landing
    step.add(boxMM(-1.6, 0.47, z0, sx1, 0.5, z1, M.blueStep, 0.006));
    // lower tread
    step.add(boxMM(sx0, 0.2, 0.55, -1.58, 0.23, z1, M.blueStep, 0.006));
    // stringers & legs (rectangular tube)
    [z0 + 0.02, 0.55, z1 - 0.02].forEach(z => {
      step.add(boxMM(-1.6, 0.0, z - 0.02, -1.56, 0.47, z + 0.02, M.blueStepSide, 0.004));
      step.add(boxMM(sx1 - 0.04, 0.0, z - 0.02, sx1, 0.47, z + 0.02, M.blueStepSide, 0.004));
    });
    [0.57, z1 - 0.02].forEach(z => step.add(boxMM(sx0, 0.0, z - 0.02, sx0 + 0.04, 0.2, z + 0.02, M.blueStepSide, 0.004)));
    step.add(boxMM(-1.6, 0.43, z0, sx1, 0.47, z0 + 0.03, M.blueStepSide, 0.004));
    step.add(boxMM(-1.6, 0.43, z1 - 0.03, sx1, 0.47, z1, M.blueStepSide, 0.004));
    step.add(boxMM(sx0, 0.17, z1 - 0.03, -1.58, 0.2, z1, M.blueStepSide, 0.004));
  }
  root.add(step);
  reg(step, 'Operator Access Step', 'Two-level blue steel platform with raised-diamond tread plate, giving the operator reach to the needle beam for threading and needle changes.');

  /* ------------------------- Feed rack, unwind roll & canopy frame ------------------- */
  const rack = new THREE.Group();
  {
    const FX = -2.15, BX = -0.7, ZL = -1.88, ZR = 1.88, TOP = 3.12, S = 0.05;
    // front posts with base plates
    [ZL, ZR].forEach(z => {
      rack.add(sqTube([FX, 0, z], [FX, TOP, z], S, M.frameWhite));
      rack.add(boxMM(FX - 0.08, 0, z - 0.08, FX + 0.08, 0.012, z + 0.08, M.frameWhite, 0.003));
      // back posts rise from the tops of the end housings
      rack.add(sqTube([BX, 1.93, z], [BX, TOP, z], S, M.frameWhite));
      // roll support arm (L bracket projecting forward)
      rack.add(sqTube([FX, 1.0, z], [-2.46, 1.0, z], S, M.frameWhite));
      rack.add(boxMM(-2.5, 0.95, z - 0.035, -2.42, 1.05, z + 0.035, M.frameWhite, 0.008));
      // side rails
      rack.add(sqTube([FX, TOP, z], [BX, TOP, z], S, M.frameWhite));
      rack.add(sqTube([FX, 2.06, z], [BX, 2.06, z], S, M.frameWhite));
    });
    // cross members
    [0.5, 2.06, TOP].forEach(y => rack.add(sqTube([FX, y, ZL], [FX, y, ZR], S, M.frameWhite)));
    rack.add(sqTube([BX, TOP, ZL], [BX, TOP, ZR], S, M.frameWhite));
    // chrome idler at the top front
    const top = roller(M, { r: 0.035, len: ZR - ZL - 0.1, x: FX, y: 2.14, z: 0 }); rack.add(top);
    // big unwind roll with hex chuck ends (foreground of photo 1)
    const r = 0.29, L = 2.5;
    const roll = cylZ(r, L, M.batting, -2.46, 1.06 + 0.0, 0, 72);
    roll.position.y = 1.08;
    rack.add(roll);
    [-1, 1].forEach(s => { const e = new THREE.Mesh(new THREE.CircleGeometry(r, 72), M.rollEnd); e.position.set(-2.46, 1.08, s * L / 2); if (s < 0) e.rotation.y = Math.PI; rack.add(e); });
    rack.add(cylZ(0.022, ZR - ZL + 0.1, M.steel, -2.46, 1.08, 0, 16));
    [-1, 1].forEach(s => {
      const hx = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.07, 6), M.steel);
      hx.rotation.x = Math.PI / 2; hx.position.set(-2.46, 1.08, s * (L / 2 + 0.05)); rack.add(hx);
      rack.add(cylZ(0.03, 0.03, M.darkGray, -2.46, 1.08, s * (ZR - 0.02), 24));
    });
    anim.rollers.push({ userData: { spin: roll, spinR: r } });
    // sheet unrolling forward onto the floor roller bed
    const sheet = ribbon([[-2.46, 1.08 - r], [-2.62, 0.62], [-2.75, 0.25], [-2.95, 0.15], [-3.4, 0.13], [-3.8, 0.18], [-4.3, 0.13], [-4.75, 0.15]], -L / 2 + 0.02, L / 2 - 0.02, M.batting, { tile: 0.8, wave: 0.05, waveFreq: 4, seg: 140, zSeg: 64 });
    rack.add(sheet);
    // canopy: translucent white dust sheet over the top frame
    const can = ribbon([[FX - 0.03, 2.62], [FX - 0.02, TOP + 0.02], [-1.4, TOP - 0.06], [BX + 0.02, TOP + 0.02], [BX + 0.05, 2.7]], ZL - 0.03, ZR + 0.03, M.sheet, { tile: 1.5, wave: 0.025, waveFreq: 6, zSeg: 60 });
    rack.add(can);
    // closed end panel box on the operator end (the large white panel at top-left of photo 1)
    const endPanel = new THREE.Mesh(new THREE.PlaneGeometry(BX - FX, TOP - 2.06), M.sheet);
    endPanel.position.set((FX + BX) / 2, (TOP + 2.06) / 2, ZL - 0.03); rack.add(endPanel);
    const endPanel2 = endPanel.clone(); endPanel2.position.z = ZR + 0.03; rack.add(endPanel2);
    const frontPanel = new THREE.Mesh(new THREE.PlaneGeometry(0.9, TOP - 2.06), M.frameWhite);
    frontPanel.position.set(FX - 0.03, (TOP + 2.06) / 2, ZL + 0.45); frontPanel.rotation.y = -Math.PI / 2; rack.add(frontPanel);
  }
  root.add(rack);
  reg(rack, 'Feed Rack, Unwind Roll & Canopy', 'Free-standing square-tube feed rack carrying the main fabric unwind roll on hex-chuck arms, a top chrome idler, and the translucent dust canopy over the feed zone.');

  /* ------------------------------ Floor roller bed ---------------------------------- */
  const bed = new THREE.Group();
  {
    const X0 = -4.8, X1 = -2.55, Z = 1.62;
    [-Z, Z].forEach(z => {
      bed.add(sqTube([X0, 0.06, z], [X1, 0.06, z], 0.04, M.frameWhite));
      for (let x = X0 + 0.05; x <= X1; x += 0.45) bed.add(boxMM(x - 0.03, 0.0, z - 0.03, x + 0.03, 0.04, z + 0.03, M.frameWhite, 0.004));
    });
    for (let x = X0 + 0.15; x < X1; x += 0.42) {
      bed.add(rodAB([x, 0.085, -Z], [x, 0.085, Z], 0.022, M.frameWhite, 20));
      [-Z, Z].forEach(z => bed.add(cylZ(0.03, 0.04, M.darkGray, x, 0.085, z, 16)));
    }
  }
  root.add(bed);
  reg(bed, 'Floor Roller Bed', 'Low roller conveyor on the floor that supports the unwound fabric web and lets it run freely towards the machine without dragging on the concrete.');

  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { root, anim };
}
