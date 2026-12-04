// HY-FQ-2 automatic cross-cutting / edging machine + outfeed conveyor + orange panel stacker.
// Reference photos: ref03, ref05, ref08 (infeed, HMI, two heads), ref06, ref07 (conveyor & stacker),
// photo3 (cabinet doors & HY-FQ-2 beam).
// Local frame: web enters over the front edge at X=0 (operator side faces -X), flows +X.
// Cabinet & HMI at the operator end (-Z), red-window column at the far end (+Z).
import * as THREE from 'three';
import { rbox, boxMM, sqTube, rodAB, cylZ, cylY, cylX, roller, ribbon, quiltRibbon, decal, towerLight, plate } from './geo.js';
import { textDecal } from './materials.js';

export function buildCutter(M, reg) {
  const root = new THREE.Group();
  root.name = 'HY-FQ-2 Panel Cutter';
  const anim = { rollers: [], heads: [], belt: null, gripper: null };

  const W0 = -1.5, W1 = 1.5;            // web span
  const TABLE = 0.96;                   // table height
  const CZ0 = -2.32, CZ1 = -1.52;       // cabinet Z extent
  const XB = 1.85;                      // end of the cutting section / start of conveyor

  /* --------------------------------- Machine base & table -------------------------------- */
  const base = new THREE.Group();
  {
    base.add(boxMM(0.04, 0.0, W0, XB, 0.08, W1, M.darkGray, 0.006));
    base.add(boxMM(0.06, 0.08, W0 + 0.02, XB - 0.02, TABLE - 0.12, W1 - 0.02, M.machineGray, 0.02));
    // front edge: big anthracite rounded nose the web wraps over (ref08 foreground)
    base.add(boxMM(-0.08, TABLE - 0.32, W0 - 0.02, 0.14, TABLE + 0.01, W1 + 0.02, M.anthracite, 0.06));
    // table top (anthracite, slightly textured)
    base.add(boxMM(0.1, TABLE - 0.03, W0, XB - 0.05, TABLE, W1, M.anthracite, 0.004));
    // white flat guide rails & slotted pressure bar behind the roller
    base.add(boxMM(0.72, TABLE, W0 + 0.05, 0.86, TABLE + 0.035, W1 - 0.05, M.frameWhite, 0.006));
    base.add(boxMM(0.9, TABLE + 0.02, W0 + 0.05, 1.0, TABLE + 0.1, W1 - 0.05, M.frameWhite, 0.008));
    for (let z = W0 + 0.2; z < W1 - 0.1; z += 0.3) base.add(cylY(0.008, 0.004, M.steel, 0.79, TABLE + 0.037, z, 10));
    // cutting slot strip
    base.add(boxMM(1.15, TABLE - 0.002, W0 + 0.05, 1.2, TABLE + 0.002, W1 - 0.05, M.black, 0.001));
  }
  root.add(base);
  reg(base, 'Machine Base & Cutting Table', 'Grey machine base with anthracite table. The web wraps over the rounded front nose and runs under the presser roller to the cross-cutting line.');

  /* -------------------------------------- Blue step -------------------------------------- */
  const step = new THREE.Group();
  {
    const z0 = -1.3, z1 = 1.35;
    step.add(boxMM(-0.5, 0.3, z0, -0.12, 0.33, z1, M.blueStep, 0.006));
    step.add(boxMM(-0.78, 0.13, z0 + 0.6, -0.5, 0.16, z0 + 1.4, M.blueStep, 0.006));
    [z0 + 0.03, 0, z1 - 0.03].forEach(z => {
      step.add(boxMM(-0.5, 0, z - 0.02, -0.46, 0.3, z + 0.02, M.blueStepSide, 0.004));
      step.add(boxMM(-0.16, 0, z - 0.02, -0.12, 0.3, z + 0.02, M.blueStepSide, 0.004));
    });
    [z0 + 0.62, z0 + 1.38].forEach(z => step.add(boxMM(-0.78, 0, z - 0.02, -0.74, 0.13, z + 0.02, M.blueStepSide, 0.004)));
    step.add(boxMM(-0.5, 0.27, z0, -0.12, 0.3, z0 + 0.03, M.blueStepSide, 0.004));
  }
  root.add(step);
  reg(step, 'Operator Step (Infeed)', 'Blue diamond-plate step along the infeed nose, for reaching the table, heads and HMI.');

  /* --------------------------------- Presser roller ------------------------------------- */
  const pr = new THREE.Group();
  {
    const r = roller(M, { r: 0.06, len: W1 - W0 - 0.1, x: 0.52, y: TABLE + 0.08, shell: M.rubberRoll });
    pr.add(r); anim.rollers.push(r);
    [W0 + 0.02, W1 - 0.02].forEach(z => {
      pr.add(boxMM(0.42, TABLE, z - 0.02, 0.62, TABLE + 0.18, z + 0.02, M.alu, 0.01));
      const lever = rodAB([0.52, TABLE + 0.14, z], [0.42, TABLE + 0.32, z + (z < 0 ? 0.06 : -0.06)], 0.012, M.black, 12); pr.add(lever);
    });
  }
  root.add(pr);
  reg(pr, 'Presser Roller', 'Black rubber presser roller with lift levers that holds the quilted web flat on the table during cross-cutting.');

  /* ----------------------------- Gantry beam & two cutting heads ------------------------- */
  const gan = new THREE.Group();
  {
    // main linear beam (white box beam with steel rail & rack)
    gan.add(boxMM(1.05, 1.36, W0 - 0.05, 1.35, 1.6, W1 + 0.05, M.frameWhite, 0.02));
    gan.add(boxMM(1.03, 1.42, W0, 1.05, 1.46, W1, M.steel, 0.003));
    gan.add(boxMM(1.03, 1.5, W0, 1.05, 1.53, W1, M.steel, 0.003));
    for (let z = W0 + 0.05; z < W1; z += 0.14) gan.add(cylX(0.005, 0.006, M.black, 1.026, 1.44, z, 8));
    // overhead chrome guide bar & cable tray along the top frame
    gan.add(rodAB([1.18, 1.95, W0 - 0.1], [1.18, 1.95, W1 + 0.1], 0.03, M.chrome));
    gan.add(boxMM(1.1, 1.6, W0, 1.3, 1.66, W1, M.frameWhite, 0.004));
    // horizontal black cable chain lying in the tray
    for (let z = W0 + 0.05; z < 0.2; z += 0.05) gan.add(boxMM(1.13, 1.66, z, 1.27, 1.71, z + 0.045, M.black, 0.006));
  }
  root.add(gan);
  reg(gan, 'Cross-Cut Gantry Beam', 'White box beam with twin linear rails and rack along which the two cutting/edging heads traverse the web.');

  function cutHead(withSewing) {
    const h = new THREE.Group();
    // carriage plate on the rail
    h.add(boxMM(0.0, 0.0, -0.14, 0.05, 0.42, 0.14, M.alu, 0.006));
    // main gray head body
    h.add(boxMM(-0.32, -0.38, -0.1, 0.0, 0.08, 0.1, M.machineGray, 0.015));
    // circular knife with orange guard and motor
    h.add(cylZ(0.09, 0.006, M.steel, -0.3, -0.33, 0.12, 48));
    const guard = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.03, 48, 1, false, 0, Math.PI * 1.25), M.knife);
    guard.rotation.x = Math.PI / 2; guard.position.set(-0.3, -0.33, 0.135); h.add(guard);
    h.add(cylZ(0.055, 0.14, M.darkGray, -0.22, -0.2, 0.18, 32));
    h.add(cylZ(0.06, 0.02, M.black, -0.22, -0.2, 0.25, 32));
    // thread stand: round black plate with cones
    h.add(rodAB([-0.12, 0.08, 0], [-0.12, 0.42, 0], 0.012, M.steel));
    const plateD = cylY(0.13, 0.015, M.black, -0.12, 0.42, 0, 32); h.add(plateD);
    const n = withSewing ? 3 : 2;
    for (let i = 0; i < n; i++) {
      const z = -0.07 + i * 0.07;
      h.add(cylY(0.045, 0.16, M.threadCone, -0.15 + (i % 2) * 0.05, 0.508, z, 28, 0.022));
      h.add(cylY(0.03, 0.01, M.yellow, -0.15 + (i % 2) * 0.05, 0.432, z, 20));
    }
    // overlock: tension discs & white ceramic guides (ref08)
    if (withSewing) {
      for (let i = 0; i < 5; i++) {
        h.add(cylX(0.018, 0.02, M.frameWhite, -0.33, -0.05, -0.08 + i * 0.04, 20));
        h.add(cylX(0.007, 0.03, M.steel, -0.34, -0.05, -0.08 + i * 0.04, 10));
        h.add(boxMM(-0.345, -0.2, -0.09 + i * 0.04, -0.325, -0.11, -0.072 + i * 0.04, M.frameWhite, 0.003));
      }
      h.add(boxMM(-0.36, -0.44, -0.03, -0.26, -0.38, 0.06, M.steel, 0.004)); // presser foot
      h.add(boxMM(-0.33, 0.0, 0.1, -0.27, 0.06, 0.13, M.towerGreen, 0.003)); // green sensor
    } else {
      h.add(boxMM(-0.36, -0.3, -0.06, -0.3, -0.12, 0.06, M.frameWhite, 0.006));
      h.add(decal(M.warning, 0.05, 0.062, -0.322, -0.15, 0.0, 'x-'));
    }
    // vertical black cable chain
    for (let i = 0; i < 9; i++) h.add(boxMM(0.06, 0.05 + i * 0.045, -0.04, 0.12, 0.09 + i * 0.045, 0.04, M.black, 0.006));
    return h;
  }
  const h1 = cutHead(true), h2 = cutHead(false);
  h1.position.set(1.03, 1.3, -0.55); h2.position.set(1.03, 1.3, 0.45);
  root.add(h1, h2);
  anim.heads = [{ obj: h1, base: -0.55 }, { obj: h2, base: 0.45 }];
  reg(h1, 'Edging / Overlock Head', 'Traversing head with over-edge sewing unit (tension discs, ceramic thread guides, presser foot), thread cones on a black plate and a circular trimming knife.');
  reg(h2, 'Cross-Cut Knife Head', 'Traversing circular-knife head with orange blade guard and drive motor that cross-cuts each quilted panel to length.');

  /* ----------------------------- Top frame of the cutting section ---------------------------- */
  const top = new THREE.Group();
  {
    const S = 0.06, Y = 1.98;
    [[0.05, W1 + 0.1], [XB - 0.05, W1 + 0.1]].forEach(([x, z]) => top.add(sqTube([x, TABLE, z], [x, Y, z], S, M.frameWhite)));
    [0.05, XB - 0.05].forEach(x => top.add(sqTube([x, Y, CZ1], [x, Y, W1 + 0.1], S, M.frameWhite)));
    [CZ1 + 0.03, W1 + 0.1].forEach(z => top.add(sqTube([0.05, Y, z], [XB - 0.05, Y, z], S, M.frameWhite)));
    top.add(rodAB([0.2, Y - 0.08, W0], [0.2, Y - 0.08, W1], 0.022, M.chrome));
  }
  root.add(top);
  reg(top, 'Top Frame', 'Square-tube top frame tying the cabinet and the far column, carrying the chrome guide bar and the HMI support arm.');

  /* ------------------------------- Operator cabinet (-Z end) ------------------------------- */
  const cab = new THREE.Group();
  {
    const X0 = 0.02, X1 = XB + 0.35, H = 2.02;
    cab.add(boxMM(X0 + 0.02, 0, CZ0 + 0.02, X1 - 0.02, 0.06, CZ1 - 0.02, M.darkGray, 0.004));
    cab.add(boxMM(X0, 0.06, CZ0, X1, H - 0.04, CZ1, M.grayCabinet, 0.012));
    cab.add(boxMM(X0 - 0.012, H - 0.05, CZ0 - 0.012, X1 + 0.012, H, CZ1 + 0.012, M.frameWhite, 0.008));
    cab.add(boxMM(X0 + 0.03, 0.1, CZ0 + 0.03, X1 - 0.03, H - 0.1, CZ1 - 0.03, M.redGlassInner, 0.004));

    // operator face (-X): white panel, big red window with perforated guard, logo area left blank
    const fx = X0;
    cab.add(boxMM(fx - 0.02, 0.06, CZ0, fx, H - 0.05, CZ1 - 0.12, M.frameWhite, 0.008));
    const win = new THREE.Mesh(new THREE.PlaneGeometry(CZ1 - 0.2 - (CZ0 + 0.08), 0.95), M.redGlass);
    win.rotation.y = -Math.PI / 2; win.position.set(fx - 0.022, 1.18, (CZ0 + 0.08 + CZ1 - 0.2) / 2); cab.add(win);
    // dark vertical button strip at the inner edge: E-stop, key switch, open/close buttons
    cab.add(boxMM(fx - 0.03, 0.9, CZ1 - 0.12, fx + 0.02, 1.82, CZ1, M.anthracite, 0.006));
    [[1.72, M.estop, 0.022], [1.6, M.black, 0.012], [1.48, M.blueParts, 0.014], [1.36, M.towerGreen, 0.014], [1.24, M.estop, 0.014], [1.12, M.black, 0.014]].forEach(([y, m, r]) =>
      cab.add(cylX(r, 0.03, m, fx - 0.04, y, CZ1 - 0.06, 20)));
    // HMI on an articulated grey arm hanging from the top
    const arm = new THREE.Group();
    arm.add(boxMM(-0.06, H + 0.02, CZ1 - 0.5, 0.06, H + 0.12, CZ1 + 0.05, M.machineGray, 0.02));
    arm.add(boxMM(-0.3, H - 0.05, CZ1 - 0.5, -0.1, H + 0.12, CZ1 - 0.36, M.machineGray, 0.03));
    arm.add(cylY(0.045, 0.5, M.machineGray, -0.22, H - 0.3, CZ1 - 0.43, 24));
    const hmi = new THREE.Group();
    hmi.add(rbox(0.07, 0.5, 0.44, M.frameWhite, 0, 0, 0, 0.015));
    hmi.add(rbox(0.012, 0.36, 0.38, M.black, -0.036, 0.05, 0, 0.004));
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.31), M.cutterScreen);
    sc.rotation.y = -Math.PI / 2; sc.position.set(-0.043, 0.05, 0); hmi.add(sc);
    // E-stop / power / stop / start row
    [[M.estop, 0.15], [M.towerGreen, 0.05], [M.estop, -0.05], [M.blueParts, -0.15]].forEach(([m, z]) => hmi.add(cylX(0.016, 0.02, m, -0.04, -0.19, z, 16)));
    hmi.add(boxMM(-0.2, -0.28, -0.2, 0.0, -0.26, 0.2, M.frameWhite, 0.004)); // tray
    hmi.position.set(-0.24, 1.32, CZ1 - 0.43);
    arm.add(hmi);
    arm.position.x = fx;
    cab.add(arm);
    // signal tower (amber)
    cab.add(towerLight(M, M.towerAmber, X0 + 0.35, H, CZ1 - 0.2, 0.26));
    // outer (-Z) face: three grey doors with red windows + white end door
    const leaf = (x0, x1, white) => {
      const g = new THREE.Group(); const mat = white ? M.frameWhite : M.grayCabinet;
      const z = CZ0 - 0.012, h0 = 0.12, h1 = H - 0.1;
      g.add(boxMM(x0 + 0.004, h0, z, x1 - 0.004, 0.95, CZ0, mat, 0.006));
      g.add(boxMM(x0 + 0.004, h1 - 0.08, z, x1 - 0.004, h1, CZ0, mat, 0.006));
      g.add(boxMM(x0 + 0.004, 0.95, z, x0 + 0.06, h1 - 0.08, CZ0, mat, 0.006));
      g.add(boxMM(x1 - 0.06, 0.95, z, x1 - 0.004, h1 - 0.08, CZ0, mat, 0.006));
      const gl = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 - 0.12, h1 - 0.08 - 0.95), M.redGlass);
      gl.position.set((x0 + x1) / 2, (h1 - 0.08 + 0.95) / 2, CZ0 - 0.006); gl.rotation.y = Math.PI; g.add(gl);
      g.add(rodAB([x1 - 0.035, 0.85, z - 0.03], [x1 - 0.035, 1.05, z - 0.03], 0.008, M.chrome, 12));
      if (white) g.add(decal(M.qr, 0.08, 0.08, (x0 + x1) / 2, h1 - 0.04, z - 0.002, 'z-'));
      return g;
    };
    const edges = [X0 + 0.04, 0.6, 1.12, 1.64, X1 - 0.02];
    edges.slice(0, -1).forEach((x, i) => cab.add(leaf(x, edges[i + 1], i === 3)));
    for (let i = 0; i < 4; i++) cab.add(decal(M.warning, 0.06, 0.075, 0.33 + i * 0.52, 0.55, CZ0 - 0.016, 'z-'));
    // downstream (+X) white end panel with chrome pinch rollers & labels (ref06)
    const ex = X1;
    cab.add(boxMM(ex, 0.06, CZ0, ex + 0.03, H - 0.05, CZ1, M.frameWhite, 0.01));
    cab.add(boxMM(ex + 0.03, 1.55, CZ0 + 0.2, ex + 0.04, 1.95, CZ1 - 0.12, M.black, 0.004));
    cab.add(cylZ(0.045, 0.62, M.chrome, ex + 0.08, 1.88, (CZ0 + CZ1) / 2 + 0.05, 32));
    cab.add(cylZ(0.035, 0.62, M.chrome, ex + 0.12, 1.76, (CZ0 + CZ1) / 2 + 0.05, 32));
    cab.add(decal(M.warning, 0.07, 0.088, ex + 0.032, 1.72, CZ0 + 0.1, 'x+'));
    cab.add(decal(M.warning, 0.07, 0.088, ex + 0.032, 1.6, CZ0 + 0.1, 'x+'));
    cab.add(cylX(0.02, 0.03, M.estop, ex + 0.045, 1.38, CZ1 - 0.1, 20));
  }
  root.add(cab);
  reg(cab, 'Operator Cabinet & HMI', 'Grey electrical cabinet at the operator end: white front panel with red inspection window, button strip with E-stop and key switch, "Auto cross quilting" touchscreen on an articulated arm, amber signal tower, and three grey doors plus a white door with red windows on the outer side.');

  /* ------------------------------- Far-end red-window column ------------------------------- */
  const col = new THREE.Group();
  {
    const z0 = W1 + 0.02, z1 = W1 + 0.3;
    col.add(boxMM(0.06, 0.0, z0, XB - 0.05, 1.9, z1, M.grayCabinet, 0.012));
    col.add(boxMM(0.04, 1.9, z0 - 0.01, XB - 0.03, 1.96, z1 + 0.01, M.frameWhite, 0.006));
    [[0.2, 0.9], [1.0, 1.7]].forEach(([x0, x1]) => {
      const g = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, 0.75), M.redGlass);
      g.position.set((x0 + x1) / 2, 1.38, z0 - 0.002); g.rotation.y = Math.PI; col.add(g);
      const g2 = g.clone(); g2.position.z = z1 + 0.002; g2.rotation.y = 0; col.add(g2);
    });
    col.add(decal(M.qr, 0.07, 0.07, 0.2, 1.84, z1 + 0.003, 'z+'));
  }
  root.add(col);
  reg(col, 'Far-End Column', 'Grey end column with red polycarbonate windows supporting the far end of the gantry rail and top frame.');

  /* --------------------------------- HY-FQ-2 discharge beam ------------------------------- */
  const dis = new THREE.Group();
  {
    const X0 = XB - 0.1, X1 = XB + 0.18, Y0 = TABLE + 0.04, Y1 = TABLE + 0.38;
    dis.add(boxMM(X0, Y0, W0 - 0.02, X1, Y1, W1 + 0.02, M.frameWhite, 0.02));
    const lbl = new THREE.MeshStandardMaterial({ map: textDecal('HY-FQ-2', { w: 512, h: 128, font: 'bold 78px Arial', color: '#c4343d' }), transparent: true, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2 });
    dis.add(decal(lbl, 0.42, 0.105, X1 + 0.002, (Y0 + Y1) / 2, -1.0, 'x+'));
    // amber LED bar & red button on the end (ref06)
    dis.add(boxMM(X0 + 0.03, Y1, W0 + 0.05, X0 + 0.1, Y1 + 0.02, -0.2, M.towerAmber, 0.003));
    [-1.35, -1.25].forEach(z => dis.add(cylX(0.014, 0.02, M.estop, X1 + 0.01, Y1 - 0.08, z, 16)));
    dis.add(boxMM(X0 - 0.02, TABLE - 0.005, W0, X1 + 0.02, TABLE + 0.04, W1, M.steel, 0.004));
  }
  root.add(dis);
  reg(dis, 'Discharge Beam (HY-FQ-2)', 'White discharge beam carrying the model plate, transferring the cut panel from the table onto the outfeed conveyor.');

  /* ------------------------------------ Conveyor ------------------------------------ */
  const conv = new THREE.Group();
  const CX0 = XB + 0.2, CX1 = CX0 + 2.7, CZa = -1.12, CZb = 1.12, TOPY = TABLE - 0.02;
  {
    const beltG = new THREE.PlaneGeometry(CX1 - CX0, CZb - CZa - 0.04); beltG.rotateX(-Math.PI / 2);
    const belt = new THREE.Mesh(beltG, M.belt.clone());
    belt.material.color = new THREE.Color(0x2c4a48);
    belt.material.bumpMap = M.beltTex.clone(); belt.material.bumpMap.repeat.set(8, 6); belt.material.roughnessMap = belt.material.bumpMap;
    belt.position.set((CX0 + CX1) / 2, TOPY, 0); conv.add(belt);
    anim.belt = belt.material.bumpMap;
    // centre seam strip (visible line on belt)
    conv.add(boxMM(CX0, TOPY, -0.02, CX1, TOPY + 0.002, 0.02, M.frameWhite, 0.001));
    [CX0, CX1].forEach(x => { const d = roller(M, { r: 0.05, len: CZb - CZa - 0.04, x, y: TOPY - 0.05, shell: M.belt }); conv.add(d); anim.rollers.push(d); });
    // deep white skirt panels with small name plates (ref06)
    [CZa - 0.03, CZb + 0.03].forEach(z => {
      conv.add(boxMM(CX0 - 0.05, TOPY - 0.42, z - 0.025, CX1 + 0.05, TOPY + 0.02, z + 0.025, M.frameWhite, 0.008));
      const o = z > 0 ? 1 : -1;
      conv.add(boxMM(CX0 + 0.15, TOPY - 0.1, z + o * 0.025, CX0 + 0.45, TOPY - 0.03, z + o * 0.03, M.alu, 0.002));
      conv.add(boxMM(CX1 - 0.45, TOPY - 0.1, z + o * 0.025, CX1 - 0.15, TOPY - 0.03, z + o * 0.03, M.alu, 0.002));
      conv.add(boxMM(CX1 - 0.55, TOPY - 0.36, z + o * 0.025, CX1 - 0.15, TOPY - 0.14, z + o * 0.03, M.frameWhite, 0.004)); // access cover
      [CX0 + 0.1, (CX0 + CX1) / 2, CX1 - 0.1].forEach(x => conv.add(cylZ(0.008, 0.006, M.darkGray, x, TOPY - 0.39, z + o * 0.027, 10)));
    });
    // legs with diagonal bracing
    [CX0 + 0.12, CX1 - 0.12].forEach(x => [CZa + 0.05, CZb - 0.05].forEach(z => {
      conv.add(sqTube([x, 0.03, z], [x, TOPY - 0.42, z], 0.06, M.frameWhite));
      conv.add(cylY(0.035, 0.03, M.black, x, 0.015, z, 16));
    }));
    [CZa + 0.05, CZb - 0.05].forEach(z => conv.add(sqTube([CX0 + 0.12, 0.2, z], [CX1 - 0.12, 0.2, z], 0.05, M.frameWhite)));
    // cut panel on the belt (grey ticking up)
    const pan = quiltRibbon([[CX0 + 0.35, TOPY + 0.035], [CX0 + 1.2, TOPY + 0.04], [CX0 + 2.15, TOPY + 0.035]], -1.0, 0.98, M, { tile: 0.7, seg: 30, zSeg: 30, edgeCurl: 0.01 });
    conv.add(pan);
    conv.add(boxMM(CX0 + 0.35, TOPY + 0.002, -1.0, CX0 + 2.15, TOPY + 0.035, -0.985, M.batting, 0.004));
    conv.add(boxMM(CX0 + 0.35, TOPY + 0.002, 0.965, CX0 + 2.15, TOPY + 0.035, 0.98, M.batting, 0.004));
  }
  root.add(conv);
  reg(conv, 'Outfeed Belt Conveyor', 'White skirted conveyor with a dark teal PVC belt carrying each cut panel from the HY-FQ-2 to the stacker.');

  /* ---------------------------------- Orange panel stacker ---------------------------------- */
  const stk = new THREE.Group();
  {
    const X0 = CX1 + 0.05, X1 = X0 + 2.3, ZA = -1.3, ZB = 1.3;
    // orange slatted side walls
    [ZA, ZB].forEach(z => {
      [X0 + 0.1, X1].forEach(x => stk.add(boxMM(x - 0.04, 0, z - 0.04, x + 0.04, 1.12, z + 0.04, M.stackerOrange, 0.008)));
      [[0.1, 0.36], [0.46, 0.72], [0.82, 1.08]].forEach(([y0, y1]) => stk.add(boxMM(X0 + 0.1, y0, z - 0.02, X1, y1, z + 0.02, M.stackerOrange, 0.01)));
      for (let x = X0 + 0.25; x < X1; x += 0.45) stk.add(cylZ(0.01, 0.05, M.darkGray, x, 1.0, z, 10));
    });
    // end wall at the far side
    [[0.1, 0.36], [0.46, 0.72], [0.82, 1.08]].forEach(([y0, y1]) => stk.add(boxMM(X1 - 0.02, y0, ZA, X1 + 0.02, y1, ZB, M.stackerOrange, 0.01)));
    // orange bumper blocks at the conveyor transfer
    [ZA + 0.15, ZB - 0.15].forEach(z => stk.add(boxMM(X0 - 0.05, 0.62, z - 0.14, X0 + 0.15, 0.98, z + 0.14, M.stackerOrange, 0.015)));
    // control column (-Z): grey tower with HMI, buttons and green signal tower
    const cx0 = X0 + 0.12, cx1 = cx0 + 0.5, cz0 = ZA - 0.6, cz1 = ZA - 0.1;
    stk.add(boxMM(cx0, 0, cz0, cx1, 2.25, cz1, M.machineGray, 0.015));
    stk.add(boxMM(cx0 - 0.003, 1.62, cz0, cx1 + 0.003, 1.63, cz1, M.darkGray, 0.002));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.24), M.screen); scr.position.set((cx0 + cx1) / 2 - 0.05, 1.3, cz0 - 0.004); scr.rotation.y = Math.PI; stk.add(scr);
    stk.add(boxMM(cx0 + 0.06, 1.16, cz0 - 0.004, cx1 - 0.18, 1.44, cz0, M.black, 0.004));
    stk.add(cylZ(0.022, 0.03, M.estop, cx1 - 0.08, 1.4, cz0 - 0.02, 20));
    stk.add(cylZ(0.04, 0.006, M.yellow, cx1 - 0.08, 1.4, cz0 - 0.006, 24));
    stk.add(cylZ(0.014, 0.02, M.estop, cx1 - 0.08, 1.25, cz0 - 0.015, 16));
    stk.add(cylZ(0.014, 0.02, M.towerGreen, cx1 - 0.08, 1.12, cz0 - 0.015, 16));
    stk.add(decal(M.signWork, 0.2, 0.26, (cx0 + cx1) / 2 - 0.04, 0.9, cz0 - 0.004, 'z-'));
    stk.add(towerLight(M, M.towerGreen, (cx0 + cx1) / 2, 2.25, (cz0 + cz1) / 2, 0.22));
    // opposite aluminium upright with linear rails
    stk.add(boxMM(cx0 + 0.05, 0, ZB + 0.1, cx0 + 0.3, 2.25, ZB + 0.28, M.alu, 0.01));
    for (let y = 0.2; y < 2.2; y += 0.12) stk.add(cylZ(0.008, 0.004, M.darkGray, cx0 + 0.18, y, ZB + 0.1 - 0.002, 8));
    // top bridge beam
    stk.add(boxMM(cx0 + 0.05, 2.12, cz0, cx0 + 0.3, 2.3, ZB + 0.28, M.alu, 0.01));
    stk.add(boxMM(cx0 + 0.05, 2.08, cz1, cx0 + 0.3, 2.12, ZB + 0.1, M.steel, 0.003));
    // gripper bar on vertical carriers (lifts & lays each panel)
    const grip = new THREE.Group();
    grip.add(rodAB([0, 0, ZA - 0.05], [0, 0, ZB + 0.05], 0.03, M.chrome));
    grip.add(rodAB([0.08, -0.03, ZA], [0.08, -0.03, ZB], 0.018, M.chrome));
    for (let z = ZA + 0.2; z < ZB; z += 0.4) grip.add(boxMM(0.0, -0.08, z - 0.03, 0.1, 0.02, z + 0.03, M.darkGray, 0.004));
    [ZA - 0.05, ZB + 0.05].forEach(z => grip.add(boxMM(-0.06, -0.06, z - 0.04, 0.06, 0.16, z + 0.04, M.alu, 0.006)));
    grip.position.set(cx0 + 0.3, 1.0, 0); stk.add(grip);
    anim.gripper = grip; anim.gripperBase = grip.position.clone();
    // pneumatic valve block
    stk.add(boxMM(X0 + 0.0, 0.3, ZA + 0.1, X0 + 0.25, 0.55, ZA + 0.3, M.frameWhite, 0.01));
    stk.add(rodAB([X0 + 0.12, 0.55, ZA + 0.2], [cx0 + 0.25, 1.0, ZA - 0.05], 0.006, M.blueHose, 8));
    // stacking table with a stack of cut panels
    stk.add(boxMM(X0 + 0.55, 0, ZA + 0.15, X1 - 0.1, 0.18, ZB - 0.15, M.darkGray, 0.01));
    for (let i = 0; i < 9; i++) {
      const y = 0.2 + i * 0.03;
      const p = quiltRibbon([[X0 + 0.65, y], [X0 + 1.5, y + 0.003], [X1 - 0.2, y]], -1.0, 0.98, M, { tile: 0.7, seg: 12, zSeg: 12 });
      stk.add(p);
      stk.add(boxMM(X0 + 0.65, y - 0.026, -1.0, X1 - 0.2, y, 0.98, M.batting, 0.008));
    }
  }
  root.add(stk);
  reg(stk, 'Automatic Panel Stacker', 'Orange slatted stacking cage with a grey control column (touchscreen, E-stop, green signal tower), an aluminium bridge and a gripper bar that picks each cut panel off the conveyor and lays it on the stack.');

  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { root, anim };
}
