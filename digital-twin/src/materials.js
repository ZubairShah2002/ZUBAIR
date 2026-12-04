// Procedural PBR materials & canvas textures for the digital twin.
// Everything is generated in code so the twin has no external asset dependency.
import * as THREE from 'three';

let ANISO = 8;
export function setAnisotropy(a) { ANISO = a; }

function canvas(w, h = w) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return [c, c.getContext('2d')];
}

function tex(c, { repeat = [1, 1], srgb = true } = {}) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = ANISO;
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.needsUpdate = true;
  return t;
}

// Seeded random so textures look identical on every load.
function rng(seed = 1) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/* ------------------------------------------------------------------ */
/* Quilted mattress-ticking pattern (matches the interlocking wave /   */
/* onion stitch pattern visible on the panels in photos 2 & 3).        */
/* ------------------------------------------------------------------ */
function quiltPattern(ctx, S, mode) {
  // mode 'bump': white = high, stitch grooves dark.  mode 'color': subtle shading.
  ctx.fillStyle = mode === 'bump' ? '#d8d8d8' : '#f4f3ef';
  ctx.fillRect(0, 0, S, S);

  // Soft puffy cells between stitch lines (radial highlights).
  const cells = 4;
  const cs = S / cells;
  for (let i = -1; i <= cells; i++) {
    for (let j = -1; j <= cells * 2; j++) {
      const x = (i + (j % 2 ? 0.5 : 0)) * cs;
      const y = j * cs * 0.5;
      const g = ctx.createRadialGradient(x, y, 0, x, y, cs * 0.55);
      if (mode === 'bump') {
        g.addColorStop(0, 'rgba(255,255,255,0.9)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
      } else {
        g.addColorStop(0, 'rgba(255,255,255,0.5)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
      }
      ctx.fillStyle = g;
      ctx.fillRect(x - cs, y - cs, cs * 2, cs * 2);
    }
  }

  const stroke = (w, col) => { ctx.lineWidth = w; ctx.strokeStyle = col; };
  const groove = mode === 'bump' ? '#3a3a3a' : 'rgba(170,168,160,0.35)';
  const thread = mode === 'bump' ? '#5a5a5a' : 'rgba(205,203,196,0.9)';

  // Interlocking S-wave rows: pairs of opposed sine waves forming lens shapes.
  const rows = 4;
  const rh = S / rows;
  const amp = rh * 0.32;
  const drawWave = (y0, phase) => {
    ctx.beginPath();
    for (let x = -10; x <= S + 10; x += 4) {
      const t = (x / S) * Math.PI * 2 * 4 + phase;
      const y = y0 + Math.sin(t) * amp + Math.sin(t * 2) * amp * 0.18;
      x <= -10 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  };
  for (let r = 0; r <= rows; r++) {
    const y0 = r * rh;
    stroke(mode === 'bump' ? 7 : 5, groove); drawWave(y0, 0); drawWave(y0, Math.PI);
    stroke(1.6, thread); drawWave(y0, 0); drawWave(y0, Math.PI);
  }
  // Small curl motifs ("onion" teardrops) inside the lenses.
  for (let r = 0; r < rows; r++) {
    for (let k = 0; k < 8; k++) {
      const cx = (k + 0.25) * (S / 8);
      const cy = r * rh + rh * 0.5;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((k % 2 ? 1 : -1) * 0.5);
      stroke(mode === 'bump' ? 5 : 3.5, groove);
      ctx.beginPath();
      ctx.ellipse(0, 0, S / 8 * 0.28, rh * 0.18, 0, 0.3, Math.PI * 1.75);
      ctx.stroke();
      ctx.restore();
    }
  }
  // Fibrous noise.
  const R = rng(7);
  const img = ctx.getImageData(0, 0, S, S);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (R() - 0.5) * (mode === 'bump' ? 26 : 8);
    img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
}


/* Elongated honeycomb quilting on grey ticking (cut panels in photos 0185-0188). */
function quiltHex(ctx, S, mode) {
  const bump = mode === 'bump';
  ctx.fillStyle = bump ? '#5a5a5a' : '#8b8e92';
  ctx.fillRect(0, 0, S, S);
  const cols = 6, w = S / cols, h = w * 1.3; // 6 columns, cells elongated along the web
  const rows = Math.round(S / (h * 0.75));
  const hh = S / rows / 0.75; // re-fit so the tile wraps exactly
  const hex = (cx, cy) => {
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = Math.PI / 6 + k * Math.PI / 3;
      const x = cx + Math.cos(a) * w * 0.5 / Math.cos(Math.PI / 6);
      const y = cy + Math.sin(a) * hh * 0.5;
      k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath();
  };
  for (let r = -1; r <= rows + 1; r++) {
    for (let c = -1; c <= cols + 1; c++) {
      const cx = (c + (r % 2 ? 0.5 : 0)) * w;
      const cy = r * hh * 0.75;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, w * 0.55);
      if (bump) { g.addColorStop(0, '#ffffff'); g.addColorStop(0.75, '#a8a8a8'); g.addColorStop(1, '#3c3c3c'); }
      else { g.addColorStop(0, '#9fa2a6'); g.addColorStop(0.8, '#8a8d91'); g.addColorStop(1, '#6c6f73'); }
      hex(cx, cy); ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = bump ? 5 : 2.2; ctx.strokeStyle = bump ? '#202020' : '#6a6d71'; ctx.stroke();
      if (!bump) { ctx.lineWidth = 1.1; ctx.strokeStyle = 'rgba(205,207,210,0.85)'; ctx.setLineDash([5, 3]); ctx.stroke(); ctx.setLineDash([]); }
    }
  }
  // woven ticking texture
  const R = rng(31);
  const img = ctx.getImageData(0, 0, S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = (y * S + x) * 4;
    const n = (R() - 0.5) * (bump ? 18 : 10) + (((x >> 1) + (y >> 1)) % 2 ? 3 : -3);
    img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
}

/* Cutter HMI: "Auto cross quilting" page (blue/white button grid, pattern preview). */
export function cutterScreenTexture() {
  const [c, ctx] = canvas(512, 400);
  ctx.fillStyle = '#e9eef6'; ctx.fillRect(0, 0, 512, 400);
  ctx.fillStyle = '#cfd8e6'; ctx.fillRect(0, 0, 512, 26);
  for (let i = 0; i < 12; i++) { ctx.fillStyle = '#e6d23a'; ctx.beginPath(); ctx.arc(180 + i * 16, 40, 5, 0, 6.3); ctx.fill(); }
  ctx.fillStyle = '#1c3f8a'; ctx.font = 'bold 22px Arial'; ctx.fillText('Auto cross quilting', 160, 74);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(176, 90, 160, 120); ctx.strokeStyle = '#8899bb'; ctx.strokeRect(176, 90, 160, 120);
  ctx.strokeStyle = '#7d8fb8'; ctx.lineWidth = 1.5;
  for (let r = 0; r < 6; r++) { ctx.beginPath(); for (let x = 0; x <= 150; x += 3) { const y = 102 + r * 19 + Math.sin(x / 150 * Math.PI * 6) * 5; x ? ctx.lineTo(181 + x, y) : ctx.moveTo(181, y); } ctx.stroke(); }
  const btn = (x, y, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x, y, 46, 34, 8); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(x + 12, y + 12, 22, 10); };
  for (let i = 0; i < 4; i++) { btn(14, 60 + i * 46, '#4b78c4'); btn(66, 60 + i * 46, '#4b78c4'); btn(392, 60 + i * 46, '#4b78c4'); btn(446, 60 + i * 46, '#4b78c4'); }
  for (let i = 0; i < 2; i++) { btn(14, 260 + i * 46, '#3f6bb8'); btn(66, 260 + i * 46, '#3f6bb8'); btn(392, 260 + i * 46, '#57a86a'); btn(446, 260 + i * 46, '#57a86a'); }
  ctx.fillStyle = '#1c3f8a'; ctx.font = '12px Arial';
  for (let i = 0; i < 6; i++) { ctx.fillText(['Cross RPM', 'Feed RPM', 'Feed len', 'X shift', 'Cut speed', 'Count'][i], 150, 236 + i * 24); ctx.fillStyle = '#fff'; ctx.fillRect(230, 224 + i * 24, 40, 16); ctx.fillStyle = '#1c3f8a'; }
  return tex(c);
}

/* Printed A4 sheets taped to the quilter console. */
export function paperSign(lines) {
  const [c, ctx] = canvas(300, 400);
  ctx.fillStyle = '#f4f4f0'; ctx.fillRect(0, 0, 300, 400);
  ctx.fillStyle = '#1d3557'; ctx.fillRect(18, 18, 70, 12);
  ctx.fillStyle = '#111'; ctx.textAlign = 'center';
  if (lines) {
    lines.forEach((l, i) => { ctx.font = i < 3 ? 'bold 30px Arial' : '15px Arial'; ctx.fillText(l, 150, 120 + i * 44); });
  } else {
    ctx.font = 'bold 16px Arial'; ctx.fillText('Work Instruction', 150, 50);
    ctx.fillStyle = '#9aa'; for (let i = 0; i < 4; i++) ctx.fillRect(20 + (i % 2) * 140, 70 + Math.floor(i / 2) * 80, 120, 66);
    ctx.fillStyle = '#555'; for (let i = 0; i < 14; i++) ctx.fillRect(20, 240 + i * 11, 180 + (i * 37) % 80, 4);
  }
  return tex(c);
}

function blurCopy(src, px) {
  const [c, ctx] = canvas(src.width, src.height);
  ctx.filter = `blur(${px}px)`;
  ctx.drawImage(src, 0, 0);
  return c;
}

/* Plain non-woven / batting fibre texture (unquilted white rolls). */
function fibre(S, seed, base = 236, spread = 18) {
  const [c, ctx] = canvas(S);
  const R = rng(seed);
  const img = ctx.createImageData(S, S);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = base + (R() - 0.5) * spread;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  ctx.globalAlpha = 0.08;
  for (let i = 0; i < 1400; i++) {
    ctx.strokeStyle = R() > 0.5 ? '#fff' : '#999';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    const x = R() * S, y = R() * S, a = R() * Math.PI;
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.cos(a) * 12, y + Math.sin(a) * 12 + 6, x + Math.cos(a) * 24, y + Math.sin(a) * 24);
    ctx.stroke();
  }
  return blurCopy(c, 0.6);
}

/* Concentric layered end of a batting roll. */
function rollEnd(S, coreFrac = 0.16) {
  const [c, ctx] = canvas(S);
  ctx.fillStyle = '#e9e8e3'; ctx.fillRect(0, 0, S, S);
  const R = rng(3);
  const r0 = S / 2;
  for (let r = r0; r > r0 * coreFrac; r -= 2 + R() * 3) {
    ctx.beginPath();
    ctx.arc(S / 2, S / 2, r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(160,158,150,${0.15 + R() * 0.25})`;
    ctx.lineWidth = 0.8 + R();
    ctx.stroke();
  }
  // cardboard core
  ctx.beginPath(); ctx.arc(S / 2, S / 2, r0 * coreFrac, 0, Math.PI * 2);
  ctx.fillStyle = '#b39a74'; ctx.fill();
  ctx.beginPath(); ctx.arc(S / 2, S / 2, r0 * coreFrac * 0.78, 0, Math.PI * 2);
  ctx.fillStyle = '#2b2a28'; ctx.fill();
  return c;
}

/* Polished, worn factory concrete with saw-cut joints (photos show mottled grey). */
function concrete(S) {
  const [c, ctx] = canvas(S);
  ctx.fillStyle = '#8d8e8c'; ctx.fillRect(0, 0, S, S);
  const R = rng(11);
  for (let i = 0; i < 2600; i++) {
    const x = R() * S, y = R() * S, r = 4 + R() * 60;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const v = R() > 0.5 ? 255 : 30;
    g.addColorStop(0, `rgba(${v},${v},${v},${0.035 + R() * 0.03})`);
    g.addColorStop(1, `rgba(${v},${v},${v},0)`);
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // white-ish scuffs
  for (let i = 0; i < 250; i++) {
    ctx.fillStyle = `rgba(230,230,225,${0.05 + R() * 0.08})`;
    ctx.beginPath(); ctx.arc(R() * S, R() * S, 1 + R() * 3, 0, 6.3); ctx.fill();
  }
  const img = ctx.getImageData(0, 0, S, S);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (R() - 0.5) * 14;
    img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
  // saw-cut joint lines at tile edge
  ctx.strokeStyle = 'rgba(40,40,40,0.55)'; ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, S - 2, S - 2);
  return c;
}

function concreteRough(S) {
  const [c, ctx] = canvas(S);
  const R = rng(19);
  ctx.fillStyle = '#7a7a7a'; ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 1500; i++) {
    const x = R() * S, y = R() * S, r = 10 + R() * 80;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const v = R() > 0.5 ? 200 : 60;
    g.addColorStop(0, `rgba(${v},${v},${v},0.08)`);
    g.addColorStop(1, `rgba(${v},${v},${v},0)`);
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return c;
}

/* Raised-diamond tread plate for the blue access step. */
function treadPlate(S) {
  const [c, ctx] = canvas(S);
  ctx.fillStyle = '#404040'; ctx.fillRect(0, 0, S, S);
  const n = 8, step = S / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const x = (i + 0.5) * step, y = (j + 0.5) * step;
    ctx.save(); ctx.translate(x, y); ctx.rotate(((i + j) % 2 ? 1 : -1) * Math.PI / 4);
    const g = ctx.createLinearGradient(-step * 0.35, 0, step * 0.35, 0);
    g.addColorStop(0, '#888'); g.addColorStop(0.5, '#fff'); g.addColorStop(1, '#888');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.ellipse(0, 0, step * 0.36, step * 0.08, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  return blurCopy(c, 1);
}

/* Fine weave for the dark conveyor belt. */
function beltWeave(S) {
  const [c, ctx] = canvas(S);
  ctx.fillStyle = '#7d7d7d'; ctx.fillRect(0, 0, S, S);
  for (let y = 0; y < S; y += 4) {
    ctx.fillStyle = y % 8 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)';
    ctx.fillRect(0, y, S, 2);
  }
  for (let x = 0; x < S; x += 4) {
    ctx.fillStyle = 'rgba(0,0,0,0.06)'; ctx.fillRect(x, 0, 1, S);
  }
  return c;
}

/* Brushed metal streaks for stainless shafts. */
function brushed(S) {
  const [c, ctx] = canvas(S, 64);
  const R = rng(5);
  ctx.fillStyle = '#bbb'; ctx.fillRect(0, 0, S, 64);
  for (let i = 0; i < 400; i++) {
    ctx.fillStyle = `rgba(${R() > 0.5 ? 255 : 0},${R() > 0.5 ? 255 : 0},${R() > 0.5 ? 255 : 0},0.0)`;
    const v = Math.floor(150 + R() * 100);
    ctx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    ctx.fillRect(0, R() * 64, S, 0.6 + R());
  }
  return c;
}

/* Subtle paint orange-peel / smudge for industrial powder coat. */
function paintGrime(S, seed) {
  const [c, ctx] = canvas(S);
  const R = rng(seed);
  ctx.fillStyle = '#c9c9c9'; ctx.fillRect(0, 0, S, S);
  for (let i = 0; i < 700; i++) {
    const x = R() * S, y = R() * S, r = 3 + R() * 40;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const v = R() > 0.65 ? 255 : 120;
    g.addColorStop(0, `rgba(${v},${v},${v},0.05)`);
    g.addColorStop(1, `rgba(${v},${v},${v},0)`);
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return c;
}

/* ------------------------- Labels & decals ------------------------- */
export function warningDecal() {
  const [c, ctx] = canvas(256, 320);
  ctx.fillStyle = '#f5cf0a'; ctx.fillRect(0, 0, 256, 320);
  ctx.strokeStyle = '#111'; ctx.lineWidth = 8; ctx.strokeRect(6, 6, 244, 308);
  ctx.fillStyle = '#111';
  ctx.beginPath(); ctx.moveTo(128, 30); ctx.lineTo(225, 190); ctx.lineTo(31, 190); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f5cf0a';
  ctx.beginPath(); ctx.moveTo(128, 58); ctx.lineTo(202, 176); ctx.lineTo(54, 176); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#111'; ctx.font = 'bold 84px Arial'; ctx.textAlign = 'center'; ctx.fillText('!', 128, 168);
  ctx.fillRect(28, 214, 200, 10); ctx.fillRect(28, 240, 170, 8); ctx.fillRect(28, 262, 190, 8); ctx.fillRect(28, 284, 140, 8);
  return tex(c);
}

export function textDecal(text, { w = 512, h = 128, font = 'bold 72px Arial', color = '#c62f36', bg = null } = {}) {
  const [c, ctx] = canvas(w, h);
  if (bg) { ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h); } else ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = color; ctx.font = font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2 + 4);
  return tex(c);
}

export function qrDecal() {
  const [c, ctx] = canvas(128);
  ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 128, 128);
  const R = rng(42); ctx.fillStyle = '#222';
  for (let i = 0; i < 21; i++) for (let j = 0; j < 21; j++) if (R() > 0.55) ctx.fillRect(4 + i * 5.7, 4 + j * 5.7, 5.7, 5.7);
  const finder = (x, y) => { ctx.fillStyle = '#222'; ctx.fillRect(x, y, 34, 34); ctx.fillStyle = '#fff'; ctx.fillRect(x + 5, y + 5, 24, 24); ctx.fillStyle = '#222'; ctx.fillRect(x + 10, y + 10, 14, 14); };
  finder(4, 4); finder(90, 4); finder(4, 90);
  return tex(c);
}

/* HMI touchscreen (purple / blue quilting pattern-editor UI seen on the consoles). */
export function screenTexture() {
  const [c, ctx] = canvas(512, 384);
  const g = ctx.createLinearGradient(0, 0, 0, 384);
  g.addColorStop(0, '#2b1f5e'); g.addColorStop(1, '#4a2f86');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 512, 384);
  ctx.fillStyle = '#1a1440'; ctx.fillRect(0, 0, 512, 34);
  ctx.fillStyle = '#9fd0ff'; ctx.font = 'bold 18px Arial'; ctx.fillText('QUILTING  ·  AUTO', 14, 23);
  ctx.fillStyle = '#0d0b25'; ctx.fillRect(14, 48, 330, 250);
  ctx.strokeStyle = '#7ee0ff'; ctx.lineWidth = 2;
  for (let r = 0; r < 4; r++) {
    ctx.beginPath();
    for (let x = 0; x <= 330; x += 3) {
      const y = 80 + r * 60 + Math.sin(x / 330 * Math.PI * 6) * 18;
      x ? ctx.lineTo(14 + x, y) : ctx.moveTo(14, y);
    }
    ctx.stroke();
  }
  const btn = ['START', 'STOP', 'FEED', 'NEEDLE', 'PATTERN', 'SPEED'];
  btn.forEach((b, i) => {
    ctx.fillStyle = i === 0 ? '#2f9e5a' : i === 1 ? '#c23a3a' : '#5d50b8';
    ctx.fillRect(360, 48 + i * 42, 136, 34);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 15px Arial'; ctx.fillText(b, 372, 70 + i * 42);
  });
  ctx.fillStyle = '#c9c4ff'; ctx.font = '14px Arial';
  ctx.fillText('RPM 850   PCS 0128   LEN 2040 mm', 14, 330);
  ctx.fillStyle = '#ffcf3d'; ctx.fillRect(14, 346, 220, 10);
  return tex(c);
}

/* ------------------------------------------------------------------ */
export function createMaterials(renderer) {
  setAnisotropy(renderer.capabilities.getMaxAnisotropy());
  const M = {};

  const grime = tex(paintGrime(512, 21), { srgb: false });

  // Off-white industrial powder coat (main machine bodies).
  M.whitePaint = new THREE.MeshPhysicalMaterial({
    color: 0xd9d7cf, roughness: 0.42, metalness: 0.0, clearcoat: 0.35, clearcoatRoughness: 0.35,
    roughnessMap: grime,
  });
  // Slightly cooler white of the tubular frames / HY-FQ-2 sheet metal.
  M.frameWhite = new THREE.MeshPhysicalMaterial({
    color: 0xe0e0dc, roughness: 0.36, metalness: 0.05, clearcoat: 0.4, clearcoatRoughness: 0.3, roughnessMap: grime,
  });
  M.creamPaint = new THREE.MeshPhysicalMaterial({ color: 0xdcd8cb, roughness: 0.5, clearcoat: 0.2, roughnessMap: grime });
  M.grayCabinet = new THREE.MeshPhysicalMaterial({
    color: 0x8a8c90, roughness: 0.48, metalness: 0.15, clearcoat: 0.25, clearcoatRoughness: 0.4, roughnessMap: grime,
  });
  M.darkGray = new THREE.MeshStandardMaterial({ color: 0x3a3c3f, roughness: 0.55, metalness: 0.4 });
  M.black = new THREE.MeshStandardMaterial({ color: 0x141516, roughness: 0.6, metalness: 0.2 });
  M.rubber = new THREE.MeshStandardMaterial({ color: 0x1b1b1b, roughness: 0.92 });

  const br = tex(brushed(512), { srgb: false });
  M.chrome = new THREE.MeshPhysicalMaterial({ color: 0xf2f2f2, metalness: 1.0, roughness: 0.12, clearcoat: 0.3 });
  M.steel = new THREE.MeshStandardMaterial({ color: 0xc8c9cb, metalness: 1.0, roughness: 0.32, roughnessMap: br });
  M.alu = new THREE.MeshStandardMaterial({ color: 0xd4d6d8, metalness: 0.9, roughness: 0.38 });

  M.redMount = new THREE.MeshPhysicalMaterial({ color: 0xa3232a, roughness: 0.45, clearcoat: 0.3 });
  M.orange = new THREE.MeshPhysicalMaterial({ color: 0xe5603e, roughness: 0.45, clearcoat: 0.3 });
  M.yellow = new THREE.MeshStandardMaterial({ color: 0xf2c200, roughness: 0.5 });
  M.estop = new THREE.MeshPhysicalMaterial({ color: 0xd11a1a, roughness: 0.25, clearcoat: 0.8 });

  const tread = treadPlate(256);
  const treadT = tex(tread, { repeat: [10, 4], srgb: false });
  M.blueStep = new THREE.MeshPhysicalMaterial({
    color: 0x3d4f83, roughness: 0.5, metalness: 0.3, bumpMap: treadT, bumpScale: 2.2, clearcoat: 0.2,
  });
  M.blueStepSide = new THREE.MeshPhysicalMaterial({ color: 0x3a4b7e, roughness: 0.45, metalness: 0.3 });

  // Red-tinted polycarbonate safety windows.
  M.redGlass = new THREE.MeshPhysicalMaterial({
    color: 0x8e1a34, roughness: 0.06, metalness: 0.0, transparent: true, opacity: 0.78,
    clearcoat: 1, clearcoatRoughness: 0.05, side: THREE.DoubleSide, depthWrite: false,
  });
  M.redGlassInner = new THREE.MeshStandardMaterial({ color: 0x24080f, roughness: 0.9 });

  // Fabrics
  const S = 1024;
  const [qc, qctx] = canvas(S); quiltPattern(qctx, S, 'color');
  const [qb, qbctx] = canvas(S); quiltPattern(qbctx, S, 'bump');
  const qbump = blurCopy(qb, 2.2);
  M.quiltMapTex = tex(qc);
  M.quiltBumpTex = tex(qbump, { srgb: false });
  M.quilted = new THREE.MeshPhysicalMaterial({
    color: 0xeeeeea, map: M.quiltMapTex, bumpMap: M.quiltBumpTex, bumpScale: 14,
    roughness: 0.92, sheen: 1, sheenRoughness: 0.6, sheenColor: new THREE.Color(0xffffff), side: THREE.DoubleSide,
  });
  const fib = fibre(512, 13);
  M.fibreTex = tex(fib);
  M.batting = new THREE.MeshPhysicalMaterial({
    color: 0xe9e9e6, map: M.fibreTex, bumpMap: tex(fib, { srgb: false }), bumpScale: 1.5,
    roughness: 0.96, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color(0xffffff), side: THREE.DoubleSide,
  });
  M.creamBatting = M.batting.clone(); M.creamBatting.color = new THREE.Color(0xefe6cf);
  M.rollEnd = new THREE.MeshStandardMaterial({ map: tex(rollEnd(512)), roughness: 0.95 });
  M.sheet = new THREE.MeshPhysicalMaterial({
    color: 0xf2f2f0, roughness: 0.85, transparent: true, opacity: 0.86, side: THREE.DoubleSide,
    sheen: 0.6, sheenColor: new THREE.Color(0xffffff), map: M.fibreTex,
  });
  M.plasticBag = new THREE.MeshPhysicalMaterial({
    color: 0xe8ece9, roughness: 0.15, transparent: true, opacity: 0.45, side: THREE.DoubleSide, clearcoat: 1, depthWrite: false,
  });

  const belt = tex(beltWeave(256), { repeat: [1, 1], srgb: false });
  M.beltTex = belt;
  M.belt = new THREE.MeshStandardMaterial({ color: 0x27302f, roughness: 0.78, bumpMap: belt, bumpScale: 1.0, roughnessMap: belt });

  const cm = tex(concrete(1024), { repeat: [7, 7] });
  const cr = tex(concreteRough(512), { repeat: [7, 7], srgb: false });
  M.floor = new THREE.MeshPhysicalMaterial({
    color: 0x8f9192, map: cm, roughnessMap: cr, roughness: 0.6, metalness: 0.0, clearcoat: 0.25, clearcoatRoughness: 0.5,
  });

  M.screen = new THREE.MeshStandardMaterial({ map: screenTexture(), emissive: 0xffffff, emissiveMap: null, emissiveIntensity: 0.0, roughness: 0.2 });
  M.screen.emissiveMap = M.screen.map; M.screen.emissiveIntensity = 0.9;
  M.warning = new THREE.MeshStandardMaterial({ map: warningDecal(), roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2 });
  M.qr = new THREE.MeshStandardMaterial({ map: qrDecal(), roughness: 0.4, polygonOffset: true, polygonOffsetFactor: -2 });
  M.ledRed = new THREE.MeshStandardMaterial({ color: 0xff2a2a, emissive: 0xff1a1a, emissiveIntensity: 2.2 });
  M.ledTube = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 1.6 });
  M.threadCone = new THREE.MeshStandardMaterial({ color: 0xf6f6f3, roughness: 0.75, map: M.fibreTex });
  M.cardboard = new THREE.MeshStandardMaterial({ color: 0xb08a5c, roughness: 0.9 });

  // --- Two-sided quilted web: grey honeycomb ticking (top) + white non-woven backing ---
  const [hc, hctx] = canvas(S); quiltHex(hctx, S, 'color');
  const [hb, hbctx] = canvas(S); quiltHex(hbctx, S, 'bump');
  M.hexMap = tex(hc); M.hexBump = tex(blurCopy(hb, 3), { srgb: false });
  M.quiltGray = new THREE.MeshPhysicalMaterial({
    color: 0x8a8d91, map: M.hexMap, bumpMap: M.hexBump, bumpScale: 10, roughness: 0.9,
    sheen: 0.6, sheenRoughness: 0.7, sheenColor: new THREE.Color(0xbfc3c8), side: THREE.BackSide,
  });
  M.quiltWhite = M.quilted.clone(); M.quiltWhite.side = THREE.FrontSide;
  M.quiltGrayDS = M.quiltGray.clone(); M.quiltGrayDS.side = THREE.DoubleSide;
  M.ticking = new THREE.MeshPhysicalMaterial({ color: 0x6d7074, map: M.fibreTex, roughness: 0.85, sheen: 0.5, sheenColor: new THREE.Color(0x9aa0a6), side: THREE.DoubleSide });
  M.creamRoll = new THREE.MeshPhysicalMaterial({ color: 0xeee6cf, map: M.fibreTex, bumpMap: M.batting.bumpMap, bumpScale: 2, roughness: 0.95, sheen: 1, sheenColor: new THREE.Color(0xfff8e6), side: THREE.DoubleSide });
  M.creamEnd = new THREE.MeshStandardMaterial({ map: M.rollEnd.map, color: 0xf3ead2, roughness: 0.95 });

  M.stackerOrange = new THREE.MeshPhysicalMaterial({ color: 0xe0644c, roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.3, roughnessMap: grime });
  M.machineGray = new THREE.MeshPhysicalMaterial({ color: 0xbfc1c3, roughness: 0.45, metalness: 0.1, clearcoat: 0.3, roughnessMap: grime });
  M.anthracite = new THREE.MeshPhysicalMaterial({ color: 0x5b5e62, roughness: 0.55, metalness: 0.2, clearcoat: 0.15 });
  M.rubberRoll = new THREE.MeshStandardMaterial({ color: 0x18191a, roughness: 0.7, metalness: 0.0 });
  M.brownRoll = new THREE.MeshStandardMaterial({ color: 0x6a3b2f, roughness: 0.6 });
  M.knife = new THREE.MeshPhysicalMaterial({ color: 0xe2541f, roughness: 0.35, clearcoat: 0.6 });
  M.blueHose = new THREE.MeshStandardMaterial({ color: 0x3d8fd6, roughness: 0.5 });
  M.blueParts = new THREE.MeshStandardMaterial({ color: 0x2f5fb4, roughness: 0.45, metalness: 0.3 });
  M.towerGreen = new THREE.MeshStandardMaterial({ color: 0x7dff8a, emissive: 0x38e050, emissiveIntensity: 1.4, transparent: true, opacity: 0.9 });
  M.towerAmber = new THREE.MeshStandardMaterial({ color: 0xffc14a, emissive: 0xff9d1a, emissiveIntensity: 1.4, transparent: true, opacity: 0.9 });
  M.cutterScreen = new THREE.MeshStandardMaterial({ map: cutterScreenTexture(), emissive: 0xffffff, roughness: 0.2 });
  M.cutterScreen.emissiveMap = M.cutterScreen.map; M.cutterScreen.emissiveIntensity = 0.75;
  M.signQuilt = new THREE.MeshStandardMaterial({ map: paperSign(['Auto Quilting', '&', 'Interlock #01']), roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 });
  M.signWork = new THREE.MeshStandardMaterial({ map: paperSign(null), roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2 });
  M.perforated = new THREE.MeshStandardMaterial({ color: 0xe4e4e0, roughness: 0.5, metalness: 0.3 });
  return M;
}
