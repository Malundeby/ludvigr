// 3D-tegningen i Fra skrot til superdata. Spillreglene ligger i index.html.
// Skrot3D(spill) gir: feste(el), synk(tilstand), bilder(rot), info(el, type), lukkInfo().
window.Skrot3D = ({D, P, ID, trykk}) => {
const T = THREE, rolig = matchMedia('(prefers-reduced-motion:reduce)').matches, full = /[?&]full/.test(location.search);
const R = Math.random, PI = Math.PI;

// ---------- Materialer og former ----------
const K = c => new T.Color(c).convertSRGBToLinear(); // hex til lineær farge
const lager = {};
const M = (c, r = .6, m = 0) => { const k = c + '|' + r + '|' + m; return lager[k] || (lager[k] = new T.MeshStandardMaterial({color: K(c), roughness: r, metalness: m})); };
const lys = (c, i = 1) => new T.MeshStandardMaterial({color: K('#15181b'), emissive: K(c), emissiveIntensity: i, roughness: .5});
const tekstur = (w, h, f) => { const k = document.createElement('canvas'); k.width = w; k.height = h; f(k.getContext('2d'), w, h); const t = new T.CanvasTexture(k); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; };
const masse = (g, m) => { const o = new T.Mesh(g, m); o.castShadow = o.receiveShadow = true; return o; };
const legg = (g, o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); g.add(o); return o; };
// boks med bunnen på y
const boks = (g, w, h, d, m, x = 0, y = 0, z = 0) => legg(g, masse(new T.BoxGeometry(w, h, d), m), x, y + h / 2, z);
const syl = (g, r, h, m, x = 0, y = 0, z = 0, n = 24, r2 = r) => legg(g, masse(new T.CylinderGeometry(r2, r, h, n), m), x, y + h / 2, z);
// avrundet plate med faset kant
const plate = (g, w, h, d, r, m, x = 0, y = 0, z = 0) => {
  const b = Math.min(.05, h * .3), a = w / 2 - b, c = d / 2 - b; r = Math.min(r, a, c);
  const s = new T.Shape(); s.moveTo(-a + r, -c); s.lineTo(a - r, -c); s.quadraticCurveTo(a, -c, a, -c + r); s.lineTo(a, c - r); s.quadraticCurveTo(a, c, a - r, c); s.lineTo(-a + r, c); s.quadraticCurveTo(-a, c, -a, c - r); s.lineTo(-a, -c + r); s.quadraticCurveTo(-a, -c, -a + r, -c);
  const ge = new T.ExtrudeGeometry(s, {depth: h - 2 * b, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: 6});
  ge.rotateX(-PI / 2); ge.translate(0, b, 0);
  return legg(g, masse(ge, m), x, y, z);
};
const flate = (g, w, d, m, x, y, z) => { const o = legg(g, new T.Mesh(new T.PlaneGeometry(w, d), m), x, y, z); o.rotation.x = -PI / 2; o.receiveShadow = true; return o; };
const bilde = (t, r = .6, m = 0) => new T.MeshStandardMaterial({map: t, roughness: r, metalness: m});

const etikett = {};
const lapp = (navn, bg, fg, w = 256, h = 128) => etikett[navn + bg] || (etikett[navn + bg] = bilde(tekstur(w, h, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; let s = 54; do c.font = `700 ${--s}px Rubik,sans-serif`; while (c.measureText(navn).width > w - 24 && s > 12); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(navn, w / 2, h / 2); }), .5));

const kretsBilde = {};
const krets = l => kretsBilde[l] || (kretsBilde[l] = bilde(tekstur(512, 512, (c, w, h) => {
  c.fillStyle = ['#146b3f', '#0f5233', '#17242d'][l - 1]; c.fillRect(0, 0, w, h);
  let s = 7; const q = () => (s = s * 16807 % 2147483647) / 2147483647;
  c.lineWidth = 3; c.strokeStyle = ['#3d9e6b', '#2f8259', '#3d5666'][l - 1];
  for (let i = 0; i < 70; i++) { let x = q() * w, y = q() * h; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 3; j++) { const e = (q() - .5) * 170; if (j % 2) x += e; else y += e; c.lineTo(x, y); } c.stroke(); c.fillStyle = '#d9b45a'; c.beginPath(); c.arc(x, y, 5, 0, 7); c.fill(); }
}), .55, .1));

const skjermBilde = tekstur(512, 320, (c, w, h) => {
  const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#174a86'); g.addColorStop(1, '#f2a65a'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  c.fillStyle = '#ffe9a8'; c.beginPath(); c.arc(370, 130, 34, 0, 7); c.fill();
  c.fillStyle = '#c9541a'; c.beginPath(); c.moveTo(0, 235); c.quadraticCurveTo(140, 130, 290, 220); c.quadraticCurveTo(420, 280, 512, 190); c.lineTo(512, 320); c.lineTo(0, 320); c.fill();
  c.fillStyle = '#7d2c12'; c.beginPath(); c.moveTo(0, 290); c.quadraticCurveTo(200, 210, 512, 280); c.lineTo(512, 320); c.lineTo(0, 320); c.fill();
  for (let i = 0; i < 5; i++) { c.fillStyle = ['#fff', '#ffcf2e', '#7ee081', '#8fd3ff', '#ff9ec4'][i]; c.fillRect(24 + i * 52, 24, 36, 36); }
});

const vifte = (g, r, h, l, x = 0, y = 0, z = 0, ramme = true) => {
  const o = new T.Group(), m = M(['#343b42', '#23282d', '#101316'][l - 1], .5);
  if (ramme) { const t = r * .12; boks(o, 2 * r, h, t, m, 0, 0, r - t / 2); boks(o, 2 * r, h, t, m, 0, 0, -r + t / 2); boks(o, t, h, 2 * r, m, r - t / 2, 0, 0); boks(o, t, h, 2 * r, m, -r + t / 2, 0, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) boks(o, r * .4, h, r * .4, m, a * r * .8, 0, b * r * .8); }
  syl(o, r * .93, .03, M('#0b0d0f', .9), 0, .01, 0, 28);
  const bl = new T.Group(), fm = M(['#a9b2ba', '#dfe4e8', '#ff8a33'][l - 1], .45);
  const s = new T.Shape(); s.moveTo(0, -.12 * r); s.quadraticCurveTo(.5 * r, -.32 * r, .86 * r, -.2 * r); s.lineTo(.84 * r, .24 * r); s.quadraticCurveTo(.45 * r, .16 * r, 0, .12 * r);
  const ge = new T.ExtrudeGeometry(s, {depth: .025, bevelEnabled: false, curveSegments: 5}); ge.rotateX(-PI / 2 + .42);
  for (let i = 0; i < 7; i++) { const b = masse(ge, fm); b.rotation.y = i * PI * 2 / 7; bl.add(b); }
  syl(bl, r * .27, h * .45, M('#e6eaed', .4), 0, -h * .2, 0);
  bl.position.y = h * .62; bl.userData.snurr = 1; o.add(bl); return legg(g, o, x, y, z);
};

const F = {
case(g, w, d, l, t) {
  const m = M(['#969ca3', '#565d65', '#23282d'][l - 1], .45, .35), h = t === 'kab' ? 1.9 : t === 'tram' ? .75 : .5, q = t === 'kab' ? .12 : .1;
  plate(g, w, .13, d, t === 'mram' ? .6 : .25, M(['#7d848b', '#42484f', '#1a1e22'][l - 1], .55, .3));
  const glass = t === 'kab' && l > 2 ? new T.MeshStandardMaterial({color: K('#9fd0ff'), transparent: true, opacity: .25, roughness: .1}) : m;
  boks(g, w, h, q, m, 0, .05, -d / 2 + q / 2); const f = boks(g, w, h, q, glass, 0, .05, d / 2 - q / 2); if (glass !== m) f.castShadow = false;
  boks(g, q, h, d, m, -w / 2 + q / 2, .05, 0); boks(g, q, h, d, m, w / 2 - q / 2, .05, 0);
  if (t === 'kab') {
    for (const a of [-1, 1]) for (const b of [-1, 1]) syl(g, .09, .05, M('#d9dee2', .3, .7), a * (w / 2 - .15), h + .02, b * (d / 2 - .15), 10);
    if (l > 1) for (let i = 0; i < 9; i++) boks(g, .03, h * .7, .3, M('#0d0f11', .9), w / 2 + .005, .3, -d / 2 + .8 + i * (d - 1.6) / 8);
    if (l > 2) { const s = lys('#ff7a1a', .15); s.userData.unik = 1; boks(g, w - .5, .05, .07, s, 0, h - .15, -d / 2 + .2); boks(g, .07, .05, d - .5, s, -w / 2 + .2, h - .15, 0); g.userData.led = [s]; }
  }
},
board(g, w, d, l) {
  const k = Math.min(1, Math.min(w, d) / 3.2), pc = masse(new T.BoxGeometry(w, .1, d), [M('#0f4a2c'), M('#0f4a2c'), krets(l), M('#0f4a2c'), M('#0f4a2c'), M('#0f4a2c')]); legg(g, pc, 0, .05, 0);
  const s = M('#14181c', .35), me = M('#cdd3d8', .3, .75);
  boks(g, .3 * w * Math.min(1, k + .2), .1 * k + .05, .3 * w * Math.min(1, d / w), s, -.08 * w, .1, -.05 * d);
  boks(g, .17 * w, .12 * k, .13 * d, M(['#5d656c', '#3d6fa3', '#ff7a1a'][l - 1], .4, .4), .27 * w, .1, .3 * d);
  for (let i = 0; i < 4; i++) boks(g, .07 * w, (.34 + .1 * (i % 2)) * k, .1 * d, me, -.46 * w, .1, (-.4 + i * .13) * d);
  for (let i = 0; i < 7; i++) syl(g, .035 * w * (k + .2), .24 * k + .03, i % 2 ? M('#c2c9cf', .3, .6) : M('#2c5f9e', .4), (-.32 + i * .09) * w, .1, .42 * d, 12);
  for (let i = 0; i < 10; i++) boks(g, .022 * w, .05, .03 * d, M('#c9a24a', .4, .4), (-.3 + (i * 37 % 70) / 100) * w, .1, (-.42 + (i * 53 % 30) / 100) * d);
},
cpu(g, w, d) { boks(g, w, .07, d, M('#1d6d46', .5)); plate(g, w * .8, .13, d * .8, .1, M('#d7dbde', .28, .8), 0, .07, 0); flate(g, w * .6, d * .3, lapp('CPU', '#c9ced2', '#4c545b'), 0, .206, 0); syl(g, .05, .03, M('#e8b84a'), -w * .43, .07, d * .43, 3); },
fan(g, w, d, l, t) {
  const r = Math.min(w, d) / 2;
  if (t !== 'kj') { vifte(g, r, .45, l); return; }
  if (l === 1) { syl(g, r * .92, .35, M('#b9c0c6', .35, .7), 0, 0, 0, 28); vifte(g, r, .4, 1, 0, .35, 0); }
  else if (l === 2) { for (let i = 0; i < 9; i++) boks(g, r * 1.8, .05, r * 1.8, M('#cfd5da', .3, .8), 0, .12 + i * .1, 0); for (const a of [-.5, 0, .5]) syl(g, .07, 1, M('#c77c48', .3, .8), a * r, 0, .3 * r, 10); vifte(g, r, .35, 2, 0, 1.05, 0); }
  else { syl(g, r * .75, .5, M('#14181b', .4), 0, 0, 0, 32); const m = lys('#ff7a1a', .3); m.userData.unik = 1; g.userData.led = [m]; const o = masse(new T.TorusGeometry(r * .6, .05, 8, 32), m); o.rotation.x = PI / 2; legg(g, o, 0, .52, 0); vifte(g, r * .5, .2, 3, 0, .5, 0, false);
    for (const a of [-.25, .25]) { const c = new T.CatmullRomCurve3([[a, .3, -r * .6], [a, .9, -r * 1.05], [a + .9, 1, -r * 1.12], [a + 2.2, .7, -r * 1.05]].map(p => new T.Vector3(...p))); g.add(masse(new T.TubeGeometry(c, 18, .09, 8), M('#1c2024', .7))); } }
},
ram(g, w, d, l) {
  const pcb = M(['#1a7449', '#1c2023', '#1c2023'][l - 1], .5), gull = M('#e6b94f', .3, .7);
  if (d > w) for (const a of [-1, 1]) { const x = a * w * .27; boks(g, .22 * w, .12, d, M('#20262b'), x, 0, 0); boks(g, .07, .75, d * .95, pcb, x, .1, 0); if (l > 1) { boks(g, .17, .6, d * .95, M(l > 2 ? '#e9edf0' : '#5a626a', .35, .5), x, .25, 0); if (l > 2) { const m = lys('#ff7a1a', .3); m.userData.unik = 1; (g.userData.led = g.userData.led || []).push(m); boks(g, .12, .07, d * .9, m, x, .84, 0); } } else for (let i = 0; i < 6; i++) boks(g, .13, .28, d * .11, M('#121518', .4), x, .35, (-.4 + i * .16) * d); }
  else { boks(g, w, .07, d, pcb, 0, .04, 0); for (let i = 0; i < 4; i++) boks(g, w * .17, .08, d * .5, M('#121518', .35), (-.36 + i * .24) * w, .11, -.08 * d); boks(g, w * .94, .075, d * .13, gull, 0, .04, d * .44); }
},
disk(g, w, d, l, t) {
  if (t === 'ssd') { boks(g, w, .07, d, M('#1a5f41', .5), 0, .04, 0); boks(g, w * .26, .08, d * .62, M('#121518', .35), -w * .24, .11, 0); boks(g, w * .26, .08, d * .62, M('#121518', .35), w * .08, .11, 0); boks(g, w * .07, .075, d * .8, M('#e6b94f', .3, .7), w * .47, .04, 0); if (l > 1) flate(g, w * .62, d * .5, lapp('1 TB', '#ff7a1a', '#1d0f02'), -w * .08, .2, 0); }
  else if (l === 1) { plate(g, w, .42, d, .08, M('#b2b9bf', .35, .6)); syl(g, d * .42, .04, M('#eef1f3', .08, .95), -w * .06, .42, -d * .03, 40); syl(g, d * .1, .07, M('#7a838b', .3, .7), -w * .06, .43, -d * .03); const a = boks(g, d * .55, .05, .09, M('#59626a', .4, .5), w * .2, .48, d * .22); a.rotation.y = .75; syl(g, .13, .1, M('#59626a', .4, .5), w * .37, .42, d * .37); }
  else { plate(g, w, l > 2 ? .16 : .24, d, .08, M('#181c20', .4)); flate(g, w * .8, d * .5, lapp(l > 2 ? 'NVMe 2 TB' : 'SSD 1 TB', l > 2 ? '#e9edf0' : '#ff7a1a', '#1d0f02'), 0, l > 2 ? .17 : .25, 0); }
},
gpu(g, w, d, l) {
  const m = M(['#424a52', '#2a3036', '#14181b'][l - 1], .45); boks(g, w, .08, d, M('#12402a')); plate(g, w * .97, .5, d * .97, .15, m, 0, .08, 0);
  boks(g, .09, 1.1, d * 1.15, M('#d2d7db', .3, .7), -w / 2 - .05, -.25, 0); boks(g, w * .45, .06, .16, M('#e6b94f', .3, .7), -w * .12, .01, d / 2 + .05);
  const n = l, r = Math.min(d * .42, w * .46 / n); for (let i = 0; i < n; i++) vifte(g, r, .18, l, w * ((i + .5) / n - .5) * .92, .56, 0, false);
  if (l > 2) { const s = lys('#ff7a1a', .3); s.userData.unik = 1; g.userData.led = [s]; boks(g, w * .9, .07, .05, s, 0, .42, d / 2); }
},
psu(g, w, d, l) {
  plate(g, w, 1.3, d, .08, M(['#a3aab1', '#3a4147', '#1b1f23'][l - 1], .45, .3)); vifte(g, d * .4, .14, l, -w * .2, 1.29, 0, false);
  flate(g, w * .32, d * .5, lapp(['300 W', '550 W', '850 W'][l - 1], '#f4d23c', '#1b1f24'), w * .3, 1.31, 0);
  const f = ['#f4d23c', '#c8372d', '#1b1f24', '#ff7a1a']; f.forEach((c, i) => { const k = new T.CatmullRomCurve3([[w / 2 - .1, .8, -.3 + i * .16], [w / 2 + .35, .95, -.4 + i * .16], [w / 2 + .75, .4, -.6 + i * .14], [w / 2 + .85, .15, -1 + i * .1]].map(p => new T.Vector3(...p))); g.add(masse(new T.TubeGeometry(k, 14, .05, 6), M(c, .6))); });
},
pcb(g, w, d) { boks(g, w, .08, d, M('#a87a34', .6)); boks(g, w * .24, .42, d * .4, M('#e6c23a', .5), w * -.02, .08, -d * .15); for (const a of [-.4, -.26]) syl(g, d * .12, .5, M('#23292f', .4), w * a, .08, -d * .15); boks(g, .12, .45, d * .7, M('#cdd3d8', .3, .7), w * .24, .08, 0); boks(g, w * .12, .25, d * .3, M('#f1f3f5'), w * .4, .08, -d * .15); boks(g, w * .4, .15, d * .12, M('#23292f'), -w * .2, .08, d * .32); },
brick(g, w, d, l) { plate(g, w, .6, d, .3, M(l > 1 ? '#eceff1' : '#2b3137', .5)); flate(g, w * .5, d * .45, lapp(l > 1 ? '100 W' : '65 W', l > 1 ? '#d4dade' : '#454d55', l > 1 ? '#222' : '#eee'), 0, .61, 0); syl(g, .07, .03, lys('#39c26d'), w * .42, .6, 0, 12); for (const a of [-1, 1]) { const k = new T.CatmullRomCurve3([[a * w / 2, .3, 0], [a * (w / 2 + .3), .25, .1], [a * (w / 2 + .45), .08, .7]].map(p => new T.Vector3(...p))); g.add(masse(new T.TubeGeometry(k, 10, .07, 6), M('#15181b'))); } },
screen(g, w, d, l) {
  plate(g, w, .17, d, .18, M('#101317', .35)); const m = new T.MeshStandardMaterial({color: K('#11161b'), roughness: .12, emissive: '#fff', emissiveMap: skjermBilde, emissiveIntensity: .07}); m.userData.unik = 1; g.userData.skjerm = m;
  const f = flate(g, w - .28, d - .28, m, 0, .175, 0); if (d > w) { const uv = f.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, .35 + uv.getX(i) * .45); }
},
keys(g, w, d, l) {
  plate(g, w, .85, d, .3, M(l > 1 ? '#3a4147' : '#b3bac1', .4, .4)); const tm = M(l > 1 ? '#14181b' : '#3c4349', .6), a = (w - .8) / 12, o = new T.InstancedMesh(new T.BoxGeometry(a * .86, .08, .48), tm, 48), q = new T.Matrix4(); o.castShadow = false; o.receiveShadow = true;
  for (let i = 0; i < 48; i++) o.setMatrixAt(i, q.setPosition(-w / 2 + .4 + a * (i % 12 + .5), .88, -d / 2 + .5 + Math.floor(i / 12) * .56)); g.add(o);
  if (l > 1) { const s = lys('#ff7a1a', .25); s.userData.unik = 1; g.userData.led = [s]; flate(g, w - .7, 2.3, s, 0, .856, -d / 2 + 1.35); }
  plate(g, w * .32, .04, 1.45, .12, M(l > 1 ? '#4a525a' : '#9aa2a9', .35, .3), 0, .84, d / 2 - 1.05);
},
bat(g, w, d, l) { const h = .28; plate(g, w, h, d, .12, M(l > 1 ? '#1c2024' : '#3b4249', .5)); const o = flate(g, d > w ? d * .75 : w * .75, (d > w ? w : d) * .6, lapp(l > 1 ? 'Li-ion +' : 'Li-ion', '#eef1f3', '#1b6b3a'), 0, h + .01, 0); if (d > w) o.rotation.z = PI / 2; },
cam(g, w, d) { plate(g, w, .2, d, .3, M('#1f2428', .4)); const r = Math.min(w, d); syl(g, r * .37, .13, M('#8b949c', .25, .8), 0, .2, 0, 32); syl(g, r * .29, .02, M('#070d18', .05, .3), 0, .33, 0, 32); syl(g, r * .13, .02, M('#2f73b8', .05, .4), 0, .345, 0, 24); syl(g, r * .05, .03, M('#fff7d6', .3), w * .38, .2, -d * .38, 12); },
port(g, w, d) { plate(g, w, .28, d, .1, M('#cdd3d8', .3, .75)); boks(g, w * .62, .12, .02, M('#0c0f12'), 0, .09, d / 2); boks(g, w * .4, .03, .03, M('#e6b94f', .3, .7), 0, .135, d / 2 + .003); boks(g, w * .5, .05, d * .4, M('#1a5f41'), 0, .28, -d * .1); },
spk(g, w, d) { plate(g, w, .26, d, .15, M('#262c31', .6)); for (const a of [-1, 1]) { const r = Math.min(d * .36, w * .2); syl(g, r, .03, M('#8b949c', .3, .7), a * w * .24, .26, 0); syl(g, r * .5, .05, M('#14181b', .8), a * w * .24, .28, 0, 24, r * .82); syl(g, r * .3, .05, M('#c3cad0', .3, .6), a * w * .24, .3, 0); } },
led(g, w, d, l) { const s = lys('#ffe9b0', .35); s.userData.unik = 1; g.userData.led = [s]; for (const a of [-.27, .27]) { boks(g, w, .06, d * .28, M('#eef1f3', .5), 0, 0, a * d); const n = l > 1 ? 20 : 12; for (let i = 0; i < n; i++) syl(g, .07, .05, s, (-.5 + (i + .5) / n) * w, .06, a * d, 10); } }
};
const del = (t, w, d, l) => { const g = new T.Group(); F[P[t].s](g, w, d, l, t); return g; };
const PX = 40, plassFor = (k, t) => D[k].s.find(q => q[0] === t);
const naturlig = t => { for (const k in D) { const q = plassFor(k, t); if (q) return [q[3] / PX, q[4] / PX]; } };
const HOY = {cpu: .27, kj: .42, ram: .25, gpu: .5, lram: .27, ssd: .27};
// plassering av en del på bordet: x, y, z og vinkel
const plass = (k, t) => { const [, x, y, w, h] = plassFor(k, t), kasse = P[D[k].s[0][0]].s === 'case', hel = t === D[k].s[0][0] || (t === 'mskj' || t === 'iskj');
  const p = {x: (x + w / 2 - 320) / PX, z: (y + h / 2 - 210) / PX, w: w / PX, d: h / PX, y: hel ? 0 : (HOY[t] || .02) + (kasse ? .13 : 0), rx: 0};
  if (t === 'tpan') p.y = .72; if (t === 'tast') p.y = 0;
  if (t === 'lskj') { p.z = (y + h - 210) / PX; p.y = .25; p.rx = 1.22; } return p; };
const lagDel = (k, t, id) => { const p = plass(k, t), g = new T.Group(), i = del(t, p.w, p.d, ID[id].l); if (p.rx) i.position.z = -p.d / 2; g.add(i); g.rotation.x = p.rx; g.position.set(p.x, p.y, p.z); g.userData.i = i; return g; };
const tenn = (g, on) => g.traverse(o => { const u = o.userData; if (u.skjerm) u.skjerm.emissiveIntensity = on ? .95 : .07; if (u.led) u.led.forEach(m => m.emissiveIntensity = on ? 1.6 : .25); });
// ferdig maskin, stående, med bunnen på 0 og største side lik s
const maskin = (k, p, s) => {
  const inn = new T.Group(), g = new T.Group();
  for (const [t] of D[k].s) { if (!p[t]) continue; const o = lagDel(k, t, p[t]); if (t === 'mskj' || t === 'iskj') { const r = plass(k, D[k].s[0][0]); o.position.set(r.x, .5, r.z); } inn.add(o); }
  if (k !== 'lap') inn.rotation.x = PI / 2 - .12; g.add(inn); inn.updateMatrixWorld(true);
  const b = new T.Box3().setFromObject(inn), v = b.getSize(new T.Vector3()), f = s / Math.max(v.x, v.y); inn.scale.setScalar(f); inn.position.set(-(b.min.x + b.max.x) / 2 * f, -b.min.y * f, -(b.min.z + b.max.z) / 2 * f); return g;
};
const kast = o => { if (o.parent) o.parent.remove(o); o.traverse(q => { if (q.geometry) q.geometry.dispose(); if (q.material && q.material.userData && q.material.userData.unik) q.material.dispose(); }); };

// ---------- Lys og omgivelser ----------
const lagRender = (alpha) => { const r = new T.WebGLRenderer({antialias: true, alpha, preserveDrawingBuffer: alpha}); r.outputEncoding = T.sRGBEncoding; r.toneMapping = T.ACESFilmicToneMapping; r.toneMappingExposure = .88; return r; };
const omgivelse = r => { const s = new T.Scene(), rom = new T.Mesh(new T.BoxGeometry(20, 12, 20), new T.MeshBasicMaterial({color: K('#6b7680'), side: T.BackSide})); s.add(rom); for (const [x, y, z, w, h, d] of [[0, 5.8, 0, 9, .2, 6], [-9.8, 1, 2, .2, 6, 7], [4, 1, 9.8, 8, 4, .2]]) { const l = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial()); l.material.color.setScalar(4); l.position.set(x, y, z); s.add(l); } const p = new T.PMREMGenerator(r), t = p.fromScene(s, .04).texture; p.dispose(); return t; };
const lyssett = (s, skygge) => { s.add(new T.HemisphereLight('#ffffff', '#5a5048', .35)); const l = new T.DirectionalLight('#fff1dc', 1.5); l.position.set(-6, 13, 8); if (skygge) { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); const c = l.shadow.camera; c.left = c.bottom = -12; c.right = c.top = 12; c.near = 1; c.far = 36; l.shadow.bias = -.0006; l.shadow.normalBias = .03; } s.add(l); return l; };

const r = lagRender(false); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap; let dpr = Math.min(devicePixelRatio || 1, 1.75);
const scene = new T.Scene(); scene.environment = omgivelse(r); lyssett(scene, true);
const cam = new T.PerspectiveCamera(40, 1.5, .1, 80), verk = new T.Group(), ute = new T.Group(); scene.add(verk, ute);

// ---------- Verkstedet ----------
{
  const tre = bilde(tekstur(1024, 512, (c, w, h) => { for (let i = 0; i < 6; i++) { c.fillStyle = ['#b98550', '#ad7844', '#c08d58'][i % 3]; c.fillRect(0, i * h / 6, w, h / 6); c.fillStyle = 'rgba(70,35,10,.5)'; c.fillRect(0, i * h / 6, w, 3); c.strokeStyle = 'rgba(80,45,15,.22)'; for (let j = 0; j < 9; j++) { c.beginPath(); const y = i * h / 6 + 8 + j * 9; c.moveTo(0, y); c.bezierCurveTo(w * .3, y + 9 * Math.sin(i + j), w * .6, y - 9, w, y + 3); c.stroke(); } } }), .7);
  boks(verk, 26, .6, 15, tre, 0, -.7, -.5); 
  const matte = bilde(tekstur(1024, 672, (c, w, h) => { c.fillStyle = '#1c62a5'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,255,255,.17)'; c.lineWidth = 2; for (let i = 1; i < 16; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, h); c.stroke(); } for (let i = 1; i < 11; i++) { c.beginPath(); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke(); } c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 5; c.strokeRect(18, 18, w - 36, h - 36); }), .85);
  plate(verk, 16.6, .1, 11.1, .3, M('#154c82', .85), 0, -.1, 0); flate(verk, 16.1, 10.6, matte, 0, .006, 0);
  const vegg = bilde(tekstur(1024, 512, (c, w, h) => { c.fillStyle = '#e9e4da'; c.fillRect(0, 0, w, h); c.fillStyle = '#b9b2a5'; for (let y = 16; y < h; y += 32) for (let x = 16; x < w; x += 32) { c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); } }), .9);
  const v = legg(verk, new T.Mesh(new T.PlaneGeometry(34, 17), vegg), 0, 7, -7.9); v.receiveShadow = true;
  boks(verk, 17, .28, 3, M('#8a5a30', .7), 0, 4.1, -6.4); for (const x of [-7, 0, 7]) boks(verk, .2, .9, 2.4, M('#3c4349', .4, .5), x, 3.25, -6.6);
  // skrutrekker, skiftenøkkel, kaffekopp og skruer
  const s = new T.Group(); syl(s, .1, 2, M('#d9dee2', .25, .8), 0, 1.2, 0, 10); syl(s, .27, 1.5, M('#ff7a1a', .4), 0, 0, 0, 12, .22); s.rotation.set(PI / 2, 0, .25); s.position.set(-7.2, .25, 2.4); verk.add(s);
  const k = new T.Group(); syl(k, .55, 1.1, M('#f3f5f6', .3), 0, 0, 0, 28); syl(k, .47, .03, M('#4b2a14', .2), 0, 1.08, 0, 28); const h = masse(new T.TorusGeometry(.33, .09, 8, 20), M('#f3f5f6', .3)); legg(k, h, .62, .55, 0); k.position.set(9.6, -.1, -2.2); verk.add(k);
  for (let i = 0; i < 6; i++) { const o = syl(verk, .1, .1, M('#d9dee2', .25, .8), 6.6 + (i % 3) * .4, .01, 3.6 + (i % 2) * .5, 6); o.rotation.y = i; }
  for (const [x, c] of [[-10.6, '#c8372d'], [-9.7, '#1c62a5']]) { const o = new T.Group(); boks(o, .22, 2, .12, M('#b9c0c6', .3, .8)); const a = masse(new T.TorusGeometry(.3, .11, 8, 18, 4.6), M('#b9c0c6', .3, .8)); legg(o, a, 0, 2.2, .06); boks(o, .3, .9, .2, M(c, .5)); o.position.set(x, 5, -7.75); verk.add(o); }
}
const kabel = new T.CatmullRomCurve3([[12, .1, -5], [9.5, .12, -3.4], [8.6, .12, .8], [7.2, .12, 2.2], [5.6, .12, 1.2]].map(p => new T.Vector3(...p)));
verk.add(masse(new T.TubeGeometry(kabel, 50, .11, 8), M('#16191c', .6))); { const p = new T.Group(); plate(p, .9, .3, .5, .1, M('#2b3137', .5)); boks(p, .3, .14, .3, M('#cdd3d8', .3, .7), -.55, .08, 0); p.position.set(5.5, .02, 1.1); p.rotation.y = -.7; verk.add(p); }
const stromMat = new T.MeshBasicMaterial({color: K('#ffd34d')}), strom = [0, 1, 2, 3, 4].map(() => { const o = new T.Mesh(new T.SphereGeometry(.2, 12, 8), stromMat); o.visible = false; verk.add(o); return o; });

// ---------- Steder ute ----------
const steder = {};
const hushus = (g, x, z, w, h, c) => { const o = boks(g, w, h, 3, M(c, .9), x, 0, z); const t = tekstur(128, 256, (q) => { q.fillStyle = '#000'; q.fillRect(0, 0, 128, 256); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { q.fillStyle = (i * 3 + j + Math.round(x)) % 3 ? '#ffd88a' : '#4a3a35'; q.fillRect(20 + j * 54, 22 + i * 60, 34, 36); } }); const f = legg(g, new T.Mesh(new T.PlaneGeometry(w * .9, h * .9), new T.MeshStandardMaterial({color: K(c), emissive: '#fff', emissiveMap: t, roughness: .9})), x, h / 2, z + 1.51); boks(g, w + .3, .25, 3.3, M('#5a3228', .8), x, h, z); return f; };
const lagSted = {
bak() { const g = new T.Group(); const a = bilde(tekstur(512, 512, (c, w, h) => { c.fillStyle = '#5f656b'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.12)'; c.fillRect(R() * w, R() * h, 3, 3); } c.fillStyle = 'rgba(245,245,240,.75)'; for (let i = 0; i < 4; i++) c.fillRect(i * 128 + 20, 330, 74, 10); }), .95); flate(g, 34, 20, a, 0, 0, 3);
  boks(g, 34, .3, 3, M('#a9afb5', .9), 0, 0, -5.4); boks(g, 34, .32, .25, M('#d0d5d9', .9), 0, 0, -3.8); [[-11, 6, 4.2, '#a94f3b'], [-6.6, 7.6, 4, '#c9764a'], [-2.2, 5.6, 4.2, '#8a4a5a'], [2.4, 8, 4.4, '#b5623f'], [7, 6.2, 4.2, '#6d5a7a'], [11.4, 7.2, 4, '#a94f3b']].forEach(([x, h, w, c]) => hushus(g, x, -8.4, w, h, c));
  const l = new T.Group(); syl(l, .12, 5, M('#2b3137', .5, .4), 0, 0, 0, 10); boks(l, 1.4, .14, .14, M('#2b3137', .5, .4), .6, 4.9, 0); boks(l, .7, .12, .3, lys('#ffe3a0', 2), 1.1, 4.78, 0); l.position.set(-6.6, .3, -4.6); g.add(l);
  const b = new T.Group(); syl(b, .6, 1.5, M('#2c6b52', .5, .3), 0, 0, 0, 20, .72); syl(b, .8, .14, M('#20503d', .5, .3), 0, 1.5, 0, 20); b.position.set(6.4, .3, -4.8); g.add(b); const p = flate(g, 1, 1, new T.MeshStandardMaterial({color: K('#31566f'), roughness: .03, metalness: .5}), 3.8, .012, 3.2); p.geometry.dispose(); p.geometry = new T.CircleGeometry(1.6, 32); p.scale.set(1.3, .5, 1); return {g, y: () => .05, bg: '#f0ab74'}; },
sop() { const g = new T.Group(); const v = bilde(tekstur(512, 256, (c, w, h) => { c.fillStyle = '#5f3223'; c.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = -1; x < 9; x++) { c.fillStyle = ['#96503a', '#8a4733', '#a2593f'][(x * 7 + y * 5 + 21) % 3]; c.fillRect(x * 60 + (y % 2) * 30 + 2, y * 16 + 2, 56, 12); } }), .95); legg(g, new T.Mesh(new T.PlaneGeometry(34, 16), v), 0, 7, -6); flate(g, 34, 20, M('#6b6660', .95), 0, 0, 3);
  const m = M('#2f7a5c', .5, .25), k = M('#205641', .5, .25); boks(g, 12.4, 1.2, .3, m, 0, 0, 3.6); boks(g, 12.4, 3.6, .3, m, 0, 0, -4); for (const x of [-6.2, 6.2]) boks(g, .3, 2.4, 7.8, m, x, 0, -.2); boks(g, 12.8, .25, .45, k, 0, 1.15, 3.6); boks(g, 12.8, .25, .45, k, 0, 3.6, -4); for (let i = 0; i < 6; i++) boks(g, .3, 1, .2, k, -5 + i * 2, .1, 3.8); boks(g, 12, .9, 7.4, M('#2a2522', 1), 0, 0, -.2);
  let s = 3; const q = () => (s = s * 16807 % 2147483647) / 2147483647; for (let i = 0; i < 26; i++) { const x = -5.3 + q() * 10.6, z = -3.4 + q() * 6.2; if (i % 4) { const o = masse(new T.IcosahedronGeometry(.75 + q() * .4, 1), M(['#1d2126', '#e4e7ea', '#2f3a48', '#23282d'][i % 4], .35)); o.scale.y = .55; o.rotation.y = q() * 6; legg(g, o, x, .75, z); } else { const o = boks(g, 1.4, .7, 1, M('#b98a55', .9), x, .75, z); o.rotation.set(q() * .5, q() * 6, q() * .5); } } return {g, y: () => 1.6, bg: '#5a4038'}; },
gjen() { const g = new T.Group(), h = (x, z) => Math.max(0, 1.9 * (1 - x * x / 52 - (z + .6) * (z + .6) / 24)); flate(g, 40, 24, M('#8d8378', .95), 0, 0, 0); const ge = new T.PlaneGeometry(16, 12, 40, 30); ge.rotateX(-PI / 2); const p = ge.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, h(p.getX(i), p.getZ(i)) + (h(p.getX(i), p.getZ(i)) > .05 ? (R() - .5) * .22 : -.05)); ge.computeVertexNormals(); g.add(masse(ge, new T.MeshStandardMaterial({color: K('#6e675f'), roughness: 1, flatShading: true})));
  [['#c8372d', -8.5], ['#1c62a5', 0], ['#e0a22e', 8.5]].forEach(([c, x]) => { boks(g, 7.6, 3.6, 3, M(c, .6, .2), x, 0, -8); for (let i = 0; i < 12; i++) boks(g, .16, 3.3, .12, M(c, .6, .2), x - 3.4 + i * .62, .15, -6.45); });
  for (const [x, z, r2, c] of [[-6.6, -2.6, .5, '#e9edf0'], [6.4, -3, -.4, '#c3cad0'], [-7.4, 1.8, 1.1, '#39424a']]) { const o = new T.Group(); plate(o, 1.8, 2, 1.7, .1, M(c, .4)); const t = masse(new T.TorusGeometry(.55, .1, 8, 24), M('#7a838b', .3, .6)); legg(o, t, 0, 1, .87); const u = syl(o, .5, .05, M('#22313d', .08, .3), 0, 0, 0, 24); u.rotation.x = PI / 2; u.position.set(0, 1, .86); o.position.set(x, 0, z); o.rotation.set(0, r2, .06); g.add(o); } return {g, y: (x, z) => h(x, z) + .1, bg: '#9cc9e6'}; }
};
const rusk = n => { const g = new T.Group(); if (n < 1) { for (let i = 0; i < 4; i++) { const c = new T.CatmullRomCurve3([[0, .55, 0], [.35, .4, 0], [.75, .08, 0], [1.1, .06, 0]].map(p => new T.Vector3(...p))), o = masse(new T.TubeGeometry(c, 10, .13, 6), M('#f2cb35', .6)); o.scale.z = 1.4; o.rotation.y = i * PI / 2 + .3; g.add(o); } syl(g, .12, .35, M('#6b4a1c'), 0, .5, 0, 8, .07); }
  else if (n < 2) { const c = new T.CatmullRomCurve3([[-.7, .2, -.8], [-.6, .22, .1], [-.3, .22, .5], [.7, .2, .6]].map(p => new T.Vector3(...p))); const o = masse(new T.TubeGeometry(c, 20, .32, 12), M('#e8ebee', .95)); o.scale.y = .6; g.add(o); const b = masse(new T.TorusGeometry(.33, .07, 8, 18), M('#c8372d', .9)); b.scale.y = .6; legg(g, b, -.68, .13, -.6); }
  else if (n < 3) { const o = new T.Group(); syl(o, .42, 1.5, M('#c8372d', .25, .5), 0, 0, 0, 28); syl(o, .36, .07, M('#d9dee2', .2, .8), 0, 1.5, 0, 28); syl(o, .425, .35, M('#f3f5f6', .3, .3), 0, .55, 0, 28); o.rotation.z = PI / 2; o.position.set(.7, .42, 0); g.add(o); }
  else if (n < 4) { const o = new T.Group(), k = masse(new T.ConeGeometry(1.2, .55, 8, 1, true), new T.MeshStandardMaterial({color: K('#6b3f8f'), side: 2, flatShading: true, roughness: .8})); legg(o, k, 0, 1.3, 0); syl(o, .04, 1.7, M('#d9dee2', .3, .7), 0, -.1, 0, 8); o.rotation.z = 1.9; o.position.y = .75; g.add(o); }
  else { const h = new T.CylinderGeometry(1, 1, .2, 24, 1, false, 0, PI); legg(g, masse(h, M('#d99a4a', .8)), 0, .12, 0); for (let i = -2; i < 3; i++) { boks(g, .06, .07, .95 * Math.sqrt(1 - i * i * .15), M('#a86a22', .9), .45, .2, i * .33).rotation.y = PI / 2; } for (let i = 1; i < 3; i++) boks(g, .06, .07, 1.5, M('#a86a22', .9), i * .3, .2, 0); }
  return g; };

// ---------- Røyk, flammer og konfetti ----------
const roykTex = tekstur(64, 64, c => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
const puffer = []; for (let i = 0; i < 48; i++) { const s = new T.Sprite(new T.SpriteMaterial({map: roykTex, transparent: true, depthWrite: false})); s.visible = false; s.liv = 0; scene.add(s); puffer.push(s); }
const puff = (p, ild, st = 1) => { const s = puffer.find(q => q.liv <= 0); if (!s) return; s.liv = s.tot = ild ? .6 : 1.7; s.ild = ild; s.st = st; s.visible = true; s.position.set(p.x + (R() - .5) * st, p.y, p.z + (R() - .5) * st * .6); s.material.color.set(K(ild ? (R() < .5 ? '#ff8a1e' : '#ffd24d') : (R() < .5 ? '#8b9299' : '#5d646b'))); };
const konf = new T.Group(); scene.add(konf); let konfT = 0; const kg = new T.BoxGeometry(.2, .03, .12); for (let i = 0; i < 60; i++) { const o = new T.Mesh(kg, M(['#ff7a1a', '#ffd34d', '#1c62a5', '#39c26d', '#e0457b'][i % 5], .6)); o.v = new T.Vector3(); konf.add(o); } konf.visible = false;
const fest = p => { konf.visible = true; konfT = 2.6; konf.children.forEach(o => { o.position.copy(p); o.v.set((R() - .5) * 11, 6 + R() * 7, (R() - .5) * 8); }); };

// ---------- Tilstand ----------
let S = null, dev = null, anim = [], pendObj = null, badT = 0, sted = null, ledetekst = null;
const deler = new Map(), haug = new Map(), hylle = new Map(), spok = new T.Group(), arbeid = new T.Group(); verk.add(spok, arbeid);
const flytt = (o, fra, til, tid, ferdig, sprett) => { if (rolig) { o.position.copy(til); ferdig && ferdig(); return; } o.position.copy(fra); anim.push({o, fra: fra.clone(), til: til.clone(), t: 0, tid, ferdig, sprett}); };
const spokMat = new T.MeshBasicMaterial({color: K('#fff'), transparent: true, opacity: .08, depthWrite: false}), nesteMat = new T.MeshBasicMaterial({color: K('#ffb066'), transparent: true, opacity: .35, depthWrite: false}), kantMat = new T.LineBasicMaterial({color: K('#fff'), transparent: true, opacity: .5}), nesteKant = new T.LineBasicMaterial({color: K('#ffb066')});
const skilt = navn => { const m = document.createElement('canvas').getContext('2d'); m.font = '700 44px Rubik,sans-serif'; const w = Math.ceil(m.measureText(navn).width) + 56; const t = tekstur(w, 92, c => { c.fillStyle = '#ff7a1a'; c.beginPath(); const q = 22; c.moveTo(q, 0); c.arcTo(w, 0, w, 74, q); c.arcTo(w, 74, 0, 74, q); c.arcTo(0, 74, 0, 0, q); c.arcTo(0, 0, w, 0, q); c.fill(); c.beginPath(); c.moveTo(w / 2 - 14, 73); c.lineTo(w / 2, 92); c.lineTo(w / 2 + 14, 73); c.fill(); c.fillStyle = '#1d0f02'; c.font = '700 44px Rubik,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(navn, w / 2, 39); }); const s = new T.Sprite(new T.SpriteMaterial({map: t, depthTest: false, transparent: true})); s.scale.set(w / 92 * 1.05, 1.05, 1); s.center.set(.5, 0); s.renderOrder = 9; return s; };
let spokN = '';
const spokelser = () => {
  const q = S.pend ? '' : S.dev + '|' + S.neste + '|' + Object.keys(S.deler).join(); if (q === spokN) return; spokN = q;
  [...spok.children].forEach(o => { spok.remove(o); if (o.geometry) o.geometry.dispose(); if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } }); ledetekst = null; if (S.pend) return;
  for (const [t] of D[S.dev].s) { if (S.deler[t]) continue; const nå = t === S.neste, p = plass(S.dev, t), dekker = p.w * p.d > 40; if (dekker && !nå) continue; const h = P[t].s === 'case' ? .5 : .3, ge = new T.BoxGeometry(p.w, h, p.d); if (p.rx) ge.translate(0, 0, -p.d / 2);
    const o = new T.Mesh(ge, nå ? nesteMat : spokMat); o.position.set(p.x, p.y + h / 2, p.z); o.rotation.x = p.rx; o.userData.a = 'open:' + t; const e = new T.LineSegments(new T.EdgesGeometry(ge), nå ? nesteKant : kantMat); o.add(e); spok.add(o);
    if (nå) { ledetekst = skilt(P[t].n); ledetekst.position.set(p.x, p.y + (p.rx ? 3 : 1), p.z); ledetekst.y0 = ledetekst.position.y; spok.add(ledetekst); } }
};
const synk = s => {
  const for_ = S; S = s; const nyEnhet = dev !== s.dev; dev = s.dev;
  verk.visible = s.view !== 'finn'; ute.visible = !verk.visible;
  // deler på bordet
  for (const [k, o] of deler) { const [t, u] = k.split(':'), n = s.deler[t]; if (nyEnhet || s.pend || !n || String(n.u) !== u) { deler.delete(k); if (nyEnhet || s.pend) kast(o); else flytt(o, o.position, o.position.clone().add(new T.Vector3(0, 7, 5)), .35, () => kast(o)); } }
  if (!s.pend) { let nr = 0; for (const [t] of D[dev].s) { const n = s.deler[t]; if (!n || deler.has(t + ':' + n.u)) continue; const o = lagDel(dev, t, n.id); o.userData.a = 'open:' + t; arbeid.add(o); deler.set(t + ':' + n.u, o); if (!nyEnhet && for_ && verk.visible) flytt(o, o.position.clone().add(new T.Vector3(0, 5, 2)), o.position.clone(), .5 + nr++ * .12, null, true); } }
  // ny maskin våkner
  if (s.pend && !pendObj) { pendObj = maskin(s.pend.d, s.pend.p, s.pend.d === 'mob' ? 5 : 6.4); arbeid.add(pendObj); flytt(pendObj, new T.Vector3(0, -.5, 1.4), new T.Vector3(0, .05, 1.4), .5, () => { if (pendObj) { tenn(pendObj, true); pendObj.userData.pa = 1; fest(new T.Vector3(0, 4, 2)); } }); }
  if (!s.pend && pendObj) { kast(pendObj); pendObj = null; }
  spokelser(); if (s.feil && (!for_ || for_.feil !== s.feil)) badT = 4;
  // hylla
  const plasser = [-6.1, -2.05, 2.05, 6.1];
  for (const [u, h] of hylle) if (!s.hylle.find(m => m.u === u)) { kast(h.g); hylle.delete(u); }
  s.hylle.forEach((m, i) => { let h = hylle.get(m.u); if (!h) { const g = new T.Group(), k = maskin(m.d, m.p, 2.7); g.add(k); const b = new T.Mesh(new T.BoxGeometry(1, .16, .1), new T.MeshBasicMaterial()); b.position.set(0, -.62, 1.35); g.add(b); g.userData.a = 'cool:' + m.u; h = {g, k, b}; verk.add(g); hylle.set(m.u, h); } h.g.position.set(plasser[i], 4.4, -6.3); h.m = m; if (h.on !== (m.on && !m.b)) { h.on = !!(m.on && !m.b); tenn(h.k, h.on); h.k.userData.pa = h.on; } if (m.b && !h.svart) { h.svart = 1; h.k.traverse(q => { if (q.isMesh) q.material = M('#1c1a19', .95); }); } });
  // ute
  if (s.view === 'finn') {
    if (!sted || sted.k !== s.pl) { if (sted) sted.g.visible = false; const n = steder[s.pl] || (steder[s.pl] = lagSted[s.pl]()); if (!n.g.parent) ute.add(n.g); n.g.visible = true; n.k = s.pl; sted = n; }
    const nøkler = new Set(); s.haug.forEach((g, i) => { if (g.x < 0) return; const k = s.pl + i + g.id + g.r + (g.j || ''); nøkler.add(k); if (haug.has(k)) { haug.get(k).userData.a = 'grab:' + i; return; }
      const o = new T.Group(), x = (g.x - 265) / 48, z = (g.y - 225) / 42; let d; if (g.j) d = rusk(s.rusk.indexOf(g.j)); else { const t = ID[g.id].t, [w, h] = naturlig(t), f = 2.5 / Math.max(w, h, 2.2); d = del(t, w, h, ID[g.id].l); d.scale.setScalar(f); } d.scale.multiplyScalar(1.12); o.add(d); o.rotation.set((R() - .5) * .25 + .12, g.r / 25, (R() - .5) * .25); o.userData.a = 'grab:' + i; ute.add(o); haug.set(k, o); const til = new T.Vector3(x, sted.y(x, z) + .12, z); flytt(o, til.clone().add(new T.Vector3(0, 4 + i * .5, 0)), til, .45 + i * .06, null, true); });
    for (const [k, o] of haug) if (!nøkler.has(k)) { haug.delete(k); if (k.indexOf(s.pl) === 0 && s.haug.some(g => g.x < 0)) flytt(o, o.position, new T.Vector3(0, 8, 9), .45, () => kast(o)); else kast(o); }
  } else if (haug.size) { for (const o of haug.values()) kast(o); haug.clear(); }
};

// ---------- Kamera og trykk ----------
const el = document.createElement('div'); el.className = 'g3'; el.appendChild(r.domElement); r.domElement.setAttribute('role', 'img');
el.insertAdjacentHTML('beforeend', '<div class="zm"><button type="button" aria-label="Zoom inn">+</button><button type="button" aria-label="Zoom ut">−</button></div>');
let az = 0, hv = 0, zo = 1, ned = null; const punkt = new Map(), se = new T.Vector3(0, 1, -1), se2 = se.clone(); let avst = 17, vin = .8;
const zoom = f => { zo = Math.max(.55, Math.min(1.35, zo * f)); }; const [zi, zu] = el.querySelectorAll('button'); zi.onclick = () => zoom(.82); zu.onclick = () => zoom(1.22);
const stråle = new T.Raycaster(), finn = e => { const b = r.domElement.getBoundingClientRect(); stråle.setFromCamera({x: (e.clientX - b.left) / b.width * 2 - 1, y: 1 - (e.clientY - b.top) / b.height * 2}, cam); const m = verk.visible ? [spok, arbeid, ...[...hylle.values()].map(h => h.g)] : [...haug.values()]; const t = stråle.intersectObjects(m, true).filter(h => !h.object.isLineSegments && !h.object.isSprite); if (!t.length) return null; const op = h => { let o = h.object; while (o && !o.userData.a) o = o.parent; return o && o.userData.a; }; return t.map(op).find(Boolean); };
const dom = r.domElement; dom.style.touchAction = 'pan-y';
dom.addEventListener('pointerdown', e => { punkt.set(e.pointerId, e); ned = {x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, flyttet: false}; if (e.pointerType === 'mouse') dom.setPointerCapture(e.pointerId); });
dom.addEventListener('pointermove', e => { if (!ned) { if (e.pointerType === 'mouse') dom.style.cursor = finn(e) ? 'pointer' : 'grab'; return; } const dx = e.clientX - ned.x, dy = e.clientY - ned.y; if (Math.hypot(e.clientX - ned.sx, e.clientY - ned.sy) > 8) ned.flyttet = true; if (ned.flyttet) { az = Math.max(-1.1, Math.min(1.1, az - dx * .007)); hv = Math.max(-.4, Math.min(.5, hv + dy * .005)); } ned.x = e.clientX; ned.y = e.clientY; });
const opp = e => { punkt.delete(e.pointerId); if (ned && !ned.flyttet && e.type === 'pointerup') { const a = finn(e); if (a) trykk(a); } ned = null; }; dom.addEventListener('pointerup', opp); dom.addEventListener('pointercancel', opp);

// ---------- Tegnesløyfe ----------
let sist = 0, tid = 0, synlig = true, treg = 0, bilderN = 0, W = 0, Hh = 0, pTid = 0;
if (window.IntersectionObserver) new IntersectionObserver(e => { synlig = e[e.length - 1].isIntersecting; }).observe(el);
const mål = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || (w === W && h === Hh)) return; W = w; Hh = h; r.setPixelRatio(dpr); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
const v = new T.Vector3();
const tegn = nå => {
  requestAnimationFrame(tegn); const dt = Math.min(.05, (nå - sist) / 1000 || 0), ekte = nå - sist; sist = nå; if (info.el) infoTegn(dt); else if (kø.length) nesteBilde();
  if (!S || !el.isConnected || !synlig || document.hidden) return; mål(); tid += dt;
  if (!full && dpr > .8 && ++bilderN > 30) { treg = treg * .95 + ekte * .05; if (bilderN > 100 && treg > 42) { if (r.shadowMap.enabled && dpr <= 1) { r.shadowMap.enabled = false; scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => m.needsUpdate = true); }); dpr = .8; } else dpr = dpr > 1 ? 1 : .8; W = 0; bilderN = 0; treg = 0; } }
  for (const a of anim) { a.t += dt; let k = Math.min(1, a.t / a.tid); if (a.sprett) { const n = 7.5625, d = 2.75; k = k < 1 / d ? n * k * k : k < 2 / d ? n * (k -= 1.5 / d) * k + .75 : k < 2.5 / d ? n * (k -= 2.25 / d) * k + .9375 : n * (k -= 2.625 / d) * k + .984375; } else k = k * k * (3 - 2 * k); a.o.position.lerpVectors(a.fra, a.til, k); }
  const klare = anim.filter(a => a.t >= a.tid); if (klare.length) { anim = anim.filter(a => a.t < a.tid); klare.forEach(a => a.ferdig && a.ferdig()); }
  const spinn = (g, f) => g.traverse(o => { if (o.userData.snurr) o.rotation.y -= dt * f; });
  if (!rolig) { if (pendObj && pendObj.userData.pa) spinn(pendObj, 16); if (S.lader()) spinn(arbeid, 3); for (const h of hylle.values()) if (h.on) spinn(h.k, 7 + h.m.t * .1); }
  strom.forEach((o, i) => { o.visible = S.lader(); if (o.visible) o.position.copy(kabel.getPoint((tid * .7 + i / 5) % 1)); });
  for (const h of hylle.values()) { const t = Math.min(100, h.m.t) / 100; h.b.visible = !h.m.b; h.b.scale.x = .1 + 2.6 * t; h.b.material.color.set(K(t > .8 ? '#e02a1f' : t > .6 ? '#ff7a1a' : '#39c26d')); }
  nesteMat.opacity = rolig ? .35 : .28 + .16 * Math.sin(tid * 4); if (ledetekst) ledetekst.position.y = ledetekst.y0 + (rolig ? 0 : .12 * Math.sin(tid * 3));
  pTid += dt; if (pTid > .07) { pTid = 0; if (badT > 0 && S.feil && verk.visible) { const p = plass(S.dev, S.feil.t); if (S.feil.r) { puff(v.set(p.x, p.y + .8, p.z), badT > 2.6 && R() < .7, 1.4); } } if (verk.visible) for (const h of hylle.values()) { if (h.m.b) { v.copy(h.g.position).y += .8; puff(v, R() < .65, 1.7); } else if (h.on && h.m.t > 82 && R() < .4) { v.copy(h.g.position).y += 2; puff(v, false, 1); } } }
  if (badT > 0) badT -= dt; for (const o of arbeid.children) { const i = o.userData.i; if (i) i.position.x = badT > 0 && S.feil && o.userData.a === 'open:' + S.feil.t && !rolig ? Math.sin(tid * 45) * .05 : 0; }
  for (const s of puffer) if (s.liv > 0) { s.liv -= dt; const k = 1 - s.liv / s.tot; s.position.y += dt * (s.ild ? 2.6 : 1.7); s.scale.setScalar((s.ild ? 1.1 - k * .8 : .6 + k * 2) * Math.min(1.4, s.st)); s.material.opacity = (1 - k) * (s.ild ? .95 : .55); if (s.liv <= 0) s.visible = false; }
  if (konfT > 0) { konfT -= dt; konf.children.forEach((o, i) => { o.v.y -= 14 * dt; o.position.addScaledVector(o.v, dt); if (o.position.y < .05) { o.position.y = .05; o.v.set(0, 0, 0); } else o.rotation.set(tid * 5 + i, tid * 3 + i, i); }); if (konfT <= 0) konf.visible = false; }
  // kamera: smal skjerm trenger mer avstand
  const smal = Math.max(1, 1.42 / cam.aspect), u = !verk.visible; const ma = (u ? 15.5 : S.pend ? 13 : S.hylle.length ? 19.5 : 16.8) * zo * (u ? Math.max(1, 1.25 / cam.aspect) : smal), mv = (u ? .62 : S.pend ? .38 : S.hylle.length ? .68 : .82) + hv; const mål2 = u ? [0, 1, -.4] : S.pend ? [0, 2.6, 0] : S.hylle.length ? [0, 2, -2.4] : [0, .9, -1.2]; const e = rolig ? 1 : 1 - Math.exp(-dt * 5);
  avst += (ma - avst) * e; vin += (Math.max(.15, Math.min(1.45, mv)) - vin) * e; se.lerp(se2.set(...mål2), e);
  cam.position.set(se.x + Math.sin(az) * Math.cos(vin) * avst, se.y + Math.sin(vin) * avst, se.z + Math.cos(az) * Math.cos(vin) * avst); cam.lookAt(se);
  bg.copy(K(u && sted ? sted.bg : '#d8d2c6')); r.render(scene, cam);
};
const bg = new T.Color(); scene.background = bg;

// ---------- Små bilder og infovindu ----------
let r2 = null, s2, c2, holder, kø = []; const ferdige = {}, info = {el: null};
const klargjør = () => { if (r2) return; r2 = lagRender(true); r2.setClearColor(0, 0); s2 = new T.Scene(); s2.environment = omgivelse(r2); lyssett(s2, false); c2 = new T.PerspectiveCamera(28, 1, .1, 60); holder = new T.Group(); s2.add(holder); };
const ramme = (o, w, h, front) => { c2.aspect = w / h; c2.updateProjectionMatrix(); o.updateMatrixWorld(true); const b = new T.Box3().setFromObject(o), m = b.getCenter(new T.Vector3()), q = b.getSize(new T.Vector3()).length() / 2, a = q / Math.sin(14 * PI / 180) / Math.min(1, w / h) * .92; c2.position.copy(m).add(new T.Vector3(...(front ? [.35, .35, 1] : [.35, .95, .9])).normalize().multiplyScalar(a)); c2.lookAt(m); };
const lagFor = k => { if (k[0] === 'm') { const [, d, p, on] = k.split('|'), g = maskin(d, JSON.parse(p), 3); tenn(g, on === '1'); return g; } const t = ID[k].t, [w, h] = naturlig(t); return del(t, w, h, ID[k].l); };
const nesteBilde = () => { const k = kø.shift(); if (!ferdige[k]) { klargjør(); const m = k[0] === 'm' && k[1] === '|', w = m ? 360 : 144, h = m ? 160 : 108; r2.setPixelRatio(1); r2.setSize(w, h, false); const o = lagFor(k); holder.add(o); ramme(o, w, h, m); r2.render(s2, c2); ferdige[k] = r2.domElement.toDataURL(); kast(o); } document.querySelectorAll('img[data-b]').forEach(i => { if (i.dataset.b === k) i.src = ferdige[k]; }); };
const bilder = () => { kø = []; document.querySelectorAll('img[data-b]').forEach(i => { const k = i.dataset.b; if (ferdige[k]) i.src = ferdige[k]; else if (kø.indexOf(k) < 0) kø.push(k); }); };
const visInfo = (e, t) => { klargjør(); lukkInfo(); const l = Math.min(2, P[t].v.length), [w, h] = naturlig(t), o = del(t, w, h, l); tenn(o, true); holder.add(o); info.el = e; info.o = o; info.v = 0; e.textContent = ''; const d = r2.domElement; d.style.cssText = 'width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab'; e.appendChild(d); const B = e.clientWidth || 300, H = e.clientHeight || 200; r2.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r2.setSize(B, H, false); ramme(o, B, H); const b = new T.Box3().setFromObject(o); info.r = b; let x = null; d.onpointerdown = q => { x = q.clientX; }; d.onpointermove = q => { if (x !== null) { o.rotation.y += (q.clientX - x) * .012; x = q.clientX; info.v = -1.5; } }; d.onpointerup = d.onpointerleave = () => { x = null; }; };
const infoTegn = dt => { info.v += dt; if (info.v > 0 && !rolig) info.o.rotation.y += dt * .6; info.o.traverse(q => { if (q.userData.snurr && !rolig) q.rotation.y -= dt * 9; }); r2.render(s2, c2); };
const lukkInfo = () => { if (!info.el) return; kast(info.o); if (r2.domElement.parentNode) r2.domElement.parentNode.removeChild(r2.domElement); info.el = null; };
requestAnimationFrame(tegn);
return {feste: e => { if (el.parentNode !== e) e.appendChild(el); W = 0; }, synk, bilder, info: visInfo, lukkInfo};
};
