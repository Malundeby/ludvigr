// Bilturen til skolen i 3D. Ny vei, nytt vær og mer trafikk for hver dag.
// Retninger: h = 0 peker mot +z. Framover er (sin h, cos h), og høyre er (-cos h, sin h).
import * as THREE from '../flyplass/lib/three.module.js';
import { motorLyd, motorAv } from './lyd.js';

const $ = id => document.getElementById(id);
const VEI = 3.6, FELT = 1.8; // halv veibredde og avstand fra midten til kjørefeltet
let R = null, rnd = Math.random;
const lagRnd = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mellom = (a, b) => a + rnd() * (b - a), klem = (x, a, b) => Math.max(a, Math.min(b, x)), glatt = (a, b, x) => { x = klem((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const ARSTID = [
  { navn: 'sommer', topp: 0x3a86d8, hor: 0xc9e2f2, gress: ['#5f8a3a', '#79a34a', '#4b7030'], gran: 0x2f5a2e, lov: [0x7db04a, 0x98c25a, 0x659b40], sol: 0xfff0d8, lys: 2.7, bakke: 1 },
  { navn: 'host', topp: 0x5a8cc0, hor: 0xf0dcc0, gress: ['#8a8440', '#a3964e', '#6d6a34'], gran: 0x2f5230, lov: [0xd98a24, 0xc4571f, 0xe0b23a], sol: 0xffdcae, lys: 2.6, bakke: 1 },
  { navn: 'vinter', topp: 0x7fa9d0, hor: 0xe3ebf2, gress: ['#e9eff5', '#f8fbff', '#d5e0ea'], gran: 0x8fa79f, lov: [0xd9e2ea, 0xe8eef4, 0xc9d4de], sol: 0xfff1e2, lys: 2.0, bakke: 1, sno: true }
];

// ---------- teksturer ----------
function lerret(b, h, tegn) { const c = document.createElement('canvas'); c.width = b; c.height = h; tegn(c.getContext('2d'), b, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const flis = t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
const asfaltT = sno => flis(lerret(512, 512, (g, b, h) => {
  g.fillStyle = sno ? '#8b9097' : '#54565a'; g.fillRect(0, 0, b, h);
  for (let i = 0; i < 26000; i++) { const v = rnd(); g.fillStyle = v < .5 ? `rgba(20,20,24,${rnd() * .35})` : `rgba(215,215,220,${rnd() * .22})`; g.fillRect(rnd() * b, rnd() * h, 1 + rnd() * 1.8, 1 + rnd() * 1.8); }
  for (const x of [.16, .36, .64, .84]) { const gr = g.createLinearGradient((x - .07) * b, 0, (x + .07) * b, 0); gr.addColorStop(0, 'rgba(20,20,24,0)'); gr.addColorStop(.5, 'rgba(20,20,24,.24)'); gr.addColorStop(1, 'rgba(20,20,24,0)'); g.fillStyle = gr; g.fillRect((x - .07) * b, 0, .14 * b, h); }
  if (sno) for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(245,250,255,${rnd() * .28})`; g.beginPath(); g.ellipse((rnd() < .5 ? .5 : rnd()) * b, rnd() * h, 8 + rnd() * 22, 20 + rnd() * 60, 0, 0, 7); g.fill(); }
  else { g.strokeStyle = 'rgba(18,18,20,.55)'; g.lineWidth = 2; for (let i = 0; i < 5; i++) { let x = rnd() * b, y = rnd() * h; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) g.lineTo(x += rnd() * 26 - 13, y += rnd() * 26); g.stroke(); } }
}));
const gressT = a => flis(lerret(512, 512, (g, b, h) => {
  g.fillStyle = a.gress[0]; g.fillRect(0, 0, b, h);
  for (let i = 0; i < 15000; i++) { g.strokeStyle = a.gress[i % 3]; g.globalAlpha = .3 + rnd() * .5; const x = rnd() * b, y = rnd() * h; g.lineWidth = a.sno ? 3 : 1.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd() * 6 - 3, y - (a.sno ? 2 : 4 + rnd() * 8)); g.stroke(); }
}));
function fasade(farge, varm) { // trevegg med vinduer og dør
  return lerret(512, 320, (g, b, h) => {
    g.fillStyle = farge; g.fillRect(0, 0, b, h);
    for (let x = 0; x < b; x += 13) { g.fillStyle = 'rgba(0,0,0,.20)'; g.fillRect(x, 0, 2, h); g.fillStyle = `rgba(255,255,255,${rnd() * .07})`; g.fillRect(x + 2, 0, 11, h); }
    const gr = g.createLinearGradient(0, h * .7, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(30,20,10,.28)'); g.fillStyle = gr; g.fillRect(0, 0, b, h);
    g.fillStyle = '#77736d'; g.fillRect(0, h - 18, b, 18);
    const vindu = (x, y, w, v) => { g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(x - 5, y - 2, w + 14, v + 14); g.fillStyle = '#f7f5ef'; g.fillRect(x - 8, y - 8, w + 16, v + 16); const q = g.createLinearGradient(x, y, x + w, y + v); if (rnd() < varm) { q.addColorStop(0, '#f8d58a'); q.addColorStop(1, '#c98a3c'); } else { q.addColorStop(0, '#a8c8de'); q.addColorStop(.5, '#4a6274'); q.addColorStop(1, '#27343f'); } g.fillStyle = q; g.fillRect(x, y, w, v); g.fillStyle = '#f7f5ef'; g.fillRect(x + w / 2 - 2.5, y, 5, v); g.fillRect(x, y + v * .36, w, 4); };
    for (const x of [44, 168, 292, 408]) vindu(x, 36, 58, 72);
    for (const x of [44, 292, 408]) vindu(x, 178, 58, 78);
    g.fillStyle = '#f7f5ef'; g.fillRect(158, 160, 76, 144); g.fillStyle = '#3b4d44'; g.fillRect(166, 168, 60, 134); g.fillStyle = '#e8b93c'; g.fillRect(214, 234, 6, 6); g.fillStyle = '#9b9790'; g.fillRect(148, 300, 96, 20);
  });
}
const takT = (f, sno) => flis(lerret(256, 256, (g, b, h) => {
  g.fillStyle = f; g.fillRect(0, 0, b, h); for (let y = 0; y < h; y += 32) for (let x = 0; x < b; x += 32) { const gr = g.createLinearGradient(x, 0, x + 32, 0); gr.addColorStop(0, 'rgba(0,0,0,.3)'); gr.addColorStop(.4, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(0,0,0,.2)'); g.fillStyle = gr; g.fillRect(x, y, 32, 32); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y + 28, 32, 4); }
  if (sno) { g.fillStyle = 'rgba(246,250,255,.93)'; g.fillRect(0, 0, b, h); }
}));

// ---------- bil ----------
const bilFelles = {};
function lagBil(farge) {
  const f = bilFelles; const bil = new THREE.Group();
  if (!f.klar) {
    f.klar = 1;
    const ekstr = (form, bredde, fas) => { const g = new THREE.ExtrudeGeometry(form, { depth: bredde - 2 * fas, bevelEnabled: true, bevelThickness: fas, bevelSize: fas, bevelSegments: 4, curveSegments: 14 }); g.translate(0, 0, -(bredde - 2 * fas) / 2); g.rotateY(-Math.PI / 2); return g; };
    const k = new THREE.Shape(); k.moveTo(-2.05, .42); k.lineTo(-1.74, .34); k.absarc(-1.3, .36, .43, Math.PI, 0, true); k.lineTo(.89, .3); k.absarc(1.32, .36, .43, Math.PI, 0, true); k.lineTo(2.06, .38);
    k.quadraticCurveTo(2.16, .55, 2.08, .7); k.quadraticCurveTo(1.9, .86, 1.05, .95); k.lineTo(-1.95, .98); k.quadraticCurveTo(-2.14, .9, -2.12, .6); k.closePath(); f.kropp = ekstr(k, 1.8, .07);
    const gl = new THREE.Shape(); gl.moveTo(1.12, .92); gl.quadraticCurveTo(.6, 1.36, .28, 1.47); gl.quadraticCurveTo(-.6, 1.56, -1.5, 1.46); gl.quadraticCurveTo(-1.85, 1.25, -1.98, .94); gl.closePath(); f.glass = ekstr(gl, 1.5, .07);
    const tk = new THREE.Shape(); tk.moveTo(.34, 1.47); tk.quadraticCurveTo(-.6, 1.585, -1.56, 1.47); tk.lineTo(-1.5, 1.53); tk.quadraticCurveTo(-.6, 1.64, .26, 1.53); tk.closePath(); f.tak = ekstr(tk, 1.5, .03);
    f.hjul = new THREE.CylinderGeometry(.34, .34, .23, 22).rotateZ(Math.PI / 2); f.felg = new THREE.CylinderGeometry(.21, .21, .245, 10).rotateZ(Math.PI / 2); f.lys = new THREE.BoxGeometry(.42, .13, .08); f.smalt = new THREE.BoxGeometry(.13, .13, .1); f.skilt = new THREE.PlaneGeometry(.52, .12); f.stolpe = new THREE.BoxGeometry(1.53, .5, .07); f.list = new THREE.BoxGeometry(1.5, .16, .06);
    f.dekk = new THREE.MeshStandardMaterial({ color: 0x15161a, roughness: .92 }); f.metall = new THREE.MeshStandardMaterial({ color: 0xc8cdd4, metalness: .85, roughness: .3 }); f.rute = new THREE.MeshStandardMaterial({ color: 0x10171e, metalness: .5, roughness: .06, envMapIntensity: 1.4 }); f.svart = new THREE.MeshStandardMaterial({ color: 0x1b1c20, roughness: .6 });
    f.front = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff6dd, emissiveIntensity: .9, roughness: .2 }); f.bak = new THREE.MeshStandardMaterial({ color: 0x8a0c0c, emissive: 0xd01010, emissiveIntensity: .45, roughness: .3 });
    f.skiltM = new THREE.MeshStandardMaterial({ map: lerret(256, 58, (g, b, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, b, h); g.fillStyle = '#1b3f9a'; g.fillRect(0, 0, 26, h); g.fillStyle = '#111'; g.font = 'bold 44px Arial'; g.fillText('LK 12345', 36, 45); }) });
  }
  const lakk = new THREE.MeshStandardMaterial({ color: farge, metalness: .35, roughness: .24, envMapIntensity: .8 });
  const del = (g, m, x = 0, y = 0, z = 0, skygge) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = !!skygge; bil.add(o); return o; };
  del(f.kropp, lakk, 0, 0, 0, 1); del(f.glass, f.rute, 0, 0, 0, 1); del(f.tak, lakk); del(f.list, f.svart, 0, .42, 2.14); del(f.list, f.svart, 0, .42, -2.15);
  const stolpe = del(f.stolpe, lakk, 0, 1.2, -.5); stolpe.scale.set(1.0, .9, 1.4);
  bil.hjul = []; for (const x of [-.8, .8]) for (const z of [1.32, -1.3]) { const h = new THREE.Group(); h.position.set(x, .34, z); h.rotation.order = 'YXZ'; h.add(new THREE.Mesh(f.hjul, f.dekk), new THREE.Mesh(f.felg, f.metall)); bil.add(h); bil.hjul.push(h); }
  bil.brems = f.bak.clone();
  for (const x of [-.6, .6]) { del(f.lys, f.front, x, .68, 2.13); del(f.lys, bil.brems, x, .76, -2.165); }
  const s = del(f.skilt, f.skiltM, 0, .6, -2.2); s.rotation.y = Math.PI;
  const blink = () => new THREE.MeshStandardMaterial({ color: 0x9a5a10, emissive: 0xff8a00, emissiveIntensity: 0 }); bil.bV = blink(); bil.bH = blink();
  for (const z of [2.1, -2.165]) { del(f.smalt, bil.bH, -.83, .7, z); del(f.smalt, bil.bV, .83, .7, z); } // høyre er -x
  return bil;
}

// ---------- verden ----------
function byggVerden(o) {
  rnd = lagRnd(o.dag * 7919 + 13);
  const A = ARSTID[[0, 1, 2][Math.floor((o.dag - 1) / 2) % 3]], scene = new THREE.Scene(), V = { scene, A, hinder: [], fly: [] };
  scene.background = new THREE.Color(A.hor); scene.fog = new THREE.Fog(A.hor, 130, 620);
  // himmel med skyer
  const solR = new THREE.Vector3(.55, .62, .35).normalize();
  const himmel = new THREE.Mesh(new THREE.SphereGeometry(1400, 24, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { t: { value: new THREE.Color(A.topp) }, h: { value: new THREE.Color(A.hor) }, s: { value: solR } },
    vertexShader: 'varying vec3 p; void main(){ p = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `varying vec3 p; uniform vec3 t, h, s; float r(vec2 a){ return fract(sin(dot(a, vec2(12.98, 78.23))) * 43758.5); } float n(vec2 a){ vec2 i = floor(a), f = fract(a); f = f*f*(3.-2.*f); return mix(mix(r(i), r(i+vec2(1,0)), f.x), mix(r(i+vec2(0,1)), r(i+vec2(1,1)), f.x), f.y); }
      void main(){ vec3 d = normalize(p); float y = max(d.y, 0.); vec3 c = mix(h, t, pow(y, .55)); vec2 u = d.xz / (y + .12) * 1.6; float k = n(u)*.5 + n(u*2.1)*.27 + n(u*4.3)*.15 + n(u*8.7)*.08; c = mix(c, vec3(1.), smoothstep(.5, .78, k) * smoothstep(.03, .22, y) * .9); c += vec3(1., .85, .6) * pow(max(dot(d, s), 0.), 260.) * 1.4; gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
      }` }));
  himmel.renderOrder = -1; scene.add(himmel); V.himmel = himmel;
  if (!R.env) { const pm = new THREE.PMREMGenerator(R), es = new THREE.Scene(); es.add(himmel.clone()); es.add(new THREE.Mesh(new THREE.CircleGeometry(900, 24).rotateX(-Math.PI / 2).translate(0, -20, 0), new THREE.MeshBasicMaterial({ color: 0x5c6650 }))); R.env = pm.fromScene(es, 0, 1, 2000).texture; }
  scene.environment = R.env;
  scene.add(new THREE.HemisphereLight(0xdcecff, A.sno ? 0xb9c4d0 : 0x6b7048, .75));
  const sol = new THREE.DirectionalLight(A.sol, A.lys); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 220 }); sol.shadow.bias = -.0005; sol.shadow.normalBias = .05; scene.add(sol, sol.target); V.sol = sol; V.solR = solR;

  // ruta: nord, øst eller vest, nord ...
  const svinger = Math.min(2 + Math.floor((o.dag - 1) / 2), 4), seg = []; let px = 0, pz = 0, side = rnd() < .5 ? 1 : -1;
  for (let i = 0; i <= svinger; i++) {
    const h = i % 2 ? side * Math.PI / 2 : 0; if (i % 2) side = -side;
    const len = mellom(165, 225), amp = mellom(5, 12) * (rnd() < .5 ? -1 : 1), d = [Math.sin(h), Math.cos(h)], n = [-d[1], d[0]], x0 = px, z0 = pz;
    const pkt = t => { const u = (t / len - .18) / .64, k = u > 0 && u < 1 ? amp * Math.sin(Math.PI * u) ** 2 : 0; return [x0 + d[0] * t + n[0] * k, z0 + d[1] * t + n[1] * k]; };
    seg.push({ h, len, d, n, pkt, start: [x0, z0] }); px += d[0] * len; pz += d[1] * len; seg[i].slutt = [px, pz];
  }
  const kryss = seg.slice(0, -1).map((s, i) => ({ p: s.slutt, retn: Math.sign(Math.sin(seg[i + 1].h - s.h)) > 0 ? 'v' : 'h' })); // økende h er venstre
  const rute = [], RAD = 8; V.kryss = kryss;
  seg.forEach((s, i) => {
    const a = i ? RAD : 0, b = s.len - (i < svinger ? RAD : 0); for (let t = a; t < b; t++) rute.push(s.pkt(t));
    if (i < svinger) { const q = seg[i + 1], c = [s.slutt[0] - s.d[0] * RAD + q.d[0] * RAD, s.slutt[1] - s.d[1] * RAD + q.d[1] * RAD]; kryss[i].s = rute.length; for (let k = 0; k < 12; k++) { const v = k / 12 * Math.PI / 2; rute.push([c[0] - q.d[0] * RAD * Math.cos(v) + s.d[0] * RAD * Math.sin(v), c[1] - q.d[1] * RAD * Math.cos(v) + s.d[1] * RAD * Math.sin(v)]); } }
  });
  V.L = rute.length - 1;
  V.ved = s => { s = klem(s, 0, V.L - .001); const i = Math.floor(s), f = s - i, a = rute[i], b = rute[i + 1]; const c = rute[Math.max(0, i - 1)], e = rute[Math.min(V.L, i + 2)]; return { x: a[0] + (b[0] - a[0]) * f, z: a[1] + (b[1] - a[1]) * f, h: Math.atan2(e[0] - c[0], e[1] - c[1]) }; };
  V.rute = rute;

  // alle veiene, med stubber forbi kryssene
  const STUB = 46, veier = seg.map((s, i) => { const p = []; for (let t = i ? -STUB : -26; t <= s.len + (i < svinger ? STUB : 12); t += 2) p.push(s.pkt(t)); return p; });
  const pr = []; veier.forEach(v => v.forEach((p, i) => { if (i % 3 === 0) pr.push(p); }));
  const E = seg[svinger]; V.ende = E; const skole = { x: E.slutt[0] + E.d[0] * 42, z: E.slutt[1] + E.d[1] * 42 }; for (let a = -24; a <= 24; a += 8) for (let b = 4; b <= 52; b += 8) pr.push([E.slutt[0] + E.n[0] * a + E.d[0] * b, E.slutt[1] + E.n[1] * a + E.d[1] * b]);
  const avst = (x, z) => { let m = 1e9; for (const p of pr) { const a = p[0] - x, b = p[1] - z, q = a * a + b * b; if (q < m) m = q; } return Math.sqrt(m); }; V.avst = avst;

  const ribbe = (p, inn, ut, y, vS) => { const pos = [], uv = [], ix = []; let l = 0;
    p.forEach((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], m = Math.hypot(dx, dz) || 1, nx = -dz / m, nz = dx / m; if (i) l += Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]);
      pos.push(q[0] + nx * inn, y, q[1] + nz * inn, q[0] + nx * ut, y, q[1] + nz * ut); uv.push(0, l / vS, 1, l / vS); if (i) { const k = i * 2; ix.push(k - 2, k, k - 1, k - 1, k, k + 1); } });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; };
  const flat = (g, m) => { const o2 = new THREE.Mesh(g, m); o2.receiveShadow = true; scene.add(o2); return o2; };
  const ds = THREE.DoubleSide, asf = new THREE.MeshStandardMaterial({ map: asfaltT(A.sno), roughness: A.sno ? .7 : .93, side: ds, envMapIntensity: .4 });
  const grus = new THREE.MeshStandardMaterial({ color: A.sno ? 0xdfe6ec : 0x8d8676, roughness: 1, side: ds }), hvit = new THREE.MeshStandardMaterial({ color: 0xe9e9e4, roughness: .8, side: ds }), gul = new THREE.MeshStandardMaterial({ color: 0xe9b11c, roughness: .8, side: ds }), fortau = new THREE.MeshStandardMaterial({ color: A.sno ? 0xc9d0d6 : 0xa09d96, roughness: .95, side: ds });
  const iKryss = (p, r) => kryss.some(k => Math.hypot(k.p[0] - p[0], k.p[1] - p[1]) < r), biter = (v, r) => { const ut = []; let n = []; for (const p of v) { if (iKryss(p, r)) { if (n.length > 1) ut.push(n); n = []; } else n.push(p); } if (n.length > 1) ut.push(n); return ut; };
  veier.forEach((v, i) => {
    flat(ribbe(v, -VEI - 1.3, VEI + 1.3, .015 + i * .004, 4), grus); flat(ribbe(v, -VEI, VEI, .05 + i * .008, 7), asf);
    biter(v, 8).forEach(b => { for (const k of [-1, 1]) flat(ribbe(b, k * (VEI - .28), k * (VEI - .16), .1, 4), hvit); flat(ribbe(b, -VEI - 3.2, -VEI - 1.2, .13, 4), fortau); for (let k = 0; k + 1 < b.length; k += 3) flat(ribbe(b.slice(k, k + 2), -.07, .07, .1, 4), gul); });
  });

  // terreng: flatt ved veien, bakker lenger unna
  const cx = (Math.min(...pr.map(p => p[0])) + Math.max(...pr.map(p => p[0]))) / 2, cz = (Math.min(...pr.map(p => p[1])) + Math.max(...pr.map(p => p[1]))) / 2;
  const bolge = (x, z) => Math.sin(x * .021 + 1) * Math.cos(z * .017) * 5 + Math.sin(x * .047 + z * .031) * 2.4 + 4;
  const hoyde = (x, z, d = avst(x, z)) => -.03 + glatt(17, 85, d) * (bolge(x, z) + d * .05); V.hoyde = hoyde;
  const tg = new THREE.PlaneGeometry(1300, 1500, 130, 150).rotateX(-Math.PI / 2), tp = tg.attributes.position, tf = []; tg.translate(cx, 0, cz);
  for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), z = tp.getZ(i); tp.setY(i, hoyde(x, z)); const k = .86 + .2 * Math.sin(x * .05) * Math.sin(z * .043) + rnd() * .08; tf.push(k, k, k); }
  tg.setAttribute('color', new THREE.Float32BufferAttribute(tf, 3)); tg.computeVertexNormals(); const uvA = tg.attributes.uv; for (let i = 0; i < uvA.count; i++) uvA.setXY(i, tp.getX(i) / 7, tp.getZ(i) / 7);
  flat(tg, new THREE.MeshStandardMaterial({ map: gressT(A), vertexColors: true, roughness: 1, envMapIntensity: .3 }));
  // fjell
  const fp = [], fc = [], fi = [], N = 420, blek = new THREE.Color(A.hor); for (let i = 0; i <= N; i++) { const v = i / N * Math.PI * 2, hh = 50 + 70 * Math.abs(Math.sin(v * 3 + 1)) + 34 * Math.abs(Math.sin(v * 8)) + 15 * Math.abs(Math.sin(v * 19)) + 9 * Math.abs(Math.sin(v * 43)) + (i % N ? rnd() * 5 : 2); for (const [r, y, f] of [[760, -10, 0x6d8a78], [860, hh * .6, 0x7f97a8], [940, hh * 1.25, A.sno || hh > 120 ? 0xf2f6fa : 0x8ba0b0]]) { fp.push(cx + Math.sin(v) * r, y, cz + Math.cos(v) * r); const c = new THREE.Color(f).lerp(blek, .3); fc.push(c.r, c.g, c.b); } if (i) for (let k = 0; k < 2; k++) { const a = (i - 1) * 3 + k, b = i * 3 + k; fi.push(a, a + 1, b, b, a + 1, b + 1); } }
  const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3)); fg.setAttribute('color', new THREE.Float32BufferAttribute(fc, 3)); fg.setIndex(fi); scene.add(new THREE.Mesh(fg, new THREE.MeshBasicMaterial({ vertexColors: true, side: ds, fog: false })));

  // hus langs veien
  const husListe = [], farger = ['#9c2b22', '#e9e4d6', '#d9a93c', '#5f7f8f', '#c9b48a'];
  seg.forEach((s, i) => { for (const k of [-1, 1]) for (let t = 18; t < s.len - 8; t += mellom(21, 29)) { const p = s.pkt(t), q = [p[0] + s.n[0] * k * 17, p[1] + s.n[1] * k * 17]; if (rnd() < .22 || avst(q[0], q[1]) < 13.5 || husListe.some(z => Math.hypot(z.x - q[0], z.z - q[1]) < 17)) continue; husListe.push({ x: q[0], z: q[1], r: Math.atan2(-s.n[0] * k, -s.n[1] * k), t: Math.floor(rnd() * 5), k: mellom(.92, 1.1) }); } });
  const gavl = new THREE.BufferGeometry(); { const b = 5.4, d = 3.9, h = 5.2, t = 8.1, pos = [], uv = [], ix = []; const flate = (p, u) => { const n = pos.length / 3; p.forEach(q => pos.push(...q)); u.forEach(q => uv.push(...q)); for (let i = 2; i < p.length; i++) ix.push(n, n + i - 1, n + i); };
    const kv = [[0, 0], [1, 0], [1, 1], [0, 1]]; flate([[-b, 0, d], [b, 0, d], [b, h, d], [-b, h, d]], kv); flate([[b, 0, -d], [-b, 0, -d], [-b, h, -d], [b, h, -d]], kv);
    for (const k of [1, -1]) flate([[k * b, 0, k * d], [k * b, 0, -k * d], [k * b, h, -k * d], [k * b, t, 0], [k * b, h, k * d]], [[.54, .01], [.99, .01], [.99, .64], [.765, .995], [.54, .64]]); gavl.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gavl.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); gavl.setIndex(ix); gavl.computeVertexNormals(); }
  const takG = new THREE.BoxGeometry(11.7, .24, 5.75), tuv = takG.attributes.uv; for (let i = 0; i < tuv.count; i++) tuv.setXY(i, tuv.getX(i) * 5, tuv.getY(i) * 2.4);
  const takM = [takT('#3c3f45', A.sno), takT('#8a4331', A.sno)].map(m => new THREE.MeshStandardMaterial({ map: m, roughness: .85 })), pipeM = new THREE.MeshStandardMaterial({ color: 0x8d5a48, roughness: 1 }), M4 = new THREE.Matrix4(), dum = new THREE.Object3D();
  const inst = (g, m, liste, skygge = true) => { if (!liste.length) return; const im = new THREE.InstancedMesh(g, m, liste.length); liste.forEach((x, i) => { im.setMatrixAt(i, x.m); if (x.c) im.setColorAt(i, x.c); }); im.castShadow = skygge; im.receiveShadow = true; im.frustumCulled = false; scene.add(im); return im; };
  const pl = (x, y, z, ry = 0, s = 1, rx = 0, sy = s) => { dum.position.set(x, y, z); dum.rotation.set(rx, ry, 0, 'YXZ'); dum.scale.set(s, sy, s); dum.updateMatrix(); return dum.matrix.clone(); };
  farger.forEach((f, t) => inst(gavl, new THREE.MeshStandardMaterial({ map: fasade(f, A.sno ? .6 : .2), roughness: .88, envMapIntensity: .5 }), husListe.filter(h => h.t === t).map(h => ({ m: pl(h.x, 0, h.z, h.r, h.k) }))));
  const tak = [[], []], piper = []; husListe.forEach(h => { const b = new THREE.Matrix4().copy(pl(h.x, 0, h.z, h.r, h.k)); for (const k of [1, -1]) { M4.makeRotationX(k * .636); const a = new THREE.Matrix4().makeTranslation(0, 6.62, k * 2.1).multiply(M4); tak[h.t % 2].push({ m: b.clone().multiply(a) }); } piper.push({ m: b.clone().multiply(new THREE.Matrix4().makeTranslation(2.4, 8.2, 0)) }); V.hinder.push([h.x - Math.cos(h.r) * 2.6, h.z + Math.sin(h.r) * 2.6, 4.2], [h.x + Math.cos(h.r) * 2.6, h.z - Math.sin(h.r) * 2.6, 4.2]); });
  tak.forEach((l, i) => inst(takG, takM[i], l)); inst(new THREE.BoxGeometry(.8, 1.7, .8), pipeM, piper);
  // hekker mellom husene og parkerte biler
  const hekk = []; husListe.forEach(h => { for (const k of [-1, 1]) { const x = h.x + Math.cos(h.r) * 8.6 * k + Math.sin(h.r) * 4, z = h.z - Math.sin(h.r) * 8.6 * k + Math.cos(h.r) * 4; if (avst(x, z) > 9.5) hekk.push({ m: pl(x, .55, z, h.r) }); } });
  inst(new THREE.BoxGeometry(.9, 1.3, 7), new THREE.MeshStandardMaterial({ color: A.sno ? 0xffffff : 0xb9d6a0, map: gressT(A), roughness: 1, envMapIntensity: .5 }), hekk);

  // trær: graner med takkete greinlag og løvtrær av mange bladklaser
  const rygg = (deler) => { const pos = [], nor = [], col = []; for (const [g0, fn] of deler) { const g = g0.index ? g0.toNonIndexed() : g0; const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); const c = fn(p.getX(i), p.getY(i), p.getZ(i)); col.push(c.r, c.g, c.b); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g; };
  const stamme = (f) => () => new THREE.Color(f), granD = [[new THREE.CylinderGeometry(.13, .22, 1.6, 7).translate(0, .8, 0), stamme(0x4a3524)]];
  for (let l = 0; l < 8; l++) { const r = 2.25 * (1 - l / 8.6), g = new THREE.ConeGeometry(r, 1.75, 22, 1, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < 0) { const k = (i % 2 ? 1.12 : .74) * (.9 + rnd() * .2); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); p.setY(i, p.getY(i) - (i % 2 ? .22 : -.12)); } g.computeVertexNormals(); g.rotateY(l * .7).translate(0, 1.6 + l * .92, 0); const gr = new THREE.Color(A.gran); granD.push([g, (x, y, z) => gr.clone().multiplyScalar(.45 + .75 * klem(Math.hypot(x, z) / (r || 1), 0, 1) + rnd() * .12)]); }
  const lovD = [[new THREE.CylinderGeometry(.11, .2, 3.4, 7).translate(0, 1.7, 0), (x, y) => new THREE.Color(Math.sin(y * 9 + x * 7) > .55 ? 0x2d2a28 : 0xd9d5cb)]];
  // krona: mange små bladkort som vender ut fra midten, så lyset faller mykt
  const bladT = lerret(256, 256, (g, b) => { for (let i = 0; i < 260; i++) { const v = rnd() * 7, q = Math.sqrt(rnd()) * 106; const l = 150 + rnd() * 105; g.fillStyle = `rgb(${l},${l},${l})`; g.beginPath(); g.ellipse(b / 2 + Math.cos(v) * q, b / 2 + Math.sin(v) * q, 12, 6.5, rnd() * 7, 0, 7); g.fill(); } });
  const krone = new THREE.BufferGeometry(); { const pos = [], nor = [], uv = [], col = [], ix = [], a = new THREE.Vector3(), e = new THREE.Vector3(), f = new THREE.Vector3(), n = new THREE.Vector3(), c = new THREE.Vector3(0, 4.5, 0);
    for (let k = 0; k < 190; k++) { const v = rnd() * 6.283, y = rnd() * 2 - 1, r = Math.cbrt(.25 + rnd() * .75), w = Math.sqrt(1 - y * y); n.set(Math.cos(v) * w, y, Math.sin(v) * w); a.set(n.x * 1.95, n.y * 2.35 * (y < 0 ? .75 : 1), n.z * 1.95).multiplyScalar(r * (1 + .14 * Math.sin(v * 3 + y * 5))).add(c);
      e.set(rnd() - .5, rnd() - .5, rnd() - .5).normalize(); f.crossVectors(e, n).normalize(); const s = mellom(.5, .85), nr = pos.length / 3, l = .42 + .58 * r * klem(.62 + .5 * y, .3, 1);
      for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(a.x + (e.x * p + f.x * q) * s, a.y + (e.y * p + f.y * q) * s, a.z + (e.z * p + f.z * q) * s); nor.push(n.x, n.y * .8 + .35, n.z); uv.push((p + 1) / 2, (q + 1) / 2); col.push(l, l, l); } ix.push(nr, nr + 1, nr + 2, nr, nr + 2, nr + 3); }
    krone.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); krone.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); krone.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); krone.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); krone.setIndex(ix); }
  const tre = [[], []]; const L0 = A.lov.map(x => new THREE.Color(x)), b0 = new THREE.Box3().setFromPoints(pr.map(p => new THREE.Vector3(p[0], 0, p[1]))).expandByScalar(95);
  for (let i = 0; i < 1500 && tre[0].length + tre[1].length < 560; i++) { const x = mellom(b0.min.x, b0.max.x), z = mellom(b0.min.z, b0.max.z), d = avst(x, z); if (d < 9.5 || d > 100 || husListe.some(h => Math.hypot(h.x - x, h.z - z) < 9)) continue; const g = rnd() < .62 && d > 14 ? 0 : 1, s = mellom(.8, 1.5); tre[g].push({ m: pl(x, hoyde(x, z, d) - .1, z, rnd() * 6, s, 0, s * mellom(.9, 1.2)), c: g ? L0[Math.floor(rnd() * 3)] : new THREE.Color().setScalar(mellom(.8, 1.15)) }); if (d < 30) V.hinder.push([x, z, .45]); }
  const treM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, envMapIntensity: .35, side: ds }); inst(rygg(granD), treM, tre[0]); inst(rygg(lovD), treM, tre[1].map(t => ({ m: t.m }))); const bladM = new THREE.MeshStandardMaterial({ map: bladT, vertexColors: true, alphaTest: .5, roughness: 1, side: ds, envMapIntensity: .6 });
  bladM.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); }; // begge sider av bladet lyses likt
  const kr = inst(krone, bladM, tre[1]); if (kr) kr.receiveShadow = false;

  // lyktestolper, skilt og veisperringer
  const st = []; veier.forEach(v => { for (let i = 8; i < v.length; i += 17) { const a = v[i - 1], b = v[i], h = Math.atan2(b[0] - a[0], b[1] - a[1]), x = b[0] + Math.cos(h) * 6.9, z = b[1] - Math.sin(h) * 6.9; if (avst(x, z) < 5.6 || iKryss(b, 11)) continue; st.push({ m: pl(x, 0, z, h) }); V.hinder.push([x, z, .25]); } });
  inst(rygg([[new THREE.CylinderGeometry(.06, .1, 6.4, 8).translate(0, 3.2, 0), stamme(0x7d838a)], [new THREE.BoxGeometry(1.7, .07, .07).translate(-.8, 6.3, 0), stamme(0x7d838a)], [new THREE.BoxGeometry(.7, .1, .24).translate(-1.6, 6.27, 0), stamme(0xf6f1dc)]]), new THREE.MeshStandardMaterial({ vertexColors: true, metalness: .3, roughness: .5 }), st);
  const metall = new THREE.MeshStandardMaterial({ color: 0x8a9098, metalness: .6, roughness: .4 });
  const skilt = (x, z, h, b, hh, y, tegn) => { const g = new THREE.Group(); const p = new THREE.Mesh(new THREE.PlaneGeometry(b, hh), new THREE.MeshStandardMaterial({ map: lerret(512, Math.round(512 * hh / b), tegn), roughness: .5, side: ds, transparent: true, alphaTest: .4 })); p.position.y = y; p.rotation.y = Math.PI; p.castShadow = true; g.add(p); for (const k of b > 1.5 ? [-b * .35, b * .35] : [0]) { const s = new THREE.Mesh(new THREE.CylinderGeometry(.05, .05, y, 6), metall); s.position.set(k, y / 2, .05); s.castShadow = true; g.add(s); } g.position.set(x, 0, z); g.rotation.y = h; scene.add(g); V.hinder.push([x, z, .5]); };
  kryss.forEach((k, i) => {
    const s = seg[i], p = s.pkt(s.len - 13); // blått skolesskilt før krysset, på høyre side
    skilt(p[0] + s.n[0] * 6.2, p[1] + s.n[1] * 6.2, s.h, 3, 1.1, 2.7, (g, b, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, b, h); g.fillStyle = '#14509c'; g.fillRect(9, 9, b - 18, h - 18); g.fillStyle = '#fff'; g.font = 'bold 92px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(k.retn === 'h' ? 'Skole ➜' : 'Skole', b / 2 + (k.retn === 'h' ? 0 : 56), h / 2 + 6); if (k.retn === 'v') { g.save(); g.translate(98, h / 2 + 6); g.scale(-1, 1); g.fillText('➜', 0, 0); g.restore(); } });
    const q = s.pkt(s.len - 7.5); skilt(q[0] + s.n[0] * 5.4, q[1] + s.n[1] * 5.4, s.h, 1, .9, 2.2, (g, b, h) => { g.lineJoin = 'round'; g.lineWidth = 60; g.strokeStyle = '#d01f1f'; g.fillStyle = '#fff'; g.beginPath(); g.moveTo(40, 44); g.lineTo(b - 40, 44); g.lineTo(b / 2, h - 44); g.closePath(); g.stroke(); g.fill(); });
    const e = seg[i + 1]; for (const [x, z, h] of [[k.p[0] + s.d[0] * 20, k.p[1] + s.d[1] * 20, s.h], [k.p[0] - e.d[0] * 20, k.p[1] - e.d[1] * 20, e.h + Math.PI]]) { // sperret vei
      const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ map: lerret(512, 64, (c, b, hh) => { c.fillStyle = '#fff'; c.fillRect(0, 0, b, hh); c.fillStyle = '#d4201c'; for (let a = -1; a < 9; a++) { c.beginPath(); c.moveTo(a * 64, hh); c.lineTo(a * 64 + 32, hh); c.lineTo(a * 64 + 64, 0); c.lineTo(a * 64 + 32, 0); c.fill(); } }), roughness: .6 });
      for (const y of [.55, 1.05]) { const b = new THREE.Mesh(new THREE.BoxGeometry(7, .32, .08), m); b.position.y = y; b.castShadow = true; g.add(b); } for (const a of [-3, 0, 3]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.1, 1.3, .5), metall); b.position.set(a, .65, 0); g.add(b); V.hinder.push([x + Math.cos(h) * a, z - Math.sin(h) * a, 1.3]); } g.position.set(x, 0, z); g.rotation.y = h; scene.add(g); }
  });

  // skolen med gårdsplass, flagg og folk
  const G = new THREE.Group(); G.position.set(E.slutt[0], 0, E.slutt[1]); G.rotation.y = E.h; scene.add(G);
  const plass = new THREE.Mesh(new THREE.PlaneGeometry(50, 34).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: A.sno ? 0xb9bfc6 : 0x77787b, roughness: .95 })); plass.position.set(0, .04, 16); plass.receiveShadow = true; G.add(plass);
  const murT = lerret(1024, 256, (g, b, h) => { g.fillStyle = '#a9583c'; g.fillRect(0, 0, b, h); for (let y = 0; y < h; y += 8) for (let x = (y / 8 % 2) * 10; x < b; x += 20) { g.fillStyle = `rgba(${rnd() < .5 ? '60,20,10' : '255,210,180'},${rnd() * .16})`; g.fillRect(x, y, 19, 7); } g.fillStyle = 'rgba(230,215,200,.25)'; for (let y = 7; y < h; y += 8) g.fillRect(0, y, b, 1);
    for (const y of [26, 142]) for (let x = 30; x < b - 60; x += 92) { if (y > 100 && x > 420 && x < 560) continue; g.fillStyle = '#fff'; g.fillRect(x - 5, y - 5, 72, 82); const q = g.createLinearGradient(x, y, x + 62, y + 72); q.addColorStop(0, '#b4d3e6'); q.addColorStop(.55, '#50697a'); q.addColorStop(1, '#f1cf8d'); g.fillStyle = q; g.fillRect(x, y, 62, 72); g.fillStyle = '#fff'; g.fillRect(x + 29, y, 4, 72); } g.fillStyle = '#fff'; g.fillRect(446, 138, 132, 118); g.fillStyle = '#2b5f86'; g.fillRect(454, 146, 56, 110); g.fillRect(514, 146, 56, 110); g.fillStyle = '#bcd8e8'; g.fillRect(462, 154, 40, 54); g.fillRect(522, 154, 40, 54); });
  const mur = new THREE.MeshStandardMaterial({ map: murT, roughness: .9 }), bygg = new THREE.Mesh(new THREE.BoxGeometry(42, 9, 12), mur); bygg.position.set(0, 4.5, 40); bygg.castShadow = bygg.receiveShadow = true; G.add(bygg);
  const tk = new THREE.Mesh(new THREE.BoxGeometry(43, .6, 13), new THREE.MeshStandardMaterial({ color: A.sno ? 0xf4f8fc : 0x33363b })); tk.position.set(0, 9.2, 40); tk.castShadow = true; G.add(tk);
  const navn = new THREE.Mesh(new THREE.PlaneGeometry(11, 1.9), new THREE.MeshStandardMaterial({ map: lerret(1024, 176, (g, b, h) => { g.fillStyle = '#14509c'; g.fillRect(0, 0, b, h); g.fillStyle = '#fff'; g.font = 'bold 128px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SKOLEN', b / 2, h / 2 + 8); }) })); navn.position.set(0, 10.5, 33.8); navn.rotation.y = Math.PI; G.add(navn);
  const stang = new THREE.Mesh(new THREE.CylinderGeometry(.06, .1, 12, 8), new THREE.MeshStandardMaterial({ color: 0xf5f5f5 })); stang.position.set(-14, 6, 27); stang.castShadow = true; G.add(stang);
  const flagg = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.6, 10, 1).translate(1.8, 0, 0), new THREE.MeshStandardMaterial({ side: ds, map: lerret(220, 160, g => { g.fillStyle = '#ba0c2f'; g.fillRect(0, 0, 220, 160); g.fillStyle = '#fff'; g.fillRect(60, 0, 40, 160); g.fillRect(0, 60, 220, 40); g.fillStyle = '#00205b'; g.fillRect(70, 0, 20, 160); g.fillRect(0, 70, 220, 20); }) })); flagg.position.set(-14, 10.5, 27); flagg.rotation.y = .5; G.add(flagg); V.flagg = flagg;
  const folk = (x, z, f, hud, har, s) => { const g = new THREE.Group(), m = c => new THREE.MeshStandardMaterial({ color: c, roughness: .85 }); const d = (geo, c, y, xx = 0, zz = 0) => { const q = new THREE.Mesh(geo, m(c)); q.position.set(xx, y, zz); q.castShadow = true; g.add(q); }; d(new THREE.CapsuleGeometry(.2, .42, 4, 10), f, .98); for (const k of [-.1, .1]) d(new THREE.CapsuleGeometry(.075, .5, 3, 8), 0x2c3550, .35, k); for (const k of [-.28, .28]) d(new THREE.CapsuleGeometry(.055, .42, 3, 8), f, .98, k); d(new THREE.SphereGeometry(.19, 16, 12), hud, 1.53); d(new THREE.SphereGeometry(.2, 16, 10, 0, 7, 0, 1.6), har, 1.56, 0, .03); g.scale.setScalar(s); g.position.set(x, 0, z); g.rotation.y = Math.PI; G.add(g); V.fly.push(g); };
  folk(-4.5, 22, 0x5a3b6e, 0xf3c8a8, 0x8f8a88, 1.12); [[6, 24, 0xd8423f], [7.2, 25, 0x2f7fd6], [9, 22, 0xffcf2e], [-9, 25, 0x55b85f], [-10.2, 24, 0xf09a3e], [13, 26, 0xd8457a]].forEach(([x, z, f], i) => folk(x, z, f, i % 3 ? 0xf3c8a8 : 0x8d5a3c, i % 2 ? 0x3a2416 : 0xd9b25f, .78));
  V.hinder.push([skole.x, skole.z, 5]);
  const ring = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 7).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x35d05a, transparent: true, opacity: .45, depthWrite: false })); ring.position.set(-FELT, .14, -3); G.add(ring); V.ring = ring;

  if (A.sno) { const n = 1400, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { p[i * 3] = mellom(-35, 35); p[i * 3 + 1] = mellom(0, 22); p[i * 3 + 2] = mellom(-35, 35); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); V.snofall = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: .13, transparent: true, opacity: .9 })); V.snofall.frustumCulled = false; scene.add(V.snofall); }
  return V;
}

// ---------- selve turen ----------
const styr = { v: 0, h: 0, g: 0, b: 0 }, tast = {}; let blinkS = null, aktiv = null;
const KART = { ArrowLeft: 'v', KeyA: 'v', ArrowRight: 'h', KeyD: 'h', ArrowUp: 'g', KeyW: 'g', ArrowDown: 'b', KeyS: 'b' };
addEventListener('keydown', e => { if (!aktiv) return; if (KART[e.code]) { tast[KART[e.code]] = 1; e.preventDefault(); } if (e.repeat) return; if (e.code === 'KeyQ') settBlink('v'); if (e.code === 'KeyE') settBlink('h'); if (e.code === 'Space') { aktiv.spill('tut'); e.preventDefault(); } });
addEventListener('keyup', e => { if (KART[e.code]) tast[KART[e.code]] = 0; });
addEventListener('blur', () => { for (const k in tast) tast[k] = 0; });
document.querySelectorAll('.ped button').forEach(k => { const n = k.dataset.k, av = () => { styr[n] = 0; k.classList.remove('nede'); }; k.addEventListener('pointerdown', e => { e.preventDefault(); try { k.setPointerCapture(e.pointerId); } catch (x) {} styr[n] = 1; k.classList.add('nede'); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) k.addEventListener(t, av); });
function settBlink(r) { blinkS = blinkS === r ? null : r; $('blinkV').classList.toggle('pa', blinkS === 'v'); $('blinkH').classList.toggle('pa', blinkS === 'h'); }
$('blinkV').addEventListener('pointerdown', () => settBlink('v')); $('blinkH').addEventListener('pointerdown', () => settBlink('h'));

export function startKjoring(o) {
  if (!R) { R = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .95; R.pr = Math.min(devicePixelRatio, 1.75); R.setPixelRatio(R.pr); $('bil').prepend(R.domElement); }
  const V = byggVerden(o), kam = new THREE.PerspectiveCamera(56, 1, .4, 2200); let bw = 0, bh = 0;
  const bil = lagBil(o.farge); V.scene.add(bil);
  const P = { s: 8, v: 0, rat: 0 }; { const a = V.ved(8); P.x = a.x - Math.cos(a.h) * FELT; P.z = a.z + Math.sin(a.h) * FELT; P.h = a.h; }
  const res = { krasj: 0, blinkOk: 0, svinger: V.kryss.length }; V.kryss.forEach(k => { k.ok = false; k.ferdig = false; });
  if (blinkS) settBlink(blinkS); for (const k in styr) styr[k] = 0;
  // trafikk
  const farger = [0xe8e8e6, 0x22252b, 0x8d949c, 0x27508a, 0xa32622, 0x3f5a46, 0xc7b58a], trafikk = [], antall = Math.min(3 + Math.floor(o.dag * .7), 8);
  for (let i = 0; i < antall; i++) trafikk.push({ m: 1, s: 75 + i * (V.L - 100) / antall + mellom(0, 22), fart: mellom(8, 11) });
  if (o.dag > 1) trafikk.push({ m: -1, s: 95, fart: 6.5 }); if (o.dag > 4) trafikk.push({ m: -1, s: V.L * .55, fart: 7 });
  trafikk.forEach((t, i) => { t.bil = lagBil(farger[(i + o.dag) % farger.length]); t.v = t.fart; t.stopp = 0; V.scene.add(t.bil); });
  const kp = new THREE.Vector3(), ks = new THREE.Vector3(), mal = new THREE.Vector3(), blikk = new THREE.Vector3(); let tid = 0, rist = 0, pause = 0, ferdig = 0, forst = true, snakket = 0, blinkTid = 0, bilder = 0, maltTid = 0, sveivet = 0;
  const { boble, si, spill } = o;

  function krasj(hva) { if (pause > 0) return; pause = 2.2; rist = 1; res.krasj++; P.v *= -.32; spill('krasj'); boble(hva === 'bil' ? 'Krasj! Maten ble ristet rundt!' : 'Bang! Maten ble ristet rundt!'); const b = o.barn[Math.floor(Math.random() * 3)]; setTimeout(() => si('Au! Matpakken!', b.tone), 400); }
  function tilVeien() { const a = V.ved(P.s); P.x = a.x - Math.cos(a.h) * FELT; P.z = a.z + Math.sin(a.h) * FELT; P.h = a.h; P.v = 0; forst = true; }
  $('tilbakeVei').onclick = tilVeien;

  function steg(dt) {
    tid += dt; pause = Math.max(0, pause - dt); rist = Math.max(0, rist - dt * 1.6);
    const ven = styr.v || tast.v, hoy = styr.h || tast.h; let gass = styr.g || tast.g, brems = styr.b || tast.b;
    // hvor på ruta er bilen?
    let best = 1e9, bi = P.s; for (let i = Math.max(0, Math.floor(P.s) - 25); i < Math.min(V.L, P.s + 25); i++) { const a = V.rute[i], d = (a[0] - P.x) ** 2 + (a[1] - P.z) ** 2; if (d < best) { best = d; bi = i; } } P.s = bi; const fra = Math.sqrt(best), av = V.ved(bi), utenfor = V.avst(P.x, P.z) > VEI + 1.6;
    const iMal = P.s > V.L - 9 && fra < 9; if (iMal) { gass = 0; brems = P.v > .3 ? 1 : 0; }
    const maks = utenfor ? 5 : 16.5, sno = V.A.sno;
    if (gass) P.v += (P.v < maks ? 6.2 * (1 - P.v / 22) : -9) * dt; else P.v -= Math.sign(P.v) * Math.min(Math.abs(P.v), (utenfor ? 8 : 2.2) * dt);
    if (P.v > maks) P.v -= 9 * dt; if (brems) P.v = P.v > .2 ? P.v - (sno ? 9 : 14) * dt : iMal ? 0 : Math.max(-4, P.v - 4 * dt);
    const vil = (hoy ? 1 : 0) - (ven ? 1 : 0); P.rat += (vil - P.rat) * Math.min(1, dt * (sno ? 5 : 7.5));
    P.h -= P.rat * klem(P.v / 5, -1, 1) * (1.35 - Math.abs(P.v) * .032) * dt;
    // litt hjelp til å holde seg rett på veien når man ikke svinger selv
    const narKryss = V.kryss.some(k => P.s > k.s - 16 && P.s < k.s + 13); let dv = ((av.h - P.h + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
    if (!vil && fra < 6 && Math.abs(dv) < .6 && P.v > 2 && (!narKryss || Math.abs(dv) < .25)) P.h += dv * Math.min(1, dt * 2.4);
    P.x += Math.sin(P.h) * P.v * dt; P.z += Math.cos(P.h) * P.v * dt;

    // kryss og blinklys
    const neste = V.kryss.find(k => !k.ferdig);
    for (const k of V.kryss) { if (!k.ferdig && P.s > k.s - 30 && P.s < k.s + 6 && blinkS === k.retn) k.ok = true; if (!k.ferdig && P.s > k.s + 13) { k.ferdig = true; if (blinkS) settBlink(blinkS); if (k.ok) { res.blinkOk++; spill('ferdig'); boble('Riktig blinket! +5 kr', 1500); } else boble('Du glemte å blinke!', 1700); } }
    if (neste && P.s > neste.s - 130) { const d = Math.max(0, Math.round((neste.s - P.s) / 10) * 10), h = neste.retn === 'h'; $('sPil').textContent = h ? '➡' : '⬅'; $('sTekst').textContent = d > 10 ? `Til ${h ? 'høyre' : 'venstre'} om ${d} m` : `Sving til ${h ? 'høyre' : 'venstre'} nå!`; $('sUnder').textContent = neste.ok || blinkS === neste.retn ? 'Du blinker riktig 👍' : d < 70 ? 'Husk å blinke!' : `${Math.round(V.L - P.s)} m til skolen`; if (d <= 70 && !neste.sagt) { neste.sagt = true; si(`Sving til ${h ? 'høyre' : 'venstre'}. Husk å blinke!`); } }
    else { $('sPil').textContent = '⬆'; $('sTekst').textContent = iMal ? 'Vi er framme!' : neste ? 'Kjør rett fram' : 'Kjør til skolen'; $('sUnder').textContent = `${Math.max(0, Math.round(V.L - P.s))} m igjen`; }
    $('tilbakeVei').style.display = fra > 13 || (Math.abs(P.v) < .5 && tid > 6 && (utenfor || Math.abs(dv) > 2)) ? 'block' : 'none';
    if (fra > 45) tilVeien();
    if (!snakket && P.s > V.L * .45) { snakket = 1; const b = o.barn[Math.floor(Math.random() * 3)], t = ['Er vi framme snart?', 'Hva har jeg i matboksen i dag?', 'Se, en fugl!'][o.dag % 3]; boble(`${b.navn}: ${t}`); si(t, b.tone); }

    // de andre bilene
    const fx = Math.sin(P.h), fz = Math.cos(P.h), ant = narKryss ? 1 : 0;
    for (const t of trafikk) {
      t.stopp = Math.max(0, t.stopp - dt); const a = V.ved(t.s), h = t.m > 0 ? a.h + Math.PI : a.h; // m = 1 kommer imot
      t.x = a.x - Math.cos(h) * FELT; t.z = a.z + Math.sin(h) * FELT; t.h = h; const tx = Math.sin(h), tz = Math.cos(h); let onsket = t.stopp ? 0 : t.fart;
      const foran = (x, z, l, b) => { const dx = x - t.x, dz = z - t.z, q = dx * tx + dz * tz, w = Math.abs(dx * tz - dz * tx); return q > 0 && q < l && w < b; };
      if (foran(P.x, P.z, 13, 2.1)) onsket = 0; for (const u of trafikk) if (u !== t && u.x !== undefined && u.m === t.m && foran(u.x, u.z, 11, 1.5)) onsket = Math.min(onsket, u.v * .8);
      const kr = V.kryss.find(k => Math.abs(t.s - k.s - 6) < 16); if (kr) onsket = Math.min(onsket, 6); t.v += klem(onsket - t.v, -13 * dt, 4 * dt); t.s -= t.m * t.v * dt;
      if (t.m > 0 && t.s < 3 || t.m < 0 && t.s > V.L - 30) { const ny = t.m > 0 ? V.L - 32 : 40; if (Math.abs(ny - P.s) > 110) t.s = ny; else { t.s = t.m > 0 ? 3 : V.L - 30; t.skjult = true; } } else t.skjult = false;
      t.bil.visible = !t.skjult; if (t.skjult) continue;
      t.bil.position.set(t.x, .06, t.z); t.bil.rotation.y = h; t.bil.hjul.forEach(q => { q.rotation.x += t.v * dt / .34; });
      const k2 = V.kryss.find(k => t.m > 0 ? t.s > k.s + 4 && t.s < k.s + 42 : t.s < k.s + 8 && t.s > k.s - 32), pa = k2 && (tid * 1.6 + t.s * .01) % 1 < .5 ? 2.6 : 0, til = k2 && (t.m > 0 ? (k2.retn === 'h' ? 'v' : 'h') : k2.retn); t.bil.bV.emissiveIntensity = til === 'v' ? pa : 0; t.bil.bH.emissiveIntensity = til === 'h' ? pa : 0; t.bil.brems.emissiveIntensity = onsket < t.v - .5 ? 2.2 : .45;
      // krasj: hver bil er to sirkler, en foran og en bak
      for (const p of [1.05, -1.05]) for (const q of [1.05, -1.05]) { const dx = P.x + fx * p - t.x - tx * q, dz = P.z + fz * p - t.z - tz * q, d = Math.hypot(dx, dz); if (d < 1.75) { const k = (1.75 - d) / (d || 1); P.x += dx * k; P.z += dz * k; if (Math.abs(P.v) > 1.5 || t.v > 3) { t.stopp = 2.5; t.v = 0; krasj('bil'); } else P.v = 0; } }
    }
    for (const c of V.hinder) { const dx0 = c[0] - P.x, dz0 = c[1] - P.z; if (dx0 * dx0 + dz0 * dz0 > 64) continue; for (const p of [1.1, -1.1]) { const dx = P.x + fx * p - c[0], dz = P.z + fz * p - c[1], d = Math.hypot(dx, dz), r = c[2] + .85; if (d < r) { P.x += dx * (r - d) / (d || 1); P.z += dz * (r - d) / (d || 1); if (Math.abs(P.v) > 4.5) krasj('ting'); else P.v *= .5; } } }

    // tegn bilen
    bil.position.set(P.x, .06, P.z); bil.rotation.set(klem((gass ? -.012 : 0) + (brems && P.v > 1 ? .022 : 0), -.03, .03), P.h, P.rat * P.v * .0022, 'YXZ'); sveivet += P.v * dt / .34; bil.hjul.forEach((q, i) => { q.rotation.x = sveivet; q.rotation.y = i % 2 ? 0 : -P.rat * .42; });
    blinkTid = blinkS ? blinkTid + dt : 0; const bl = blinkS && blinkTid % .7 < .35; if (bl !== steg.bl) { steg.bl = bl; if (blinkS) spill('blink'); } bil.bV.emissiveIntensity = bl && blinkS === 'v' ? 3.2 : 0; bil.bH.emissiveIntensity = bl && blinkS === 'h' ? 3.2 : 0; bil.brems.emissiveIntensity = brems ? 2.4 : .45;
    // kamera på skrå bakfra
    const hoyt = bw < bh ? 1.35 : 1; mal.set(P.x - fx * 8.6 * hoyt, 4.5 * hoyt, P.z - fz * 8.6 * hoyt); if (forst) { kp.copy(mal); forst = false; } kp.lerp(mal, 1 - Math.exp(-dt * 5)); const kd = Math.hypot(kp.x - P.x, kp.z - P.z); if (kd < 5) { kp.x = P.x - fx * 5; kp.z = P.z - fz * 5; }
    kam.position.copy(kp); if (rist) kam.position.add(ks.set((Math.random() - .5) * rist * .6, (Math.random() - .5) * rist * .6, 0)); blikk.set(P.x + fx * 7, .7, P.z + fz * 7); kam.lookAt(blikk);
    V.himmel.position.set(kp.x, 0, kp.z); V.sol.target.position.set(P.x + fx * 22, 0, P.z + fz * 22); V.sol.position.copy(V.sol.target.position).addScaledVector(V.solR, 110);
    V.ring.material.opacity = .3 + .2 * Math.sin(tid * 4); { const p = V.flagg.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 2 - tid * 5) * .16 * p.getX(i) / 2); p.needsUpdate = true; } V.fly.forEach((f, i) => { f.position.y = i ? Math.abs(Math.sin(tid * 5 + i)) * .1 : 0; });
    if (V.snofall) { V.snofall.position.set(P.x, 0, P.z); const p = V.snofall.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) - dt * 3.2; if (y < 0) y += 22; p.setY(i, y); } p.needsUpdate = true; }
    $('fart').textContent = Math.round(Math.abs(P.v) * 3.6); motorLyd(klem(Math.abs(P.v) / 16, 0, 1));
    if (iMal && Math.abs(P.v) < .35) ferdig += dt;
    return ferdig > .9;
  }
  function tegn() { const w = $('bil').clientWidth, h = $('bil').clientHeight; if (w && h && (w !== bw || h !== bh)) { bw = w; bh = h; kam.aspect = w / h; kam.fov = w < h ? 68 : 54; kam.updateProjectionMatrix(); R.setSize(w, h); } R.render(V.scene, kam); }

  return new Promise(losning => {
    let forrige = 0, raf; aktiv = { spill };
    function slutt() { cancelAnimationFrame(raf); aktiv = null; motorAv(); if (blinkS) settBlink(blinkS); for (const k in tast) tast[k] = 0; const felles = new Set(Object.values(bilFelles)); V.scene.traverse(q => { if (q.geometry && !felles.has(q.geometry)) q.geometry.dispose(); if (q.material && !felles.has(q.material)) { if (q.material.map) q.material.map.dispose(); q.material.dispose(); } if (q.isInstancedMesh) q.dispose(); }); V.sol.shadow.dispose(); delete window.__tur; losning(res); }
    function bilde(t) {
      raf = requestAnimationFrame(bilde); if (!forrige) { forrige = t; return; } const ekte = (t - forrige) / 1000; forrige = t; const dt = Math.min(.05, ekte);
      if (document.hidden) return; if (steg(dt)) return slutt(); tegn();
      // treg maskin: lavere oppløsning og enklere skygger
      if (ekte < .3) { bilder++; maltTid += ekte; } if (bilder === 50) { const snitt = maltTid / 50; bilder = 0; maltTid = 0; if (snitt > .027) { if (R.pr > 1) { R.pr = Math.max(1, R.pr - .4); R.setPixelRatio(R.pr); bw = 0; } else if (V.sol.castShadow && snitt > .036) V.sol.castShadow = false; } }
    }
    steg(.001); tegn(); $('laster').style.display = 'none';
    boble('Kjør barna til skolen!'); window.__tur = { steg, tegn, P, V, trafikk, res, settBlink, stopp: () => cancelAnimationFrame(raf), slutt, styr }; raf = requestAnimationFrame(bilde);
  });
}
