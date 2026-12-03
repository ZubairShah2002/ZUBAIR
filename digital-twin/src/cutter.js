// HY-FQ-2 automatic quilted-panel cross-cutting / edging machine (photos 2 & 3).
// Local frame: material enters at X=0 from the overhead frame, gantry at X≈1, outfeed
// conveyor runs +X. Grey door cabinet at the +Z end of the gantry, slim column at -Z.
import * as THREE from 'three';
import { rbox, boxMM, sqTube, rodAB, cylZ, cylY, cylX, roller, ribbon, decal, bolt } from './geo.js';
import { textDecal } from './materials.js';

export function buildCutter(M, reg) {
  const root = new THREE.Group();
  root.name = 'HY-FQ-2 Panel Cutter';
  const anim = { rollers: [], carriage: null, carriageRange: [-1.2, 1.2], belt: null };

  const CAB_Z0 = 1.6, CAB_Z1 = 3.26, CAB_X0 = 0.0, CAB_X1 = 0.86, CAB_H = 2.06;
  const W0 = -1.55, W1 = 1.55; // working span between cabinet and far column

  /* ------------------------------- Grey door cabinet -------------------------------- */
  const cab = new THREE.Group();
  {
    cab.add(boxMM(CAB_X0 + 0.02, 0, CAB_Z0 + 0.02, CAB_X1 - 0.02, 0.06, CAB_Z1 - 0.02, M.darkGray, 0.004));
    cab.add(boxMM(CAB_X0, 0.06, CAB_Z0, CAB_X1, CAB_H - 0.04, CAB_Z1, M.grayCabinet, 0.012));
    cab.add(boxMM(CAB_X0 - 0.015, CAB_H - 0.05, CAB_Z0 - 0.015, CAB_X1 + 0.015, CAB_H, CAB_Z1 + 0.015, M.frameWhite, 0.008));
    // internal dark (seen through red windows)
    cab.add(boxMM(CAB_X0 + 0.03, 0.1, CAB_Z0 + 0.03, CAB_X1 - 0.03, CAB_H - 0.1, CAB_Z1 - 0.03, M.redGlassInner, 0.004));

    // door leaves: [z0, z1, isWhite] for each face
    const leaves = (whiteAt) => {
      const edges = [CAB_Z0, 2.03, 2.44, 2.85, CAB_Z1];
      return edges.slice(0, -1).map((z0, i) => [z0, edges[i + 1], i === whiteAt]);
    };
    const doorLeaf = (z0, z1, white, faceX, dir, open = 0) => {
      const g = new THREE.Group();
      const w = z1 - z0 - 0.008, h = CAB_H - 0.2;
      const mat = white ? M.frameWhite : M.grayCabinet;
      // leaf panel built around its hinge so it can swing open
      const leaf = new THREE.Group();
      const t = 0.022;
      // frame around window
      const wx0 = 0.055, wx1 = w - 0.055, wy0 = 0.9, wy1 = h - 0.1;
      leaf.add(boxMM(-t / 2, 0, 0, t / 2, wy0, w, mat, 0.006));
      leaf.add(boxMM(-t / 2, wy1, 0, t / 2, h, w, mat, 0.006));
      leaf.add(boxMM(-t / 2, wy0, 0, t / 2, wy1, wx0, mat, 0.006));
      leaf.add(boxMM(-t / 2, wy0, wx1, t / 2, wy1, w, mat, 0.006));
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(wx1 - wx0, wy1 - wy0), M.redGlass);
      glass.rotation.y = Math.PI / 2; glass.position.set(0, (wy0 + wy1) / 2, (wx0 + wx1) / 2); leaf.add(glass);
      // vertical pull handle (chrome) near the free edge
      leaf.add(rodAB([dir * 0.03, 0.82, w - 0.04], [dir * 0.03, 1.02, w - 0.04], 0.008, M.chrome, 12));
      leaf.add(boxMM(dir > 0 ? 0.01 : -0.035, 0.82, w - 0.05, dir > 0 ? 0.035 : -0.01, 0.84, w - 0.03, M.chrome, 0.003));
      leaf.add(boxMM(dir > 0 ? 0.01 : -0.035, 1.0, w - 0.05, dir > 0 ? 0.035 : -0.01, 1.02, w - 0.03, M.chrome, 0.003));
      // hinges
      [0.2, h - 0.2].forEach(y => leaf.add(cylY(0.008, 0.08, M.steel, 0, y, 0.004, 12)));
      if (white) leaf.add(decal(M.qr, 0.09, 0.09, dir * (t / 2 + 0.002), h - 0.045, w / 2, dir > 0 ? 'x+' : 'x-'));
      leaf.rotation.y = -dir * open;
      g.add(leaf);
      g.position.set(faceX + dir * t / 2, 0.1, z0 + 0.004);
      return g;
    };
    // downstream (+X) face: white leaf at outer end
    leaves(3).forEach(([z0, z1, w]) => cab.add(doorLeaf(z0, z1, w, CAB_X1, 1)));
    // upstream (-X) face: white leaf at inner (gantry) side, standing open as in photo 2
    leaves(0).forEach(([z0, z1, w], i) => cab.add(doorLeaf(z0, z1, w, CAB_X0, -1, i === 0 ? -1.75 : 0)));
    // outer end (+Z) closed panel with louvres
    for (let i = 0; i < 10; i++) cab.add(boxMM(0.2, 1.2 + i * 0.04, CAB_Z1, 0.66, 1.2 + i * 0.04 + 0.016, CAB_Z1 + 0.01, M.darkGray, 0.003));
    cab.add(decal(M.warning, 0.07, 0.088, 0.43, 0.6, CAB_Z1 + 0.003, 'z+'));
  }
  root.add(cab);
  reg(cab, 'Electrical & Drive Cabinet', 'Grey enclosure with four hinged leaves per side and red-tinted polycarbonate inspection windows. Houses the servo drives, PLC and pneumatics for the HY-FQ-2.');

  /* --------------------------------- Far-end column --------------------------------- */
  const col = new THREE.Group();
  {
    const z0 = -1.95, z1 = W0 - 0.02;
    col.add(boxMM(0.08, 0, z0, 0.78, 1.72, z1, M.grayCabinet, 0.012));
    col.add(boxMM(0.06, 1.72, z0 - 0.01, 0.8, 1.78, z1 + 0.01, M.frameWhite, 0.006));
    const g = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.55), M.redGlass);
    g.rotation.y = Math.PI / 2; g.position.set(0.782, 1.2, (z0 + z1) / 2); col.add(g);
    col.add(boxMM(0.6, 1.0, z0 + 0.06, 0.783, 1.42, z1 - 0.06, M.redGlassInner, 0.004));
    col.add(rodAB([0.8, 0.85, z1 - 0.05], [0.8, 1.0, z1 - 0.05], 0.007, M.chrome, 12));
  }
  root.add(col);
  reg(col, 'Gantry Support Column', 'Grey end column with red inspection window carrying the far end of the cutting gantry and its linear guide.');

  /* --------------------------- Infeed tower & top rollers --------------------------- */
  const inf = new THREE.Group();
  {
    const S = 0.06, TOP = 2.0;
    // top rectangular frame
    [[0.02, W0 - 0.05], [0.02, CAB_Z0 - 0.04], [0.84, W0 - 0.05], [0.84, CAB_Z0 - 0.04]].forEach(([x, z]) => {
      inf.add(sqTube([x, 1.75, z], [x, TOP, z], S, M.frameWhite));
    });
    [0.02, 0.84].forEach(x => inf.add(sqTube([x, TOP, W0 - 0.05], [x, TOP, CAB_Z0 - 0.04], S, M.frameWhite)));
    [W0 - 0.05, CAB_Z0 - 0.04].forEach(z => inf.add(sqTube([0.02, TOP, z], [0.84, TOP, z], S, M.frameWhite)));
    // white side plates under the rollers (with brackets)
    [W0 - 0.02, CAB_Z0 - 0.02].forEach(z => inf.add(boxMM(-0.08, 1.62, z - 0.012, 0.3, 2.08, z + 0.012, M.frameWhite, 0.01)));
    // pinch roller pair at the top of the entry (fabric drapes over these in photo 3)
    [{ r: 0.05, x: 0.0, y: 2.0 }, { r: 0.04, x: 0.15, y: 1.9 }, { r: 0.035, x: -0.02, y: 1.82 }].forEach(o => {
      const rl = roller(M, { ...o, len: W1 - W0 - 0.06, z: (W0 + W1) / 2 + 0.03 }); inf.add(rl); anim.rollers.push(rl);
    });
    // drive motor for the infeed rollers
    inf.add(cylZ(0.065, 0.22, M.darkGray, 0.06, 1.95, CAB_Z0 + 0.0, 32));
    // front control face (white) adjacent to cabinet: buttons, selector, E-stop, labels
    const fx = CAB_X1 + 0.0;
    inf.add(boxMM(0.3, 1.0, CAB_Z0 - 0.38, fx, 2.04, CAB_Z0 - 0.02, M.frameWhite, 0.012));
    inf.add(decal(M.warning, 0.06, 0.075, fx + 0.002, 1.93, CAB_Z0 - 0.2, 'x+'));
    inf.add(decal(M.warning, 0.06, 0.075, fx + 0.002, 1.84, CAB_Z0 - 0.2, 'x+'));
    inf.add(boxMM(fx, 1.48, CAB_Z0 - 0.26, fx + 0.05, 1.72, CAB_Z0 - 0.14, M.frameWhite, 0.008));
    inf.add(cylX(0.016, 0.03, M.black, fx + 0.06, 1.66, CAB_Z0 - 0.2, 20));
    inf.add(boxMM(fx + 0.06, 1.655, CAB_Z0 - 0.204, fx + 0.08, 1.665, CAB_Z0 - 0.196, M.frameWhite, 0.002));
    inf.add(cylX(0.026, 0.03, M.estop, fx + 0.06, 1.54, CAB_Z0 - 0.2, 24));
    inf.add(boxMM(fx, 1.28, CAB_Z0 - 0.26, fx + 0.03, 1.4, CAB_Z0 - 0.14, M.black, 0.006));
    // vertical guide chute plates where the panel runs down to the table
    inf.add(boxMM(0.2, 0.9, W0, 0.24, 1.6, W0 + 0.03, M.steel, 0.004));
    inf.add(boxMM(0.2, 0.9, W1 - 0.03, 0.24, 1.6, W1, M.steel, 0.004));
    // lower body: white frame boxes either side
    inf.add(boxMM(0.05, 0.0, W0 - 0.02, 0.85, 0.84, W0 + 0.12, M.frameWhite, 0.015));
    inf.add(boxMM(0.05, 0.0, W1 - 0.12, 0.85, 0.84, W1 + 0.04, M.frameWhite, 0.015));
    inf.add(boxMM(0.1, 0.1, W0 + 0.12, 0.8, 0.72, W1 - 0.12, M.darkGray, 0.01));
    // entry table
    inf.add(boxMM(0.15, 0.82, W0 + 0.02, 1.0, 0.86, W1 - 0.02, M.steel, 0.004));
  }
  root.add(inf);
  reg(inf, 'Infeed Tower & Pinch Rollers', 'Square-tube top frame and side plates carrying the motorised entry rollers. The quilted web drops through the steel guide chute onto the stainless entry table. Operator buttons and E-stop are on the white face beside the cabinet.');

  /* ------------------------------ Cutting / sewing gantry ---------------------------- */
  const gan = new THREE.Group();
  {
    const X0 = 0.9, X1 = 1.2, Y0 = 0.98, Y1 = 1.36;
    gan.add(boxMM(X0, Y0, W0 - 0.02, X1, Y1, W1 + 0.02, M.frameWhite, 0.02));
    // groove line on the face & model plate
    gan.add(boxMM(X1, Y0 + 0.05, W0 + 0.05, X1 + 0.004, Y0 + 0.06, W1 - 0.05, M.creamPaint, 0.001));
    const lbl = new THREE.MeshStandardMaterial({ map: textDecal('HY-FQ-2', { w: 512, h: 128, font: 'bold 78px Arial', color: '#c4343d' }), transparent: true, roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2 });
    gan.add(decal(lbl, 0.42, 0.105, X1 + 0.004, (Y0 + Y1) / 2 + 0.02, -0.15, 'x+'));
    // holes on the beam face (seen as dark dots)
    [-1.1, -0.6, 0.55, 1.05].forEach(z => gan.add(cylX(0.012, 0.004, M.black, X1 + 0.002, Y0 + 0.08, z, 16)));
    // linear rail on top, cable tray and black drag chain
    gan.add(boxMM(X0 + 0.04, Y1, W0, X0 + 0.1, Y1 + 0.025, W1, M.steel, 0.003));
    gan.add(boxMM(X0 + 0.18, Y1, W0, X0 + 0.29, Y1 + 0.06, W1, M.frameWhite, 0.004));
    const chain = new THREE.Group();
    for (let z = W0 + 0.05; z < 0.1; z += 0.045) chain.add(boxMM(X0 + 0.19, Y1 + 0.06, z, X0 + 0.28, Y1 + 0.1, z + 0.04, M.black, 0.006));
    gan.add(chain);
    // red LED working light strip under the beam (glows red in photo 2)
    gan.add(boxMM(X0 - 0.01, Y0 - 0.02, W0 + 0.1, X0 + 0.02, Y0, W1 - 0.1, M.ledRed, 0.003));
    // circular knife guard / cutting slot on the table under the beam
    gan.add(boxMM(X0 - 0.06, 0.84, W0, X1 + 0.06, 0.865, W1, M.darkGray, 0.003));
    gan.add(boxMM(X1 - 0.01, 0.863, W0 + 0.05, X1 + 0.01, 0.868, W1 - 0.05, M.black, 0.001));
  }
  root.add(gan);
  reg(gan, 'Cutting Gantry Beam (HY-FQ-2)', 'Rigid sheet-steel gantry spanning the web. Carries the linear rail and cable drag chain for the travelling cutter/edging carriage, with a red LED strip lighting the cutting line.');

  /* --------------------------------- Travelling carriage ----------------------------- */
  const car = new THREE.Group();
  {
    // carriage body moving along Z on the gantry rail
    car.add(boxMM(-0.02, 0, -0.16, 0.34, 0.16, 0.16, M.frameWhite, 0.02));
    car.add(boxMM(0.0, 0.16, -0.14, 0.3, 0.2, 0.14, M.darkGray, 0.006));
    // sewing / cutting head dropping in front of beam
    car.add(boxMM(0.32, -0.42, -0.06, 0.42, 0.12, 0.06, M.grayCabinet, 0.012));
    car.add(cylZ(0.07, 0.02, M.steel, 0.37, -0.42, 0.0, 48)); // circular knife
    car.add(cylZ(0.074, 0.012, M.alu, 0.37, -0.42, 0.012, 48));
    car.add(boxMM(0.3, -0.36, -0.05, 0.44, -0.3, 0.05, M.yellow, 0.004));
    // thread stand with cones (white cones seen on top of the gantry)
    car.add(sqTube([0.12, 0.2, 0], [0.12, 0.78, 0], 0.025, M.steel));
    car.add(rodAB([0.12, 0.78, -0.12], [0.12, 0.78, 0.12], 0.008, M.steel));
    [[-0.11, 0.2], [0.0, 0.2], [0.11, 0.2]].forEach(([z]) => {
      const cone = cylY(0.055, 0.16, M.threadCone, 0.12, 0.31, z, 32, 0.028);
      car.add(cone);
      car.add(cylY(0.02, 0.04, M.darkGray, 0.12, 0.21, z, 16));
      car.add(rodAB([0.12, 0.39, z], [0.12, 0.6, z], 0.004, M.steel));
    });
    car.add(cylY(0.05, 0.14, M.threadCone, 0.03, 0.3, 0.07, 32, 0.025));
    // tension discs & guides
    for (let i = 0; i < 3; i++) car.add(cylX(0.012, 0.02, M.chrome, 0.35, 0.05 + i * 0.03, -0.03 + i * 0.03, 16));
    // vertical cable chain loop
    car.add(boxMM(-0.04, 0.16, -0.03, 0.0, 0.5, 0.03, M.black, 0.006));
    car.add(boxMM(0.02, 0.02, 0.17, 0.3, 0.14, 0.24, M.ledRed, 0.004));
  }
  car.position.set(0.9 + 0.02, 1.36, 0.2);
  root.add(car);
  anim.carriage = car;
  reg(car, 'Cutting / Edging Carriage', 'Servo-driven carriage that traverses the gantry to cross-cut each quilted panel to length. Carries the circular knife, thread cones and tension discs for the over-edge head.');

  /* ------------------------------------ Conveyor ------------------------------------ */
  const conv = new THREE.Group();
  {
    const X0 = 1.22, X1 = 5.7, Z0 = -1.16, Z1 = 1.16, TOPY = 0.84;
    const beltG = new THREE.PlaneGeometry(X1 - X0, Z1 - Z0 - 0.04);
    beltG.rotateX(-Math.PI / 2);
    const belt = new THREE.Mesh(beltG, M.belt.clone());
    belt.material.bumpMap = M.beltTex.clone(); belt.material.bumpMap.repeat.set(12, 6); belt.material.roughnessMap = belt.material.bumpMap;
    belt.position.set((X0 + X1) / 2, TOPY, 0); conv.add(belt);
    anim.belt = belt.material.bumpMap;
    // return run & drums
    conv.add(boxMM(X0, TOPY - 0.1, Z0 + 0.02, X1, TOPY - 0.09, Z1 - 0.02, M.belt, 0.002));
    [X0, X1].forEach(x => {
      const d = roller(M, { r: 0.05, len: Z1 - Z0 - 0.04, x, y: TOPY - 0.05, z: 0, shell: M.belt, bearings: true });
      conv.add(d); anim.rollers.push(d);
    });
    // white C-channel side frames with round lightening holes
    [Z0 - 0.025, Z1 + 0.025].forEach(z => {
      conv.add(boxMM(X0 - 0.06, TOPY - 0.17, z - 0.025, X1 + 0.06, TOPY + 0.015, z + 0.025, M.frameWhite, 0.006));
      const out = z > 0 ? 1 : -1;
      for (let x = X0 + 0.2; x < X1; x += 0.36) conv.add(cylZ(0.016, 0.004, M.black, x, TOPY - 0.07, z + out * 0.026, 20));
    });
    // legs, feet and bracing
    for (let x = X0 + 0.1; x <= X1; x += 1.12) {
      [Z0 + 0.03, Z1 - 0.03].forEach(z => {
        conv.add(sqTube([x, 0.04, z], [x, TOPY - 0.17, z], 0.06, M.frameWhite));
        conv.add(cylY(0.035, 0.03, M.black, x, 0.015, z, 20));
        conv.add(cylY(0.008, 0.04, M.steel, x, 0.045, z, 10));
        for (let y = 0.25; y < 0.65; y += 0.18) conv.add(cylX(0.01, 0.004, M.black, x - 0.031, y, z, 12));
      });
      conv.add(sqTube([x, 0.22, Z0 + 0.03], [x, 0.22, Z1 - 0.03], 0.05, M.frameWhite));
    }
    [Z0 + 0.03, Z1 - 0.03].forEach(z => conv.add(sqTube([X0 + 0.1, 0.22, z], [X1 - 0.1, 0.22, z], 0.05, M.frameWhite)));
    // drive gear-motor at discharge end
    conv.add(boxMM(X1 - 0.3, 0.32, Z1 + 0.04, X1 - 0.05, 0.6, Z1 + 0.2, M.darkGray, 0.015));
    conv.add(cylZ(0.07, 0.24, M.darkGray, X1 - 0.17, 0.46, Z1 + 0.32, 32));
    // finished panel on the belt
    const pan = ribbon([[X0 + 0.55, TOPY + 0.03], [X0 + 1.6, TOPY + 0.035], [X0 + 2.65, TOPY + 0.03]], -1.02, 1.02, M.quilted, { tile: 0.75, seg: 40, zSeg: 40, edgeCurl: 0.01 });
    conv.add(pan);
    // panel edge thickness
    conv.add(boxMM(X0 + 0.55, TOPY + 0.002, -1.02, X0 + 2.65, TOPY + 0.03, -1.0, M.batting, 0.004));
    conv.add(boxMM(X0 + 0.55, TOPY + 0.002, 1.0, X0 + 2.65, TOPY + 0.03, 1.02, M.batting, 0.004));
  }
  root.add(conv);
  reg(conv, 'Outfeed Belt Conveyor', 'White C-channel frame with a dark slate PVC belt that carries each cut mattress panel away from the gantry for stacking. Geared drive at the discharge end.');

  root.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { root, anim };
}
