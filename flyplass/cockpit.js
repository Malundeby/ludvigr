// Cockpiten i Flysimulator: instrumentpanel med tre levende skjermer, midtkonsoll med gasspaker og et takpanel med brytere.
// Alle brytere har fast plass. Panelene har x mot høyre, y opp og z mot piloten.
import * as THREE from './lib/three.module.js';

const PI = Math.PI, std = o => new THREE.MeshStandardMaterial({ roughness: 0.6, metalness: 0.1, envMapIntensity: 0.5, ...o });
const FACE = "#56616d", EYE = new THREE.Vector3(13.4, 0.95, 0);
const M = { shell: std({ color: 0x3b444e, roughness: 0.85 }), black: std({ color: 0x15171a, roughness: 0.95, envMapIntensity: 0.2 }), frame: std({ color: 0x2a3037, roughness: 0.7 }), seat: std({ color: 0x24314a, roughness: 0.9 }),
  metal: std({ color: 0xd5d9de, roughness: 0.25, metalness: 0.9, envMapIntensity: 1 }), knob: std({ color: 0x1d2024, roughness: 0.45 }), white: std({ color: 0xf2f2ee, roughness: 0.5 }), red: std({ color: 0xc81e1e, roughness: 0.4 }), bezel: std({ color: 0x24282d, roughness: 0.5, metalness: 0.4 }),
  hit: new THREE.MeshBasicMaterial({ visible: false }), off: new THREE.MeshBasicMaterial({ color: 0x18251c }), on: new THREE.MeshBasicMaterial({ color: 0x4dff7c }) };

// Overpanelet, rad for rad ovenfra. [navn, nøkkel, type, handling]
export const ROOF = [
  [["BATTERI", "batt", "guard"], ["APU", "apu", "toggle"], ["GENERATOR", null, "toggle"], ["HYDRAULIKK", null, "push"], ["AIRCON", null, "knob"], ["KABINLYS", null, "knob"]],
  [["DRIVSTOFF", "fuel", "push"], ["MOTOR 1", "eng1", "knob"], ["MOTOR 2", "eng2", "knob"], ["ANTI-IS", null, "push"], ["VINDUSVARME", null, "push"], ["VISKERE", null, "knob"]],
  [["NAV LYS", "nav", "toggle"], ["STROBE", null, "toggle"], ["TAXILYS", null, "toggle"], ["LANDINGSLYS", "land", "toggle"], ["SETEBELTE", "belt", "toggle"], ["KAFFE", null, "push"]],
];
const SECT = ["STRØM OG LUFT", "MOTOR OG VARME", "LYS OG KABIN"];
const FRONT = [["PARK BREMS", "brake", "brake"], ["RADIO", null, "knob"], ["TRANSPONDER", null, "push"], ["VÆR", null, "knob", "wx"], ["KABIN", null, "push", "cabin"], ["PIL", null, "push", "guide"], ["FLAPS", null, "flaps", "flaps"], ["HJUL", null, "gear", "gear"]];

export function makeCockpit() {
  const root = new THREE.Group(), hits = [], sw = {}, moving = [];
  const box = (w, h, d, mat, x, y, z, p = root) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); p.add(m); return m; };
  // --- skall, vindusrammer og stoler ---
  box(3.2, 0.1, 2.9, M.black, 13.6, -0.95, 0); for (const s of [-1, 1]) { box(3.2, 1.55, 0.12, M.shell, 13.4, -0.2, s * 1.42); box(3.2, 0.1, 0.34, M.black, 13.4, 0.58, s * 1.33);
    const a = box(0.09, 1.7, 0.1, M.frame, 15.0, 1.2, s * 1.0); a.rotation.z = 0.5; a.rotation.x = -s * 0.12; box(0.12, 1.5, 0.1, M.frame, 14.1, 1.25, s * 1.4); box(0.12, 1.5, 0.1, M.frame, 12.9, 1.25, s * 1.4);
    box(0.62, 0.18, 0.6, M.seat, 13.1, -0.42, s * 0.82); const b = box(0.16, 0.95, 0.56, M.seat, 12.78, 0.05, s * 0.82); b.rotation.z = 0.12; box(0.14, 0.26, 0.34, M.seat, 12.7, 0.66, s * 0.82); }
   box(0.16, 0.5, 2.9, M.frame, 14.78, 2.08, 0); box(2.6, 0.08, 2.9, M.shell, 13.5, 2.28, 0);
  // --- paneler med påtrykt tekst ---
  const lit = [];
  function panel(w, h, px, draw, parent) {
    const cv = document.createElement("canvas"); cv.width = Math.round(w * px); cv.height = Math.round(h * px); const g = cv.getContext("2d"); g.scale(px, px); g.translate(w / 2, h / 2);
    g.fillStyle = FACE; g.fillRect(-w / 2, -h / 2, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = Math.random() < 0.5 ? "rgba(255,255,255,.03)" : "rgba(0,0,0,.05)"; g.fillRect((Math.random() - 0.5) * w, (Math.random() - 0.5) * h, 0.004, 0.004); }
    const screw = (x, y) => { g.fillStyle = "#8d969f"; g.beginPath(); g.arc(x, y, 0.009, 0, 7); g.fill(); g.strokeStyle = "#333b44"; g.lineWidth = 0.003; g.beginPath(); g.moveTo(x - 0.006, y - 0.004); g.lineTo(x + 0.006, y + 0.004); g.stroke(); };
    const T = { g, txt(t, x, y, s, c = "#f4f7fa") { g.fillStyle = c; g.font = `bold ${s * 1000}px Arial, sans-serif`; g.save(); g.translate(x, -y); g.scale(0.001, 0.001); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(t, 0, 0); g.restore(); },
      frame(x, y, a, b) { g.strokeStyle = "rgba(20,25,31,.75)"; g.lineWidth = 0.006; g.strokeRect(x - a / 2, -y - b / 2, a, b); g.strokeStyle = "rgba(255,255,255,.16)"; g.lineWidth = 0.003; g.strokeRect(x - a / 2 + 0.005, -y - b / 2 + 0.005, a, b); for (const i of [-1, 1]) for (const j of [-1, 1]) screw(x + i * (a / 2 - 0.018), -y + j * (b / 2 - 0.018)); } };
    draw(T); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const mat = std({ map: t, emissiveMap: t, emissive: 0xffffff, emissiveIntensity: 0.16, roughness: 0.8 }); mat.userData.aniso = 8; lit.push(mat);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.userData.dyn = true; parent.add(m); return m;
  }
  const put = (geo, mat, x, y, z, p) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); p.add(m); return m; };
  function addSwitch(p, [label, key, type, act], x, y) {
    const g = new THREE.Group(); g.position.set(x, y + (type === "brake" ? 0.022 : 0), 0.001); p.add(g); const u = { label, key: key || null, act: act || null, on: false };
    const h = new THREE.Mesh(new THREE.PlaneGeometry(0.215, 0.225), M.hit); h.position.set(0, 0.012, 0.07); h.userData = u; g.add(h); hits.push(h); sw[label] = u;
    if (type !== "gear" && type !== "flaps" && act !== "ap") { box(0.052, 0.017, 0.006, M.bezel, 0, 0.066, 0.002, g); u.led = put(new THREE.PlaneGeometry(0.044, 0.01), M.off, 0, 0.066, 0.0065, g); }
    if (type === "toggle" || type === "guard" || type === "brake") {
      put(new THREE.CylinderGeometry(0.024, 0.026, 0.012, 6).rotateX(PI / 2), M.metal, 0, 0, 0.006, g); const b = new THREE.Group(); b.position.z = 0.01; g.add(b);
      if (type === "brake") { put(new THREE.CylinderGeometry(0.011, 0.011, 0.09, 12).rotateX(PI / 2), M.metal, 0, 0, 0.02, b); put(new THREE.BoxGeometry(0.09, 0.03, 0.026), M.red, 0, 0, 0.04, b); u.anim = v => { b.position.z = 0.03 - v * 0.025; }; u.v = 0; }
      else { put(new THREE.CylinderGeometry(0.0115, 0.007, 0.062, 12).rotateX(PI / 2), M.metal, 0, 0, 0.031, b); put(new THREE.SphereGeometry(0.0125, 12, 8), M.metal, 0, 0, 0.062, b); u.anim = v => { b.rotation.x = 0.5 - v; }; }
      if (type === "guard") { const c = new THREE.Group(); c.position.set(0, 0.045, 0.012); g.add(c); for (const s of [-1, 1]) put(new THREE.BoxGeometry(0.006, 0.085, 0.07), M.red, s * 0.033, -0.04, 0.035, c); put(new THREE.BoxGeometry(0.072, 0.085, 0.006), M.red, 0, -0.04, 0.072, c); const a0 = u.anim; u.anim = v => { a0(v); c.rotation.x = -v * 1.75; }; }
    } else if (type === "knob") {
      put(new THREE.CylinderGeometry(0.043, 0.045, 0.008, 28).rotateX(PI / 2), M.bezel, 0, 0, 0.004, g); const b = new THREE.Group(); g.add(b); put(new THREE.CylinderGeometry(0.028, 0.034, 0.034, 20).rotateX(PI / 2), M.knob, 0, 0, 0.024, b); put(new THREE.BoxGeometry(0.018, 0.07, 0.022), M.knob, 0, 0, 0.045, b); put(new THREE.BoxGeometry(0.005, 0.03, 0.003), M.white, 0, 0.019, 0.057, b); u.anim = v => { b.rotation.z = 0.7 - v * 1.4; };
    } else if (type === "push") {
      put(new THREE.BoxGeometry(0.084, 0.084, 0.012), M.bezel, 0, 0, 0.006, g); const b = put(new THREE.BoxGeometry(0.066, 0.066, 0.026), std({ color: 0x3b4149, roughness: 0.35 }), 0, 0, 0.02, g); u.lens = put(new THREE.PlaneGeometry(0.046, 0.016), M.off, 0, 0, 0.0135, b); u.anim = v => { b.position.z = 0.022 - v * 0.009; };
    } else {                                                       // spaker for hjul og flaps
      box(0.03, 0.15, 0.006, M.black, 0, 0, 0.003, g); const b = new THREE.Group(); g.add(b); put(new THREE.CylinderGeometry(0.008, 0.008, 0.07, 10).rotateX(PI / 2), M.metal, 0, 0, 0.035, b);
      if (type === "gear") { put(new THREE.CylinderGeometry(0.036, 0.036, 0.026, 24).rotateZ(PI / 2), M.white, 0, 0, 0.082, b); put(new THREE.CylinderGeometry(0.018, 0.018, 0.029, 16).rotateZ(PI / 2), M.knob, 0, 0, 0.082, b); u.leds = [-1, 0, 1].map(i => put(new THREE.CircleGeometry(0.009, 12), M.off, 0.062, 0.035 * i, 0.004, g)); }
      else put(new THREE.BoxGeometry(0.075, 0.026, 0.03), M.white, 0, 0, 0.08, b); u.anim = v => { b.position.y = 0.058 - v * 0.116; };
    }
    u.v = 0; u.anim(0); moving.push(u); return u;
  }
  // --- instrumentpanelet foran ---
  const main = new THREE.Group(); main.position.set(14.75, 0.13, 0); main.rotation.y = -PI / 2; root.add(main);
  const fx = [-0.88, -0.66, -0.44, 0.27, 0.45, 0.63, 0.81, 1.0], fy = -0.335;
  panel(2.6, 1.0, 780, T => { T.frame(0, 0.19, 1.64, 0.5); T.frame(-0.66, fy, 0.72, 0.27); T.frame(0.635, fy, 0.98, 0.27); T.frame(-1.06, 0.19, 0.4, 0.5); T.frame(1.06, 0.19, 0.4, 0.5); FRONT.forEach(([t], i) => T.txt(t, fx[i], fy - 0.092, t.length > 9 ? 0.024 : 0.028));
    T.txt("OPPE", 1.09, fy + 0.07, 0.018); T.txt("NEDE", 1.09, fy - 0.055, 0.018); ["0", "1", "2"].forEach((t, i) => T.txt(t, 0.765, fy + 0.058 - i * 0.058, 0.024)); for (const s of [-1, 1]) for (let r = 0; r < 3; r++) { T.g.fillStyle = "#1b2026"; for (let k = 0; k < 9; k++) T.g.fillRect(s * 1.06 - 0.14 + k * 0.032, -0.36 + r * 0.05, 0.016, 0.036); } }, main);
  FRONT.forEach((d, i) => addSwitch(main, d, fx[i], fy));
  for (const s of [-1, 1]) { const c = new THREE.Group(); c.position.set(s * 1.06, 0.1, 0); main.add(c); put(new THREE.CylinderGeometry(0.115, 0.12, 0.02, 36).rotateX(PI / 2), M.bezel, 0, 0, 0.01, c); }
  // skjermene deler én tekstur: tre skjermer i toppen og tallvinduet i glareshield nederst
  const cv = document.createElement("canvas"); cv.width = 1200; cv.height = 400; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter;
  const scr = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }), view = (w, h, x0, y0, x1, y1, x, y, z, p) => { const g = new THREE.PlaneGeometry(w, h), U = g.attributes.uv; for (let i = 0; i < 4; i++) U.setXY(i, (U.getX(i) ? x1 : x0) / 1200, 1 - (U.getY(i) ? y0 : y1) / 400); return put(g, scr, x, y, z, p); };
  [-0.54, 0, 0.54].forEach((x, i) => { box(0.53, 0.46, 0.03, M.bezel, x, 0.19, 0.008, main); view(0.49, 0.42, i * 400, 0, i * 400 + 400, 342, x, 0.19, 0.026, main); });
  // --- glareshield med autopilot ---
  const gl = new THREE.Group(); gl.position.set(14.6, 0.635, 0); gl.rotation.y = -PI / 2; root.add(gl); box(0.48, 0.03, 2.7, M.black, 14.89, 0.708, 0); box(0.2, 0.12, 1.5, M.frame, 14.71, 0.635, 0); box(0.2, 0.12, 2.6, M.black, 14.74, 0.64, 0); box(0.1, 0.7, 2.8, M.black, 14.8, -0.7, 0);
  panel(1.46, 0.125, 900, T => { T.frame(0, 0, 1.45, 0.117); T.txt("FART", -0.35, 0.042, 0.02); T.txt("KURS", 0, 0.042, 0.02); T.txt("HØYDE", 0.35, 0.042, 0.02); T.txt("AUTOPILOT", 0.6, 0.042, 0.021); T.txt("NAV", -0.62, 0.042, 0.021); }, gl);
  view(1, 0.066, 0, 346, 1200, 400, 0, -0.012, 0.003, gl); const ap = addSwitch(gl, ["AUTOPILOT", null, "push", "ap"], 0.6, -0.022); const nk = put(new THREE.CylinderGeometry(0.024, 0.027, 0.035, 20).rotateX(PI / 2), M.knob, -0.62, -0.012, 0.018, gl);
  // --- midtkonsoll med to gasspaker ---
  box(0.75, 0.62, 0.4, M.shell, 14.45, -0.56, 0); const quad = new THREE.Group(); quad.position.set(14.46, -0.2, 0); root.add(quad); const lev = [];
  put(new THREE.CylinderGeometry(0.2, 0.2, 0.36, 28, 1, false, -PI / 2, PI).rotateX(PI / 2).rotateZ(PI), M.bezel, 0, -0.06, 0, quad);
  for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(0, -0.06, s * 0.055); quad.add(l); put(new THREE.BoxGeometry(0.022, 0.34, 0.03), M.metal, 0, 0.17, 0, l); put(new THREE.BoxGeometry(0.065, 0.07, 0.095), M.white, 0, 0.35, 0, l); put(new THREE.BoxGeometry(0.02, 0.05, 0.05), M.red, -0.036, 0.345, 0, l); lev.push(l); }
  // --- takpanelet ---
  const roof = new THREE.Group(), RP = new THREE.Vector3(14.16, 1.79, 0), rz = EYE.clone().sub(RP).normalize(), rx = new THREE.Vector3(0, 0, 1), ry = new THREE.Vector3().crossVectors(rz, rx);
  roof.matrixAutoUpdate = false; roof.matrix.makeBasis(rx, ry, rz).setPosition(RP); root.add(roof); box(1.62, 0.88, 0.08, M.bezel, 0, 0, -0.045, roof);
  const RX = c => -0.6 + c * 0.24, RY = r => 0.265 - r * 0.27;
  panel(1.54, 0.82, 960, T => { ROOF.forEach((row, r) => { T.frame(0, RY(r) - 0.005, 1.5, 0.255); T.g.fillStyle = FACE; T.g.fillRect(-0.16, -(RY(r) + 0.137), 0.32, 0.024); T.txt(SECT[r], 0, RY(r) + 0.122, 0.018, "#c4d2df"); row.forEach(([t], c) => T.txt(t, RX(c), RY(r) - 0.085, t.length > 10 ? 0.023 : 0.028)); }); }, roof);
  ROOF.forEach((row, r) => row.forEach((d, c) => addSwitch(roof, d, RX(c), RY(r))));
  // --- vindusviskere ---
  const wip = [-0.42, 0.42].map(z => { const w = new THREE.Group(); w.position.set(15.15, 0.72, z); root.add(w); box(0.012, 0.62, 0.02, M.black, 0, 0.31, 0, w); w.rotation.set(1.52, 0, 0.45); return w; });
  root.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = false; });

  // tegner skjermene. s: alt som trengs om flyet akkurat nå
  const g = cv.getContext("2d"), font = (n, a = "center") => { g.font = `bold ${n}px Arial, sans-serif`; g.textAlign = a; g.textBaseline = "middle"; };
  function tape(x, w, val, step, px, right) {
    g.save(); g.beginPath(); g.rect(x, 22, w, 288); g.clip(); g.fillStyle = "rgba(30,36,44,.88)"; g.fillRect(x, 22, w, 288); g.strokeStyle = g.fillStyle = "#fff"; g.lineWidth = 2; font(17, right ? "left" : "right");
    for (let v = Math.floor(val / step - 5) * step; v < val + step * 6; v += step) { if (v < 0) continue; const y = 171 - (v - val) * px; g.beginPath(); g.moveTo(right ? x : x + w, y); g.lineTo(right ? x + 9 : x + w - 9, y); g.stroke(); g.fillText(v, right ? x + 13 : x + w - 13, y + 1); }
    g.restore(); g.fillStyle = "#000"; g.strokeStyle = "#fff"; g.lineWidth = 2; g.fillRect(x + 1, 153, w - 2, 36); g.strokeRect(x + 1, 153, w - 2, 36); g.fillStyle = "#3dff6a"; font(23); g.fillText(Math.round(val), x + w / 2, 172);
  }
  function draw(s) {
    g.fillStyle = "#05070a"; g.fillRect(0, 0, 1200, 400); if (!s.power) { tex.needsUpdate = true; return; }
    // 1: kunstig horisont med fart og høyde
    g.save(); g.beginPath(); g.rect(84, 22, 226, 288); g.clip(); g.translate(197, 171); g.rotate(-s.roll); const py = s.pitch * 300; g.fillStyle = "#2f86de"; g.fillRect(-320, -500 + py, 640, 500); g.fillStyle = "#7d5226"; g.fillRect(-320, py, 640, 500); g.strokeStyle = g.fillStyle = "#fff"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-320, py); g.lineTo(320, py); g.stroke(); font(13);
    for (const d of [-20, -10, 10, 20]) { const y = py - d / 57.3 * 300; g.beginPath(); g.moveTo(-34, y); g.lineTo(34, y); g.stroke(); g.fillText(Math.abs(d), 48, y); } g.restore();
    g.strokeStyle = "#ffd23c"; g.lineWidth = 6; g.beginPath(); g.moveTo(130, 171); g.lineTo(172, 171); g.lineTo(180, 181); g.moveTo(264, 171); g.lineTo(222, 171); g.lineTo(214, 181); g.stroke(); g.fillStyle = "#ffd23c"; g.fillRect(193, 167, 8, 8);
    tape(8, 72, s.kn, 20, 1.9, false); tape(314, 80, s.alt, 200, 0.17, true); if (s.kn < s.stall && s.air) { g.fillStyle = "#e22"; g.fillRect(110, 34, 174, 30); g.fillStyle = "#fff"; font(20); g.fillText("FOR SAKTE", 197, 50); }
    font(14); g.fillStyle = "#9fb3c8"; g.fillText("KNOP", 44, 324); g.fillText("FOT", 354, 324); g.fillStyle = s.ap ? "#3dff6a" : "#8494a5"; g.fillText(s.ap ? "AUTOPILOT PÅ" : "DU FLYR", 197, 324); g.fillStyle = s.vs < -900 ? "#ff5d5d" : "#cfe"; font(16); g.fillText((s.vs > 0 ? "▲ " : s.vs < 0 ? "▼ " : "") + Math.abs(Math.round(s.vs / 50) * 50), 197, 298);
    // 2: kart som snur seg med flyet
    g.save(); g.beginPath(); g.rect(404, 4, 392, 334); g.clip(); g.fillStyle = "#0b1218"; g.fillRect(400, 0, 400, 342); if (s.map) s.map(g, 600, 226); g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 2; g.beginPath(); g.arc(600, 226, 172, PI, 0); g.stroke(); g.setLineDash([5, 7]); g.beginPath(); g.arc(600, 226, 86, PI, 0); g.stroke(); g.setLineDash([]);
    g.fillStyle = "#fff"; font(15); for (let d = 0; d < 360; d += 30) { const a = (d - s.hdg) / 57.3, c = Math.cos(a); if (c < 0) continue; g.save(); g.translate(600 + Math.sin(a) * 160, 226 - c * 160); g.rotate(a); g.fillText({ 0: "N", 90: "Ø", 180: "S", 270: "V" }[d] || d / 10, 0, 0); g.restore(); }
    g.strokeStyle = "#ff4fd8"; g.lineWidth = 5; g.beginPath(); g.moveTo(600, 212); g.lineTo(600 + Math.sin(s.brg) * 140, 226 - Math.cos(s.brg) * 140); g.stroke(); g.fillStyle = "#ffd23c"; g.strokeStyle = "#000"; g.lineWidth = 2; g.beginPath(); [[0, -20], [4, -8], [19, 3], [19, 7], [4, 3], [3, 12], [9, 17], [-9, 17], [-3, 12], [-4, 3], [-19, 7], [-19, 3], [-4, -8]].forEach(([x, y]) => g.lineTo(600 + x, 226 + y)); g.closePath(); g.fill(); g.stroke(); g.restore();
    g.fillStyle = "rgba(0,0,0,.72)"; g.fillRect(404, 306, 392, 32); g.fillStyle = "#ff8ae4"; font(19); g.fillText(s.dest + "  " + s.km + " km", 600, 323);
    // 3: motorer, drivstoff, hjul og flaps
    g.fillStyle = "#0a0f14"; g.fillRect(804, 4, 392, 334);
    [0, 1].forEach(i => { const cx = 880 + i * 124, cy = 76, v = s.eng[i], c = s.bad[i] ? "#ff4d4d" : "#3dff6a"; g.strokeStyle = "#5d6b79"; g.lineWidth = 7; g.beginPath(); g.arc(cx, cy, 46, PI * 0.8, PI * 2.1); g.stroke(); g.strokeStyle = c; g.beginPath(); g.arc(cx, cy, 46, PI * 0.8, PI * (0.8 + 1.3 * Math.max(0.01, v))); g.stroke(); g.fillStyle = c; font(24); g.fillText(Math.round(v * 100), cx, cy + 2); g.fillStyle = "#b9c6d3"; font(14); g.fillText("MOTOR " + (i + 1), cx, cy + 50); });
    g.fillStyle = "#b9c6d3"; font(14); g.fillText("DRIVSTOFF", 1124, 40); g.strokeStyle = "#b9c6d3"; g.lineWidth = 2; g.strokeRect(1082, 56, 84, 26); g.fillStyle = s.fuel < 15 ? "#ff4d4d" : s.fuel < 35 ? "#ffb238" : "#3dff6a"; g.fillRect(1084, 58, 80 * s.fuel / 100, 22); g.fillStyle = "#fff"; font(20); g.fillText(Math.round(s.fuel) + " %", 1124, 102);
    [["HJUL", s.gear ? "NEDE" : "OPPE", s.gear ? "#3dff6a" : "#ffb238"], ["FLAPS", String(s.flaps), s.flaps ? "#7fb2ff" : "#cfd9e3"], ["BREMS", s.brk ? "PÅ" : "AV", s.brk ? "#ffb238" : "#cfd9e3"]].forEach(([t, v, c], i) => { const x = 868 + i * 132; g.strokeStyle = "#33414e"; g.lineWidth = 2; g.strokeRect(x - 58, 150, 116, 64); g.fillStyle = "#b9c6d3"; font(14); g.fillText(t, x, 167); g.fillStyle = c; font(24); g.fillText(v, x, 194); });
    g.fillStyle = "#10171e"; g.fillRect(812, 226, 376, 104); font(18, "left"); s.lines.slice(0, 4).forEach(([t, c], i) => { g.fillStyle = c; g.fillText(t, 824, 240 + i * 22); });
    // tallvinduet i glareshield
    font(38); g.fillStyle = "#ffb02e"; g.fillText(String(Math.round(s.kn)).padStart(3, "0"), 180, 375); g.fillText(String(Math.round(s.hdg) % 360).padStart(3, "0"), 600, 375); g.fillText(String(Math.round(s.alt / 10) * 10).padStart(5, "0"), 1020, 375);
    tex.needsUpdate = true;
  }
  function tick(dt, s) {
    sw.FLAPS.to = s.flaps / 2; sw.HJUL.to = s.gear ? 1 : 0; sw.AUTOPILOT.on = s.ap; sw.PIL.on = s.guide;
    moving.forEach(u => { const to = u.to !== undefined ? u.to : u.on ? 1 : 0; if (Math.abs(u.v - to) > 0.002) { u.v += (to - u.v) * Math.min(1, dt * 14); u.anim(u.v); } if (u.led) u.led.material = u.on ? M.on : M.off; if (u.lens) u.lens.material = u.on ? M.on : M.off; if (u.leds) u.leds.forEach(l => l.material = s.gear ? M.on : M.off); });
    lev.forEach((l, i) => l.rotation.z += ((0.62 - (s.brk ? -0.12 : s.thr) * 1.15) - l.rotation.z) * Math.min(1, dt * 16)); nk.rotation.z += dt * 0;
    const glowTo = (sw.KABINLYS.on ? 0.55 : 0) + (s.night ? 0.95 : 0.16); lit.forEach(m => m.emissiveIntensity += (glowTo - m.emissiveIntensity) * Math.min(1, dt * 5));
    const wo = sw.VISKERE.on ? Math.sin(s.time * 3.4) * 1.0 : 1.52; wip.forEach(w => w.rotation.x += (wo - w.rotation.x) * Math.min(1, dt * 12));
  }
  return { root, hits, sw, draw, tick, parts: [main, gl, roof, quad] };
}
