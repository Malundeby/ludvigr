// Flymodellene i Flysimulator. Alle har x fremover, hjul 4 under midten og cockpitkamera ved (13.4, 0.95).
// Kropp og vinger formes som på ekte fly: avrundede tverrsnitt og vingeprofiler, med lakk, vinduer og dører tegnet som tekstur.
import * as THREE from './lib/three.module.js';

const PI = Math.PI, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const std = o => new THREE.MeshStandardMaterial({ roughness: 0.75, metalness: 0, envMapIntensity: 0.6, ...o });
const paint = (color, o) => std({ color, roughness: 0.3, metalness: 0.12, envMapIntensity: 1.05, ...o });
const MAT = {
  white: paint(0xf4f6f9), wing: std({ color: 0xbcc3cc, roughness: 0.42, metalness: 0.35, envMapIntensity: 0.9 }),
  chrome: std({ color: 0xe3e7ec, roughness: 0.18, metalness: 0.9, envMapIntensity: 1.2 }), dark: std({ color: 0x23262b, roughness: 0.5, metalness: 0.5 }),
  hot: std({ color: 0x6a5f58, roughness: 0.35, metalness: 0.85, envMapIntensity: 1 }), tyre: std({ color: 0x151515, roughness: 0.9 }), strut: std({ color: 0xc9ced6, roughness: 0.35, metalness: 0.7 }),
  glass: std({ color: 0x101c2a, roughness: 0.05, metalness: 0.7, envMapIntensity: 1.7 }), flap: std({ color: 0xa9b1bb, roughness: 0.45, metalness: 0.35, envMapIntensity: 0.9 }),
};
const add = (g, geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); g.add(m); return m; };
const box = (g, w, h, d, mat, x, y, z) => add(g, new THREE.BoxGeometry(w, h, d), mat, x, y, z);

function finish(pos, idx, uv, test) {                // lager glatte normaler, og snur flatene hvis de peker innover
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); if (uv) g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  if (test(g.attributes.normal, g.attributes.position) < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i]; idx[i] = idx[i + 1]; idx[i + 1] = t; } g.setIndex(idx); g.computeVertexNormals(); }
  return g;
}
// Kropp: st = [x, halv høyde, halv bredde, midten i y], fra hale til nese
function loft(st, rings = 44, seg = 28) {
  const n = st.length, pos = [], uv = [], idx = [], x0 = st[0][0], x1 = st[n - 1][0];
  const cr = (k, f, c) => { const p = i => st[clamp(i, 0, n - 1)][c], a = p(k - 1), b = p(k), d = p(k + 1), e = p(k + 2), h = st[Math.min(k + 1, n - 1)][0] - st[k][0] || 1, m1 = (d - a) / ((st[Math.min(k + 1, n - 1)][0] - st[Math.max(k - 1, 0)][0]) || 1) * h, m2 = (e - b) / ((st[Math.min(k + 2, n - 1)][0] - st[k][0]) || 1) * h, f2 = f * f, f3 = f2 * f;
    return (2 * f3 - 3 * f2 + 1) * b + (f3 - 2 * f2 + f) * m1 + (3 * f2 - 2 * f3) * d + (f3 - f2) * m2; };
  const rows = []; for (let i = 0; i <= rings; i++) { let t = i / rings; t = t - Math.sin(t * PI * 2) * 0.11; rows.push(x0 + (x1 - x0) * t); }        // tettest i nese og hale
  rows.forEach((x, r) => { let k = 0; while (k < n - 2 && x > st[k + 1][0]) k++; const f = clamp((x - st[k][0]) / (st[k + 1][0] - st[k][0]), 0, 1), ry = Math.max(0.004, cr(k, f, 1)), rz = Math.max(0.004, cr(k, f, 2)), yc = cr(k, f, 3);
    for (let j = 0; j <= seg; j++) { const a = j / seg * PI * 2; pos.push(x, yc - Math.cos(a) * ry, Math.sin(a) * rz); uv.push((x - x0) / (x1 - x0), j / seg);
      if (r && j) { const p = r * (seg + 1) + j, q = p - seg - 1; idx.push(q - 1, q, p - 1, q, p, p - 1); } } });
  const g = finish(pos, idx, uv, (N, P) => { const i = (rings >> 1) * (seg + 1) + (seg >> 2); return N.getZ(i); }), N = g.attributes.normal;
  for (let r = 0; r <= rings; r++) { const a = r * (seg + 1), b = a + seg, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); }
  return g;
}
// Vinge: s = [ut fra midten, forkant x, dybde, y, tykkelse, helling]. side: 1 høyre, -1 venstre, 0 halefinne som står rett opp
const FOIL = (() => { const up = [], N = 9; for (let i = 0; i <= N; i++) { const x = (1 - Math.cos(i / N * PI)) / 2; up.push([x, 5 * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x ** 3 - 0.1036 * x ** 4)]); } return [...up.slice().reverse(), ...up.slice(1).map(([x, y]) => [x, -y])]; })();
function foil(secs, side) {
  const M = FOIL.length, pos = [], idx = [];
  secs.forEach(([w, x, c, y, t = 0.11, roll = 0], r) => FOIL.forEach(([fx, fy], j) => { const h = fy * t * c, camber = side ? Math.sin(fx * PI) * 0.015 * c : 0;
    if (side) pos.push(x - fx * c, y + (h + camber) * Math.cos(roll), side * (w - (h + camber) * Math.sin(roll))); else pos.push(x - fx * c, w, h + y);
    if (r && j) { const p = r * M + j, q = p - M; idx.push(q - 1, q, p - 1, q, p, p - 1); } }));
  const L = (secs.length - 1) * M; for (let j = 0; j < M >> 1; j++) { const a = L + j, b = L + j + 1, c = L + M - 1 - j, d = c - 1; idx.push(a, b, c, b, d, c, a, c, b, b, c, d); }
  return finish(pos, idx, null, N => { const i = 5; return side ? N.getY(i) : N.getZ(i); });
}
const wing = (g, secs, mat) => { for (const s of [-1, 1]) add(g, foil(secs, s), mat); };
const lathe = (pts, seg = 28) => new THREE.LatheGeometry(pts.map(([x, r]) => new THREE.Vector2(r, x)), seg).rotateZ(-PI / 2);   // [x, radius] fra bak til foran

// --- lakk: tekstur rundt hele kroppen ---
const texCache = {};
function livery(key, W, H, x0, x1, R, draw) {
  if (texCache[key]) return texCache[key];
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d"), px = x => (x - x0) / (x1 - x0) * W, pm = W / (x1 - x0);
  const ang = y => Math.acos(clamp(-y / R, -1, 1)) / (PI * 2), py = (y, s) => { const v = ang(y); return H * (1 - (s > 0 ? v : 1 - v)); };
  const T = { g, W, H, px, pm, py,
    band(y0, y1, c, xa = x0, xb = x1) { g.fillStyle = c; for (const s of [-1, 1]) { const a = py(y0, s), b = py(y1, s); g.fillRect(px(xa), Math.min(a, b), px(xb) - px(xa), Math.abs(b - a)); } },
    poly(pts, c, stroke) { for (const s of [-1, 1]) { g.beginPath(); pts.forEach(([x, deg]) => { const v = deg / 360; g.lineTo(px(x), H * (1 - (s > 0 ? v : 1 - v))); }); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 3; g.stroke(); } } },
    rr(x, y, w, h, r, c, stroke, lw = 2) { for (const s of [-1, 1]) { const X = px(x) - w * pm / 2, hh = h / R / (PI * 2) * H, Y = py(y, s) - hh / 2, ww = w * pm, q = r * pm; g.beginPath(); g.moveTo(X + q, Y); g.arcTo(X + ww, Y, X + ww, Y + hh, q); g.arcTo(X + ww, Y + hh, X, Y + hh, q); g.arcTo(X, Y + hh, X, Y, q); g.arcTo(X, Y, X + ww, Y, q); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } } },
    windows(xa, xb, y, step, w, h) { for (let x = xa; x <= xb; x += step) { T.rr(x, y, w + 0.12, h + 0.14, 0.14, "#cfd5dc"); T.rr(x, y, w, h, 0.12, "#17222f"); } },
    door(x, y, w, h) { T.rr(x, y, w, h, 0.16, null, "#8e98a5", 2.4); T.rr(x, y + h * 0.18, 0.24, 0.32, 0.08, "#17222f"); T.rr(x + w * 0.28, y - h * 0.05, 0.16, 0.07, 0.03, "#8e98a5"); },
    text(t, x, y, size, c) { for (const s of [-1, 1]) { g.save(); g.translate(px(x), py(y, s)); if (s < 0) g.rotate(PI); g.scale(1, (H / (PI * 2 * R)) / pm); g.fillStyle = c; g.font = `italic 900 ${size * pm}px "Trebuchet MS", Arial, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, 0, 0); g.restore(); } },
    seams(step) { g.fillStyle = "rgba(90,100,115,.16)"; for (let x = x0; x < x1; x += step) g.fillRect(px(x), 0, 1.4, H); for (const v of [0.12, 0.3, 0.42, 0.58, 0.7, 0.88]) g.fillRect(0, H * v, W, 1.2); } };
  draw(T); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return texCache[key] = t;
}
const lacq = (map, o) => { const m = std({ color: 0xffffff, map, roughness: 0.28, metalness: 0.1, envMapIntensity: 1, ...o }); m.userData.aniso = 8; return m; };
const css = c => "#" + new THREE.Color(c).getHexString();
const FAN = (() => { let t; return () => { if (t) return t; const cv = document.createElement("canvas"); cv.width = cv.height = 256; const g = cv.getContext("2d"); g.fillStyle = "#0c0e12"; g.fillRect(0, 0, 256, 256); g.translate(128, 128);
  for (let i = 0; i < 24; i++) { g.rotate(PI / 12); const q = g.createLinearGradient(0, 0, 26, 0); q.addColorStop(0, "#9aa3ae"); q.addColorStop(1, "#2a2e35"); g.fillStyle = q; g.beginPath(); g.moveTo(0, 20); g.quadraticCurveTo(24, 70, 10, 126); g.lineTo(26, 122); g.quadraticCurveTo(34, 70, 7, 20); g.fill(); }
  g.fillStyle = "#3a3f47"; g.beginPath(); g.arc(0, 0, 36, 0, 7); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 6; g.beginPath(); for (let a = 0; a < 7; a += 0.2) g.lineTo(Math.cos(a) * a * 4.6, Math.sin(a) * a * 4.6); g.stroke();
  t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }; })();

function engine(g, x, y, z, r, len, cow) {           // turbinmotor med blank leppe, vifte, eksosrør og feste
  const b = -len / 2, f = len / 2, at = geo => geo.translate(x, y, z);
  add(g, at(lathe([[b, r * 0.72], [b + len * 0.25, r * 0.9], [0, r * 1.02], [f - len * 0.18, r], [f - len * 0.1, r * 0.98]])), cow);
  add(g, at(lathe([[f - len * 0.1, r * 0.98], [f - len * 0.02, r * 0.92], [f, r * 0.86], [f - len * 0.02, r * 0.81], [f - len * 0.1, r * 0.79]])), MAT.chrome);
  const inn = add(g, at(lathe([[f - len * 0.1, r * 0.79], [f - len * 0.25, r * 0.78]])), MAT.dark); inn.material.side = THREE.DoubleSide;
  add(g, at(new THREE.CircleGeometry(r * 0.79, 28).rotateY(PI / 2).translate(f - len * 0.24, 0, 0)), std({ map: FAN(), roughness: 0.4, metalness: 0.5 }));
  add(g, at(lathe([[b - len * 0.24, r * 0.4], [b - len * 0.05, r * 0.52], [b + len * 0.05, r * 0.56]])), MAT.hot);
  add(g, at(lathe([[b - len * 0.42, 0.01], [b - len * 0.2, r * 0.26], [b, r * 0.3]])), MAT.hot);
  add(g, at(new THREE.RingGeometry(r * 0.4, r * 0.72, 24).rotateY(-PI / 2).translate(b + 0.02, 0, 0)), MAT.dark);
}
// Hjul: [x, z, topp, antall aksler]. Alltid to dekk ved siden av hverandre, slik som på ekte fly
function gear(g, list, r, twin = true) {
  const out = [], dyn = (geo, mat, x, y, z) => { const m = add(g, geo, mat, x, y, z); m.userData.dyn = true; out.push(m); return m; };
  list.forEach(([x, z, top = -1.5, ax = 1]) => { const bot = -4 + r, legs = [], tyres = [], hubs = [];
    legs.push(new THREE.CylinderGeometry(0.16, 0.16, top - bot - 0.6, 12).translate(0, (top + bot + 0.6) / 2, 0), new THREE.CylinderGeometry(0.1, 0.1, 0.8, 12).translate(0, bot + 0.35, 0), new THREE.CylinderGeometry(0.07, 0.07, Math.hypot(1.1, 1.2), 8).rotateZ(-0.75).translate(-0.5, bot + 1.15, 0));
    for (let a = 0; a < ax; a++) { const ox = (a - (ax - 1) / 2) * r * 2.3; legs.push(new THREE.CylinderGeometry(0.07, 0.07, twin ? 0.9 : 0.5, 8).rotateX(PI / 2).translate(ox, bot, 0));
      for (const s of twin ? [-1, 1] : [0]) { tyres.push(new THREE.TorusGeometry(r * 0.68, r * 0.32, 10, 22).translate(ox, bot, s * 0.36)); hubs.push(new THREE.CylinderGeometry(r * 0.5, r * 0.5, r * 0.42, 14).rotateX(PI / 2).translate(ox, bot, s * 0.36)); } }
    if (ax > 1) legs.push(new THREE.BoxGeometry(r * 2.3 * (ax - 1), 0.12, 0.14).translate(0, bot, 0));
    dyn(join(legs), MAT.strut, x, 0, z); dyn(join(tyres), MAT.tyre, x, 0, z); dyn(join(hubs), MAT.chrome, x, 0, z); });
  return out;
}
function join(gs) {
  const pos = [], nor = [], uv = []; gs.forEach(q => { const g = q.index ? q.toNonIndexed() : q; pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); uv.push(...g.attributes.uv.array); });
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); return g;
}
const bulb = (g, c, r, x, y, z) => { const m = add(g, new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({ color: c }), x, y, z); m.userData.dyn = true; return m; };
function lights(g, tx, ty, tz, land) {               // rød venstre, grønn høyre og hvite landingslys med skinn
  const nav = [bulb(g, 0xff2222, 0.2, tx, ty, -tz), bulb(g, 0x22ff55, 0.2, tx, ty, tz)], ll = [];
  land.forEach(([x, y, z]) => { const s = new THREE.Sprite(GLOW()); s.position.set(x, y, z); s.scale.set(5, 5, 1); s.visible = false; g.add(s); ll.push(s); });
  return { nav, land: ll };
}
const GLOW = (() => { let m; return () => { if (m) return m; const cv = document.createElement("canvas"); cv.width = cv.height = 64; const g = cv.getContext("2d"), q = g.createRadialGradient(32, 32, 1, 32, 32, 32); q.addColorStop(0, "rgba(255,255,255,1)"); q.addColorStop(0.15, "rgba(255,252,230,.8)"); q.addColorStop(0.4, "rgba(255,245,200,.2)"); q.addColorStop(1, "rgba(255,240,190,0)"); g.fillStyle = q; g.fillRect(0, 0, 64, 64);
  return m = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }); }; })();
function finLogo(g, x, y, r, z = 0.32) {
  if (!finLogo.m) { const cv = document.createElement("canvas"); cv.width = cv.height = 128; const c = cv.getContext("2d"); c.fillStyle = "#fff"; c.beginPath(); c.arc(64, 64, 60, 0, 7); c.fill(); c.fillStyle = "#16306e"; c.font = "italic 900 66px Arial"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("LR", 60, 68); finLogo.m = std({ map: new THREE.CanvasTexture(cv), transparent: true, roughness: 0.3, polygonOffset: true, polygonOffsetFactor: -2 }); }
  for (const s of [-1, 1]) { const m = add(g, new THREE.CircleGeometry(r, 28), finLogo.m, x, y, s * z); if (s < 0) m.rotation.y = PI; }
}
const COCK = [[[15.9, 141], [16.62, 143], [16.35, 177], [15.55, 177]], [[14.95, 124], [16.0, 130], [15.75, 139], [15.0, 150]], [[14.2, 121], [14.82, 123], [14.85, 147], [14.45, 141]]];
const pilotGlass = (T, L = COCK) => L.forEach(p => T.poly(p, "#0d1722", "#aab2bd"));

// ---------- Rutefly ----------
let LG = null;
export function liner(color, tailColor) {
  const g = new THREE.Group(), col = css(color), tail = css(tailColor || color), cow = paint(color), R = 2;
  if (!LG) LG = { body: loft([[-23, 0.22, 0.2, 1.05], [-21, 0.55, 0.5, 0.95], [-17.5, 1.15, 1.08, 0.66], [-13.5, 1.72, 1.68, 0.26], [-10, 1.98, 1.98, 0.02], [-7, 2, 2, 0], [2, 2, 2, 0], [10, 2, 2, 0], [12.8, 1.96, 1.93, -0.02], [14.6, 1.78, 1.76, -0.12], [16.2, 1.36, 1.4, -0.32], [17.6, 0.94, 0.98, -0.5], [18.5, 0.55, 0.58, -0.6], [18.95, 0.2, 0.22, -0.64], [19.05, 0.01, 0.01, -0.64]], 60, 32) };
  const map = livery("liner" + color + tail, 2048, 512, -23, 19.05, R, T => { const c = T.g; c.fillStyle = "#f5f7fa"; c.fillRect(0, 0, T.W, T.H);
    T.band(-2, -1.05, "#c4cbd5"); T.poly([[-23, 0], [-23, 180], [-15.5, 180], [-12.5, 90], [-9.5, 40], [-7.5, 0]], tail); T.poly([[-7.5, 0], [-9.5, 40], [-12.5, 90], [-15.5, 180], [-14.6, 180], [-11.6, 90], [-8.6, 40], [-6.6, 0]], col); T.band(-1.12, -0.98, col, -8.4, 18.4);
    T.seams(3.1); T.windows(-11.2, 11.8, 0.52, 0.86, 0.34, 0.5); T.door(13.2, 0.1, 0.95, 2); T.door(-13, 0.25, 0.85, 1.7); T.door(-1.6, 0.4, 0.62, 1.1); T.text("LUDVIG AIR", 6.2, 1.38, 1.05, col); pilotGlass(T); });
  add(g, LG.body, lacq(map));
  wing(g, [[0, 3.6, 8.6, -1.35, 0.1], [2, 2.6, 7.4, -1.3, 0.12], [6, 0.5, 5, -1.02, 0.115], [16.6, -5, 1.95, -0.2, 0.1], [17.35, -5.6, 1.55, 0.12, 0.09, 0.7], [17.75, -6.7, 0.75, 1.9, 0.08, 1.3]], MAT.wing);
  add(g, loft([[-7.6, 0.05, 0.1, -1.6], [-5, 0.55, 1.3, -1.6], [0, 0.72, 1.75, -1.62], [4, 0.5, 1.2, -1.6], [6, 0.05, 0.1, -1.6]], 18, 16), MAT.white);
  for (const s of [-1, 1]) { engine(g, 1.6, -2.42, s * 6.2, 1.06, 3.9, cow); box(g, 3.6, 0.75, 0.2, MAT.white, 0.4, -1.42, s * 6.2);
    for (const z of [3.8, 8.2, 11.6]) add(g, loft([[-1.6, 0.02, 0.02, 0], [0, 0.2, 0.13, 0], [1.6, 0.03, 0.03, 0.1]], 10, 10), MAT.white, -3.9 - Math.max(0, z - 6) * 0.09, -1.4 + z * 0.055, s * z); }
  add(g, foil([[0.9, -13.2, 8.4, 0, 0.1], [2, -15.6, 5.8, 0, 0.1], [8.4, -20.6, 2.7, 0, 0.09]], 0), paint(tailColor || color)); finLogo(g, -19.4, 5, 0.95);
  wing(g, [[0.3, -17.4, 4.2, 0.95, 0.09], [6.6, -21.1, 1.7, 1.45, 0.08]], MAT.wing);
  const u = g.userData, door = box(g, 0.1, 0.1, 0.1, std({ color: 0xccccdd }), 10, 0, 1.5); door.userData.dyn = true; u.door = door;
  u.gear = gear(g, [[13.4, 0, -1.6], [-2.2, -2.5, -1.2, 1], [-2.2, 2.5, -1.2, 1]], 0.58);
  u.flaps = []; for (const s of [-1, 1]) for (const [x, y, z, w, r, d] of [[-4.75, -1.28, 4.1, 3.6, 0.02, 1.25], [-5.35, -0.92, 9, 5.4, 0.2, 0.95]]) { const p = new THREE.Group(); p.position.set(x + d * 0.85, y, s * z); p.rotation.y = -s * r; p.rotation.x = -s * 0.075; g.add(p); u.flaps.push(add(p, new THREE.BoxGeometry(d, 0.09, w).translate(-d / 2, 0, 0), MAT.flap)); }
  Object.assign(u, lights(g, -5.7, 0.05, 17.4, [[3.8, -1.2, -2.6], [3.8, -1.2, 2.6]])); u.strobe = bulb(g, 0xffffff, 0.24, -23.1, 1.1, 0);
  return g;
}

// ---------- Jumbojet ----------
export function jumbo() {
  const g = new THREE.Group(), C = 0x1a5fb4, blue = paint(C), col = css(C), R = 2.4;
  const map = livery("jumbo", 2048, 512, -31, 20.2, R, T => { const c = T.g; c.fillStyle = "#f5f7fa"; c.fillRect(0, 0, T.W, T.H); T.band(-2.4, -1.3, "#c4cbd5"); T.band(-0.55, 0.05, col, -31, 18.6); T.band(-0.85, -0.67, "#e8b321", -31, 18.4); T.poly([[-31, 0], [-31, 180], [-23, 180], [-20.5, 90], [-17, 0]], col); T.seams(3.4);
    T.windows(-19, 14.2, 0.48, 0.92, 0.36, 0.52); for (const x of [15.6, 7.4, -3, -12.6]) T.door(x, 0.2, 1, 2); T.text("LUDVIG AIR", -8, 1.68, 1.15, col); });
  add(g, loft([[-31, 0.25, 0.22, 1.2], [-28, 0.75, 0.7, 1.02], [-23.5, 1.5, 1.45, 0.62], [-18.5, 2.18, 2.18, 0.16], [-14, 2.4, 2.4, 0], [12, 2.4, 2.4, 0], [15, 2.2, 2.2, -0.1], [17.4, 1.65, 1.7, -0.38], [19, 0.98, 1.04, -0.68], [19.9, 0.4, 0.45, -0.85], [20.2, 0.01, 0.01, -0.88]], 60, 32), lacq(map));
  const hump = livery("hump", 1024, 256, -9, 18.2, 1.9, T => { const c = T.g; c.fillStyle = "#f5f7fa"; c.fillRect(0, 0, T.W, T.H); T.seams(3.4); T.windows(-3, 12.4, 0.42, 0.92, 0.34, 0.44); pilotGlass(T, [[[15.75, 122], [16.75, 118], [16.2, 177], [15.2, 177]], [[14.6, 118], [15.6, 117], [15.05, 148], [14.65, 146]], [[13.8, 118], [14.45, 118], [14.5, 143], [13.95, 138]]]); });
  add(g, loft([[-9, 0.1, 0.1, 1.9], [-5, 0.95, 1.2, 1.85], [0, 1.55, 1.75, 1.75], [6, 1.72, 1.88, 1.75], [12, 1.7, 1.86, 1.72], [14.6, 1.5, 1.7, 1.55], [16.6, 0.98, 1.28, 1.05], [18.2, 0.05, 0.1, 0.4]], 40, 28), lacq(hump));
  wing(g, [[0, 7.5, 12.6, -1.7, 0.1], [2.4, 6, 11, -1.62, 0.115], [8.5, 1.4, 6.6, -1.2, 0.11], [22.6, -8.6, 2.5, -0.1, 0.1], [23.4, -9.6, 1.6, 0.35, 0.09, 0.8], [23.7, -10.6, 0.8, 1.8, 0.08, 1.35]], MAT.wing);
  for (const s of [-1, 1]) for (const [x, y, z] of [[4.4, -2.55, 8], [-0.9, -2.0, 15]]) { engine(g, x, y, s * z, 0.98, 3.8, blue); box(g, 3.4, 0.75, 0.2, MAT.white, x - 1.6, y + 1.1, s * z); }
  add(g, foil([[1.3, -20, 9.6, 0, 0.1], [3, -23.2, 6.6, 0, 0.1], [10.6, -28.8, 3.1, 0, 0.09]], 0), blue); finLogo(g, -27.2, 6.4, 1.2, 0.38);
  wing(g, [[0.4, -23.6, 5.6, 1.05, 0.09], [8.8, -28.8, 2.1, 1.8, 0.08]], MAT.wing);
  g.userData = { gear: gear(g, [[14, 0, -2], [-1, -2.8, -1.6, 2], [-1, 2.8, -1.6, 2], [-4.2, -1.5, -1.8, 2], [-4.2, 1.5, -1.8, 2]], 0.55), strobe: bulb(g, 0xffffff, 0.26, -31.1, 1.25, 0), ...lights(g, -9.6, 0.3, 23.5, [[6.6, -1.6, -3.4], [6.6, -1.6, 3.4]]) };
  return g;
}

// ---------- Overlydsfly ----------
export function supersonic(flames) {
  const g = new THREE.Group(), C = 0xd7263d, red = paint(C), col = css(C), metal = std({ color: 0x59606a, roughness: 0.3, metalness: 0.8, envMapIntensity: 1 });
  const map = livery("super", 2048, 512, -25, 27, 1.6, T => { const c = T.g; c.fillStyle = "#f7f8fa"; c.fillRect(0, 0, T.W, T.H); T.poly([[-25, 84], [16, 90], [25, 92], [16, 102], [-25, 118]], col); T.poly([[-25, 72], [14, 84], [14, 87], [-25, 80]], "#1b2f66"); T.seams(3.3); T.windows(-13, 12.5, 0.72, 0.7, 0.24, 0.32); T.door(14, 0.25, 0.8, 1.7); T.door(-14.4, 0.3, 0.7, 1.5); T.text("SUPERSONIC", 3, 1.28, 0.75, "#1b2f66"); pilotGlass(T, [[[16.2, 140], [18, 146], [17.4, 177], [16.1, 177]], [[15, 126], [16.1, 130], [16, 152], [15.1, 150]]]); });
  add(g, loft([[-25, 0.05, 0.05, 0.75], [-20, 0.75, 0.75, 0.45], [-14, 1.45, 1.45, 0.1], [-9, 1.6, 1.6, 0], [12, 1.6, 1.6, 0], [15.6, 1.45, 1.42, 0], [18.4, 1.02, 1.02, -0.18], [22, 0.58, 0.58, -0.4], [25.4, 0.2, 0.2, -0.58], [27, 0.01, 0.01, -0.64]], 60, 28), lacq(map));
  wing(g, [[0.4, 14, 30.5, -0.95, 0.03], [2, 9.8, 26.4, -0.95, 0.035], [4, 2.6, 19.4, -0.92, 0.035], [7, -3.4, 13.4, -0.86, 0.035], [10, -8.2, 8.4, -0.8, 0.035], [12.4, -12.4, 4, -0.74, 0.035], [13.2, -14.8, 1.4, -0.72, 0.04]], paint(0xeef0f3));
  const out = []; for (const s of [-1, 1]) { box(g, 7.6, 1.25, 2.7, metal, -11.6, -1.75, s * 5); box(g, 0.1, 1, 1.15, MAT.dark, -7.76, -1.78, s * 4.35); box(g, 0.1, 1, 1.15, MAT.dark, -7.76, -1.78, s * 5.65); for (const z of [4.35, 5.65]) { add(g, lathe([[-1.5, 0.48], [0, 0.6]]), MAT.hot, -15.3, -1.72, s * z).material.side = THREE.DoubleSide; out.push([-16.6, -1.72, s * z]); } }
  add(g, foil([[1, -9.5, 13, 0, 0.035], [2.2, -13.2, 9.4, 0, 0.04], [7.8, -20.2, 3.4, 0, 0.04]], 0), red); finLogo(g, -18.6, 4, 0.8, 0.24);
  g.userData = { gear: gear(g, [[12, 0, -1.2], [-5.4, -4.6, -0.9, 2], [-5.4, 4.6, -0.9, 2]], 0.5), strobe: bulb(g, 0xffffff, 0.22, -25, 0.8, 0), flame: flames(out, g), ...lights(g, -15.2, -0.72, 13.2, [[6, -1.3, -2.4], [6, -1.3, 2.4]]) };
  return g;
}

function prop(g, x, y, z, R, blades, spin = MAT.chrome) {
  const p = new THREE.Group(); p.position.set(x, y, z); p.userData.dyn = true; const list = [];
  for (let i = 0; i < blades; i++) list.push(foil([[0.25, 0.09, 0.2, 0, 0.5], [R * 0.45, 0.16, 0.36, 0, 0.18], [R * 0.85, 0.13, 0.32, 0, 0.1], [R, 0.06, 0.16, 0, 0.1]], 0).toNonIndexed().rotateY(1.05).rotateX(i / blades * PI * 2));
  list.forEach(q => q.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(q.attributes.position.count * 2), 2)));
  add(p, join(list), MAT.dark); add(p, lathe([[-0.15, 0.36], [0.2, 0.34], [0.6, 0.18], [0.8, 0.01]]), spin);
  add(p, new THREE.RingGeometry(R * 0.93, R, 40).rotateY(PI / 2), new THREE.MeshBasicMaterial({ color: 0xffd23c, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }));
  add(p, new THREE.CircleGeometry(R * 0.93, 36).rotateY(PI / 2), new THREE.MeshBasicMaterial({ color: 0xdfe8f0, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }));
  g.add(p); return p;
}
// ---------- Propellfly ----------
export function turboprop() {
  const g = new THREE.Group(), Y = 0xf2b705, yel = paint(Y), col = css(Y);
  const map = livery("prop", 2048, 512, -11.5, 18.6, 1.9, T => { const c = T.g; c.fillStyle = "#f7f8fa"; c.fillRect(0, 0, T.W, T.H); T.poly([[-11.5, 0], [-11.5, 180], [-3, 180], [2, 90], [18.6, 62], [18.6, 0]], col); T.poly([[-3, 180], [2, 90], [18.6, 62], [18.6, 67], [3, 96], [-1.8, 180]], "#1b2f66"); T.seams(2.3); T.windows(1.4, 12.2, 0.55, 0.95, 0.42, 0.55); T.door(13.4, 0.05, 0.95, 2); T.door(-0.4, 0.2, 0.9, 1.8); T.text("LUDVIG AIR", 7.4, 1.4, 0.9, "#1b2f66"); pilotGlass(T, [[[16.0, 138], [16.75, 140], [16.4, 177], [15.6, 177]], [[14.95, 118], [16.1, 124], [15.8, 137], [15.05, 148]]]); });
  add(g, loft([[-11.5, 0.15, 0.15, 0.85], [-8, 0.72, 0.65, 0.65], [-3, 1.45, 1.4, 0.26], [2, 1.88, 1.86, 0.02], [5, 1.9, 1.9, 0], [12.4, 1.9, 1.9, 0], [14.6, 1.76, 1.72, -0.1], [16.4, 1.2, 1.26, -0.36], [17.7, 0.72, 0.78, -0.55], [18.4, 0.28, 0.3, -0.64], [18.6, 0.01, 0.01, -0.66]], 50, 30), lacq(map));
  wing(g, [[0, 9.3, 4.3, 2, 0.14], [6, 9.2, 4, 2.08, 0.14], [16, 8.5, 2, 2.5, 0.12], [16.4, 8.1, 1, 2.56, 0.1]], MAT.wing); add(g, loft([[4, 0.05, 0.1, 1.8], [6, 0.42, 1, 1.85], [8.5, 0.45, 1.1, 1.88], [10.4, 0.05, 0.1, 1.8]], 16, 14), MAT.white);
  const props = []; for (const s of [-1, 1]) { add(g, loft([[4.2, 0.12, 0.1, 1.75], [6, 0.52, 0.5, 1.62], [8.6, 0.85, 0.78, 1.55], [10.6, 0.68, 0.62, 1.62], [11.3, 0.4, 0.4, 1.62]], 22, 20), yel, 0, 0, s * 6); box(g, 0.1, 0.28, 0.55, MAT.dark, 11.02, 1.08, s * 6); add(g, lathe([[-0.8, 0.16], [0, 0.2]]), MAT.hot, 6.4, 1.05, s * 6.55); props.push(prop(g, 11.45, 1.62, s * 6, 2.3, 6)); }
  add(g, foil([[0.9, -3.4, 7.4, 0, 0.1], [2, -5.6, 4.9, 0, 0.11], [7, -7.6, 3, 0, 0.1]], 0), yel); finLogo(g, -8.2, 4.6, 0.8, 0.3); wing(g, [[0, -6.8, 3.4, 7.05, 0.1], [5.4, -7.8, 1.8, 7.05, 0.1]], MAT.wing);
  g.userData = { gear: gear(g, [[14, 0, -1.5], [6.4, -2.6, -0.9], [6.4, 2.6, -0.9]], 0.55), strobe: bulb(g, 0xffffff, 0.22, -10.6, 7.3, 0), props, ...lights(g, 7.6, 2.55, 16.5, [[9.4, 1.9, -4], [9.4, 1.9, 4]]) };
  for (const s of [-1, 1]) box(g, 2.2, 0.6, 0.9, yel, 6.4, -1.1, s * 2.1);
  return g;
}

// ---------- Jagerfly ----------
export function fighter(flames) {
  const g = new THREE.Group(), grey = std({ color: 0x7f8a96, roughness: 0.5, metalness: 0.25, envMapIntensity: 0.9 }), dk = std({ color: 0x565f69, roughness: 0.5, metalness: 0.3 });
  const map = livery("jager", 2048, 512, -5, 23, 1.4, T => { const c = T.g; c.fillStyle = "#87929d"; c.fillRect(0, 0, T.W, T.H); T.band(-1.4, -0.35, "#a3acb5"); c.fillStyle = "rgba(78,88,99,.55)"; for (const [x, v, a, b] of [[0, 0.5, 190, 60], [5, 0.42, 160, 50], [8, 0.6, 210, 46], [13, 0.5, 120, 70], [17, 0.55, 150, 40]]) { c.beginPath(); c.ellipse(T.px(x), T.H * v, a, b, 0.2, 0, 7); c.fill(); }
    T.seams(1.7); T.poly([[19.6, 0], [19.6, 180], [23, 180], [23, 0]], "#59626c"); T.text("14", 17, -0.05, 0.9, "#39424c"); T.poly([[17.8, 150], [20, 160], [20, 180], [17.6, 180]], "#2f363e"); });
  add(g, loft([[-5, 1.05, 1.5, 0], [-1, 1.2, 1.75, 0], [4, 1.32, 1.72, 0], [9, 1.3, 1.45, 0], [13, 1.18, 1.18, -0.02], [16.5, 0.98, 0.98, -0.12], [19.6, 0.62, 0.62, -0.25], [22, 0.22, 0.22, -0.34], [23, 0.01, 0.01, -0.36]], 50, 30), lacq(map, { roughness: 0.5, metalness: 0.25 }));
  add(g, lathe([[0, 0.03], [1.4, 0.01]]), MAT.dark, 22.8, -0.36, 0); add(g, new THREE.CircleGeometry(1, 24).scale(1.45, 1, 1).rotateY(-PI / 2), MAT.dark, -4.98, 0, 0);
  const can = add(g, loft([[9.6, 0.05, 0.05, 0.9], [11.4, 0.72, 0.62, 0.85], [13.6, 1.02, 0.78, 0.82], [15.6, 0.72, 0.62, 0.72], [17.4, 0.05, 0.05, 0.6]], 26, 22), std({ color: 0x24384c, transparent: true, opacity: 0.5, roughness: 0.04, metalness: 0.7, envMapIntensity: 2 })); can.userData.dyn = true;
  add(g, loft([[1, 0.05, 0.1, 1.1], [5, 0.4, 0.6, 1.05], [9, 0.55, 0.66, 1], [10.4, 0.3, 0.5, 0.95]], 14, 16), grey);
  wing(g, [[0.8, 14.5, 18, 0.05, 0.02], [1.5, 11, 15.6, 0.05, 0.03], [2.4, 6.4, 11.4, 0.02, 0.04], [8.3, -2.6, 2.9, -0.05, 0.045]], grey);
  wing(g, [[1.3, -1.2, 4, -0.1, 0.05], [4.9, -4.2, 1.9, -0.25, 0.05]], grey);
  for (const s of [-1, 1]) {
    add(g, loft([[2, 0.4, 0.3, -0.5], [6, 0.72, 0.5, -0.45], [10.2, 0.72, 0.52, -0.42]], 14, 16), dk, 0, 0, s * 1.35); add(g, new THREE.CircleGeometry(0.68, 20).scale(0.7, 1, 1).rotateY(PI / 2), MAT.dark, 10.19, -0.42, s * 1.35);
    add(g, lathe([[-2, 0.5], [-1, 0.66], [0, 0.7]]), MAT.hot, -4.7, 0, s * 0.74).material.side = THREE.DoubleSide;
    const f = add(g, foil([[0, 1.4, 5, 0, 0.05], [4.5, -3.4, 2.1, 0, 0.05]], 0), grey, -1.2, 0.8, s * 1.15); f.rotation.x = s * 0.32;
    const ms = add(g, lathe([[0, 0.15], [2.9, 0.15], [3.3, 0.08], [3.5, 0.01]], 12), MAT.white, -4.6, -0.12, s * 8.4); ms.scale.y = 1; for (const a of [0, PI / 2]) { const q = box(g, 0.5, 0.55, 0.03, MAT.white, -4.3, -0.12, s * 8.4); q.rotation.x = a; }
    [[1.15, 0xba0c2f], [0.78, 0xffffff], [0.44, 0x00205b]].forEach(([r, c], k) => { const d = add(g, new THREE.CircleGeometry(r, 28), std({ color: c, polygonOffset: true, polygonOffsetFactor: -2 - k * 2, polygonOffsetUnits: -2 - k * 2 }), -1.7, 0.22 + 0.012 * k, s * 4.9); d.rotation.x = -PI / 2; });
  }
  g.userData = { gear: gear(g, [[13, 0, -0.9], [1.4, -1.9, -0.7], [1.4, 1.9, -0.7]], 0.48, false), strobe: bulb(g, 0xffffff, 0.16, -5.6, 5.3, 1.15), flame: flames([[-6.8, 0, -0.74], [-6.8, 0, 0.74]], g), ...lights(g, -4, -0.05, 8.3, [[13.3, -2, 0]]) };
  return g;
}

// ---------- Dobbeltdekker ----------
export function biplane() {
  const g = new THREE.Group(), red = paint(0xc41a1a, { roughness: 0.42 }), cream = std({ color: 0xfff1d2, roughness: 0.7 }), wood = std({ color: 0x8a5a2b, roughness: 0.55 }), wire = std({ color: 0xb8bec6, metalness: 0.7, roughness: 0.3 });
  const map = livery("bi", 1024, 512, -5.2, 19.2, 1.5, T => { const c = T.g; c.fillStyle = "#c41a1a"; c.fillRect(0, 0, T.W, T.H); T.poly([[-5.2, 80], [10, 84], [18, 90], [10, 96], [-5.2, 92]], "#fff1d2"); T.seams(1.6); T.text("LR 14", 5, -0.72, 1.1, "#fff1d2"); T.poly([[17.6, 0], [17.6, 180], [19.2, 180], [19.2, 0]], "#9aa1aa"); });
  add(g, loft([[-5.2, 0.35, 0.1, 0.25], [-1, 0.68, 0.4, 0.08], [4, 1.05, 0.82, -0.08], [9, 1.38, 1.22, -0.18], [13, 1.48, 1.38, -0.2], [17, 1.5, 1.46, -0.2], [19.2, 1.46, 1.46, -0.2]], 40, 28), lacq(map, { roughness: 0.42 }));
  add(g, lathe([[-1.2, 1.5], [0, 1.6], [0.9, 1.55], [1.15, 1.42], [1.1, 1.32]]), red, 19.3, -0.2, 0); add(g, new THREE.CircleGeometry(1.4, 28).rotateY(PI / 2), MAT.dark, 19.9, -0.2, 0);
  for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2, m = add(g, new THREE.CylinderGeometry(0.2, 0.24, 0.75, 10), MAT.chrome, 20.05, -0.2 + Math.cos(a) * 0.95, Math.sin(a) * 0.95); m.rotation.x = a; }
  add(g, lathe([[-0.3, 0.45], [0.35, 0.42], [0.5, 0.25]]), MAT.dark, 20.1, -0.2, 0); const pr = prop(g, 20.75, -0.2, 0, 2.9, 2, wood);
  for (const [y, h] of [[3.15, 13], [-1.2, 11.5]]) wing(g, [[0, 18.4, 3.7, y, 0.1], [h - 1.4, 18.4, 3.7, y + 0.25, 0.1], [h - 0.5, 18.1, 3.2, y + 0.28, 0.09], [h, 17.4, 1.9, y + 0.3, 0.08]], red);
  const rod = (a, b, r, m) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), q = add(g, new THREE.CylinderGeometry(r, r, d.length(), 8), m); q.position.copy(A).addScaledVector(d, 0.5); q.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); };
  for (const s of [-1, 1]) {
    for (const z of [4, 9.5]) for (const x of [15.6, 17.7]) rod([x - 0.2, -1.05, s * z], [x, 3.3, s * z], 0.075, wood);
    for (const x of [15.6, 17.7]) rod([x, 0.9, s * 0.8], [x, 3.2, s * 1.1], 0.07, wood);
    for (const x of [15.6, 17.7]) { rod([x, -1, s * 1.4], [x, 3.25, s * 4], 0.02, wire); rod([x, 3.2, s * 1.4], [x, -1, s * 4], 0.02, wire); rod([x, -1, s * 4], [x, 3.35, s * 9.5], 0.02, wire); rod([x, 3.25, s * 4], [x, -0.9, s * 9.5], 0.02, wire); }
    for (const y of [3.52, -0.82]) add(g, new THREE.CircleGeometry(1.15, 28).rotateX(-PI / 2), cream, 16.8, y, s * 8);
    rod([1, 0.4, s * 0.3], [15.6, 3.2, s * 1.2], 0.015, wire);
  }
  add(g, foil([[0.2, -1.6, 4, 0, 0.08], [2.6, -2.6, 3.4, 0, 0.08], [3.8, -3.6, 1.8, 0, 0.07]], 0), red); wing(g, [[0, -1.2, 3.6, 0.25, 0.07], [3.8, -1.8, 2.8, 0.25, 0.07], [4.6, -2.6, 1.5, 0.25, 0.06]], cream);
  const pilot = new THREE.Group(), ball = (r, x, y, z, m) => add(pilot, new THREE.SphereGeometry(r, 18, 14), m, x, y, z), skin = std({ color: 0xf1c27d }), lea = std({ color: 0x6b4423 }); pilot.position.set(12.4, 1.55, 0); pilot.userData.dyn = true;
  ball(0.62, 0, 0.3, 0, skin); ball(0.68, -0.12, 0.4, 0, lea); for (const s of [-1, 1]) ball(0.17, 0.56, 0.38, s * 0.23, MAT.glass); box(pilot, 1.5, 0.22, 0.28, cream, -0.9, -0.25, 0); g.add(pilot);
  add(g, new THREE.TorusGeometry(0.85, 0.1, 10, 24).rotateX(PI / 2).scale(1.25, 1, 1), wood, 12.4, 1.22, 0);
  g.userData = { gear: gear(g, [[15.8, -2.1, -1.3], [15.8, 2.1, -1.3], [-3.4, 0, -0.2]], 0.62, false), props: [pr], pilot, ...lights(g, 17.4, 3.5, 13, [[18.6, -1, -5]]) };
  return g;
}
