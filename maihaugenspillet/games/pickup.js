// OL-museet: Gaveløpet med Lynraketten. Ingen regnestykker.
// Nissen Nils kjører en rød pickup full av julegaver gjennom Maihaugen i skumringen, og målet er nede i OL-bakken.
// Bilen ses fra siden og kjører mot høyre. GASS og BREMS styrer farten, og i lufta vipper de bilen opp og ned.
// Pilene OPP og NED bytter mellom tre filer, så man kan kjøre forbi og unngå isflekker, snøfonner og hindringer.
// Harde landinger får gaver til å falle av lasteplanet. TUT får snømenn, reinsdyr og snøplogen til å flytte seg.
// Poeng: gaver levert x 10, pluss pepperkaker, pluss bonus for plassen (1. plass 20, 2. plass 10, 3. plass 5).
(() => {
  const K = '#1b1b2f';
  const LANE_Y = [-26, 0, 26], LANE_S = [0.9, 1.02, 1.14];
  const FIN = 18600, END = 19900, CY = 540, CARX = 360;
  const G_AIR = 1500, G_SL = 650, ACC = 470, VMAX = 560, BRAKE = 950, AIRROT = 2.5;
  const MAXG = 9, START_G = 6;
  const LETT = () => document.body.classList.contains('lett');
  const wrapA = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
  const hash = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---------- løypa: høyde over bakken langs veien (c = myk bakke, l = rett skråning) ----------
  const KP = [
    [0, 0, 'c'], [800, 0, 'c'], [1200, 50, 'c'], [1600, 0, 'c'], [2100, 110, 'c'], [2600, 10, 'c'], [3100, 0, 'l'],
    [3250, 50, 'l'], [3254, 0, 'c'], [3800, 0, 'c'], [4400, 140, 'c'], [5000, -30, 'c'], [5500, -30, 'c'],
    [5750, 40, 'c'], [6000, -30, 'c'], [6250, 50, 'c'], [6500, -30, 'c'], [7000, -30, 'l'],
    [7180, 45, 'l'], [7184, 5, 'l'], [7700, -125, 'c'], [8300, -125, 'c'], [9200, 80, 'c'], [9500, 80, 'c'],
    [10200, -40, 'c'], [11600, -40, 'c'], [12000, -130, 'c'], [12400, -40, 'l'], [12500, -40, 'l'],
    [12680, 35, 'l'], [12684, -10, 'l'], [13200, -165, 'c'], [13600, -165, 'c'], [14000, -110, 'c'], [14400, -165, 'c'],
    [15000, -165, 'c'], [16300, 160, 'c'], [16450, 160, 'l'], [16950, 0, 'l'], [17040, 22, 'l'], [17044, -50, 'l'],
    [17700, -290, 'c'], [18200, -330, 'c'], [END + 400, -330, 'c']
  ];
  const STEP = 4, NH = Math.ceil((END + 400) / STEP) + 2, HH = new Float32Array(NH);
  for (let k = 0; k < KP.length - 1; k++) {
    const [x1, h1, m] = KP[k], [x2, h2] = KP[k + 1];
    for (let i = Math.ceil(x1 / STEP); i * STEP <= x2 && i < NH; i++) {
      const t = (i * STEP - x1) / (x2 - x1), f = m === 'l' ? t : (1 - Math.cos(Math.PI * t)) / 2;
      HH[i] = h1 + (h2 - h1) * f;
    }
  }
  const hAt = x => { if (x <= 0) return HH[0]; const f = x / STEP, i = Math.floor(f); if (i >= NH - 1) return HH[NH - 1]; return HH[i] + (HH[i + 1] - HH[i]) * (f - i); };
  const gY = x => -hAt(x);
  const slopeAt = x => Math.atan2(gY(x + 5) - gY(x - 5), 10);
  const KICKERS = [3250, 7180, 12680, 17040];

  // ---------- det som ligger langs veien ----------
  const ICE = [[3900, 4300, 1], [3950, 4250, 2], [8900, 9450, 0], [8950, 9400, 1], [11200, 11600, 2], [14100, 14500, 0]];
  const ICE_X = [[2200, 2500, 2], [6600, 6900, 1], [10400, 10700, 1], [15300, 15700, 2]];   // ekstra fra 2 stjerner
  const FONN = [[5250, 5420, 1], [10500, 10650, 0], [13800, 13960, 2], [15600, 15760, 1]];
  const BOOST = [2900, 6750, 11900, 15050];
  const OBST = [[4950, 1, 'rein'], [8600, 2, 'snomann'], [10950, 1, 'rein'], [11750, 0, 'snomann'], [14650, 2, 'rein'], [13450, 1, 'snomann']];
  const GIFTS = [[2350, 0], [5200, 2], [8800, 1], [11050, 0], [14250, 2]];
  const PEP = [];
  // pepperkaker i rekker på veien
  for (const [x0, lane, n] of [[1250, 1, 5], [2650, 2, 5], [4380, 0, 5], [6150, 1, 4], [9300, 2, 5], [10150, 0, 5], [13700, 1, 5], [15500, 0, 5]]) for (let i = 0; i < n; i++) PEP.push({ x: x0 + i * 70, y: gY(x0 + i * 70) - 62, lane });
  // pepperkaker i en bue over hoppene (der bilen flyr med vanlig fart)
  for (const lip of KICKERS) {
    const s = slopeAt(lip - 10), sp = lip === 17040 ? 600 : 470;
    let x = lip, y = gY(lip), vx = sp * Math.cos(s), vy = sp * Math.sin(s), last = x;
    for (let k = 0; k < 400; k++) { vy += G_AIR * 0.01; x += vx * 0.01; y += vy * 0.01; if (x - last > 75) { last = x; PEP.push({ x, y: y - 62, lane: 1, air: 1 }); } if (y > gY(x) - 10) break; }
  }
  // ting langs veikanten (bak veien)
  const PROPS = [];
  for (let x = 260; x < END; x += 520) PROPS.push({ x, k: 'lykt' });
  for (let i = 0; i < END / 230; i++) { const x = 120 + i * 230 + hash(i) * 110; if (PROPS.some(p => p.k === 'lykt' && Math.abs(p.x - x) < 60)) continue; PROPS.push({ x, k: 'gran', s: 0.55 + hash(i + 50) * 0.55, lys: hash(i + 9) > 0.72 }); }
  for (const [a, b] of [[1800, 2600], [5400, 6400], [9800, 10600], [13400, 14200]]) for (let x = a; x < b; x += 118) PROPS.push({ x, k: 'skigard' });
  for (const x of [3550, 8150, 12250]) PROPS.push({ x, k: 'nek' });
  for (const [x, t] of [[700, 'MAIHAUGEN →'], [5100, 'BYGDA'], [10300, 'TORGET'], [14700, 'OL-MUSEET'], [15200, 'LYSGÅRDSBAKKEN']]) PROPS.push({ x, k: 'skilt', t });
  for (const x of [15900, 16800, 17700, 18500, 19300]) PROPS.push({ x, k: 'flomlys' });
  PROPS.push({ x: 16420, k: 'taarn' });
  for (let x = 17750; x < END; x += 46) PROPS.push({ x, k: 'folk', i: Math.round(x) });
  PROPS.sort((a, b) => a.x - b.x);
  const FRONT = [];
  for (let i = 0; i < END / 380; i++) FRONT.push({ x: 200 + i * 380 + hash(i + 300) * 200, s: 0.5 + hash(i + 400) * 0.5, k: hash(i + 500) > 0.5 ? 'busk' : 'gran' });

  const GIFT_COL = [['#e0457b', '#ffcf2e'], ['#3fa9f5', '#ffffff'], ['#3e9a41', '#e0453a'], ['#ffcf2e', '#e0453a'], ['#8e4fd6', '#ffcf2e'], ['#ff8a1e', '#ffffff'], ['#f4f1ea', '#e0453a'], ['#2f6fd6', '#ffcf2e'], ['#e0453a', '#3e9a41']];
  const BOTS = [
    { name: 'PEPPERKAKE-PER', kind: 'spark', lane: 0, x: 250, base: 330, col: '#b8733a' },
    { name: 'GRØTNISSEN GUNNAR', kind: 'plog', lane: 2, x: 150, base: 305, col: '#ffcf2e' },
    { name: 'BESTEMOR RAKETT', kind: 'rein', lane: 1, x: 40, base: 400, col: '#8e4fd6' }
  ];

  // ---------- grafikk som tegnes én gang ----------
  const P2 = () => new Path2D();
  const BODY = (() => {
    const p = P2();
    p.moveTo(-108, -34); p.lineTo(-108, -72); p.lineTo(-6, -72); p.lineTo(-4, -104); p.quadraticCurveTo(-2, -114, 10, -114);
    p.lineTo(40, -114); p.quadraticCurveTo(48, -114, 52, -108); p.lineTo(74, -70); p.lineTo(104, -66); p.quadraticCurveTo(114, -64, 114, -54);
    p.lineTo(114, -36); p.quadraticCurveTo(114, -30, 108, -30); p.lineTo(94, -30); p.arc(64, -28, 30, 0, Math.PI, true);
    p.lineTo(-32, -30); p.arc(-62, -28, 30, 0, Math.PI, true); p.lineTo(-104, -30); p.quadraticCurveTo(-108, -30, -108, -34); p.closePath();
    return p;
  })();
  const WIN = (() => { const p = P2(); p.moveTo(8, -106); p.lineTo(40, -106); p.quadraticCurveTo(44, -106, 46, -102); p.lineTo(64, -74); p.lineTo(8, -74); p.closePath(); return p; })();
  const BOLT = (() => { const p = P2(); p.moveTo(-58, -70); p.lineTo(-78, -50); p.lineTo(-64, -50); p.lineTo(-74, -34); p.lineTo(-46, -56); p.lineTo(-60, -56); p.lineTo(-48, -70); p.closePath(); return p; })();

  function giftTex(D, k) {
    const [c1, c2] = GIFT_COL[k % GIFT_COL.length];
    return D.tex('pkgave' + k, 40, 44, (c) => {
      c.lineJoin = 'round';
      c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(6, 40, 30, 3);
      c.fillStyle = c1; c.beginPath(); c.roundRect(4, 14, 32, 27, 3); c.fill();
      c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(26, 14, 10, 27);
      c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(6, 16, 18, 4);
      c.fillStyle = c2; c.fillRect(16, 14, 7, 27); c.fillRect(4, 24, 32, 6);
      c.lineWidth = 2.5; c.strokeStyle = K; c.beginPath(); c.roundRect(4, 14, 32, 27, 3); c.stroke();
      // sløyfe
      c.fillStyle = c2; c.lineWidth = 2;
      for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(19.5, 14); c.bezierCurveTo(19.5 + sx * 4, 2, 19.5 + sx * 16, 2, 19.5 + sx * 12, 12); c.closePath(); c.fill(); c.stroke(); }
      c.beginPath(); c.arc(19.5, 13, 3.5, 0, 7); c.fill(); c.stroke();
    });
  }
  function glowTex(D, col, key) {
    return D.tex('pkglow' + key, 128, 128, (c) => { const gr = c.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, col.replace('A', '.9')); gr.addColorStop(.25, col.replace('A', '.45')); gr.addColorStop(1, col.replace('A', '0')); c.fillStyle = gr; c.fillRect(0, 0, 128, 128); });
  }
  // gran med snø, med eller uten julelys
  function granTex(D, lys) {
    return D.tex('pkgran' + (lys ? 'l' : ''), 140, 210, (c, W, H, R) => {
      c.fillStyle = '#4a3020'; c.fillRect(64, 176, 12, 30);
      for (let i = 0; i < 5; i++) {
        const y = 28 + i * 32, w = 18 + i * 13;
        c.fillStyle = i % 2 ? '#1f4a3c' : '#245744';
        c.beginPath(); c.moveTo(70, y - 26); c.lineTo(70 - w, y + 22); c.quadraticCurveTo(70, y + 30, 70 + w, y + 22); c.closePath(); c.fill();
        c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.moveTo(70, y - 26); c.lineTo(70 + w, y + 22); c.quadraticCurveTo(80, y + 26, 70, y + 26); c.closePath(); c.fill();
        // snø på greinene, lys fra skumringen på venstre side
        c.fillStyle = '#f2f4fb'; c.beginPath(); c.moveTo(70, y - 24); c.lineTo(70 - w * 0.86, y + 16); c.quadraticCurveTo(70 - w * .5, y + 12, 70 - w * .3, y + 18); c.quadraticCurveTo(70, y + 8, 70 + w * .35, y + 16); c.quadraticCurveTo(70 + w * .6, y + 12, 70 + w * .8, y + 16); c.closePath(); c.fill();
        c.fillStyle = 'rgba(255,190,210,.45)'; c.beginPath(); c.moveTo(70, y - 24); c.lineTo(70 - w * .86, y + 16); c.lineTo(70 - w * .5, y + 12); c.closePath(); c.fill();
      }
      c.fillStyle = '#e8ecf6'; c.beginPath(); c.ellipse(70, 204, 52, 7, 0, 0, 7); c.fill();
      if (lys) {
        const cols = ['#ffcf2e', '#ff5a5a', '#6fd0ff', '#7ee081', '#ff9df0'];
        for (let i = 0; i < 34; i++) { const t = R(), yy = 20 + t * 160, half = 10 + t * 64, xx = 70 + (R() * 2 - 1) * half * .85, col = cols[i % 5];
          const gr = c.createRadialGradient(xx, yy, 0, xx, yy, 9); gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(xx - 9, yy - 9, 18, 18);
          c.fillStyle = '#fff'; c.beginPath(); c.arc(xx, yy, 1.6, 0, 7); c.fill(); }
        c.fillStyle = '#ffcf2e'; c.strokeStyle = '#c48a10'; c.lineWidth = 2; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 5 : 12; c.lineTo(70 + Math.cos(a) * r, 6 + Math.sin(a) * r); } c.closePath(); c.fill(); c.stroke();
      }
    });
  }
  function lyktTex(D) {
    return D.tex('pklykt', 60, 170, (c) => {
      c.fillStyle = '#23232f'; c.fillRect(27, 40, 6, 126); c.fillRect(20, 160, 20, 8); c.fillRect(24, 150, 12, 12);
      c.strokeStyle = '#23232f'; c.lineWidth = 3; c.beginPath(); c.moveTo(30, 44); c.quadraticCurveTo(40, 30, 30, 22); c.stroke();
      c.fillStyle = '#23232f'; c.beginPath(); c.moveTo(14, 16); c.lineTo(46, 16); c.lineTo(30, 2); c.closePath(); c.fill();
      const gr = c.createLinearGradient(0, 16, 0, 42); gr.addColorStop(0, '#fff6cf'); gr.addColorStop(1, '#ffc35a'); c.fillStyle = gr; c.fillRect(17, 16, 26, 24);
      c.strokeStyle = '#23232f'; c.lineWidth = 2.5; c.strokeRect(17, 16, 26, 24); c.beginPath(); c.moveTo(30, 16); c.lineTo(30, 40); c.stroke();
      c.fillStyle = '#23232f'; c.fillRect(15, 40, 30, 4);
      c.fillStyle = '#fff'; c.beginPath(); c.ellipse(30, 15, 18, 4, 0, Math.PI, 0); c.fill();
    });
  }
  function skigardTex(D) {
    // skigard: tradisjonelt norsk gjerde med skrå stokker
    return D.tex('pkskigard', 120, 70, (c) => {
      c.lineCap = 'round';
      for (let i = 0; i < 5; i++) { const x = 6 + i * 26; c.strokeStyle = '#5c4030'; c.lineWidth = 6; c.beginPath(); c.moveTo(x, 64); c.lineTo(x + 34, 14); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x + 2, 60); c.lineTo(x + 34, 14); c.stroke(); }
      for (const x of [10, 70]) { c.strokeStyle = '#3e2a1e'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, 66); c.lineTo(x, 8); c.moveTo(x + 8, 66); c.lineTo(x + 8, 8); c.stroke(); c.fillStyle = '#f2f4fb'; c.beginPath(); c.ellipse(x + 4, 7, 8, 4, 0, 0, 7); c.fill(); }
    });
  }
  function nekTex(D) {
    return D.tex('pknek', 70, 150, (c) => {
      c.fillStyle = '#5c4030'; c.fillRect(32, 40, 6, 110);
      c.fillStyle = '#d9b25a'; c.beginPath(); c.moveTo(35, 46); c.quadraticCurveTo(6, 30, 10, 6); c.quadraticCurveTo(35, 16, 60, 6); c.quadraticCurveTo(64, 30, 35, 46); c.fill();
      c.strokeStyle = '#a88534'; c.lineWidth = 1.5; for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(35, 44); c.lineTo(12 + i * 4, 8 + Math.abs(i - 6) * 1.2); c.stroke(); }
      c.fillStyle = '#e0453a'; c.fillRect(28, 38, 14, 6);
      // en liten fugl
      c.fillStyle = '#6b4f3a'; c.beginPath(); c.ellipse(52, 4, 7, 5, 0, 0, 7); c.fill(); c.fillStyle = '#e0453a'; c.beginPath(); c.arc(56, 5, 3, 0, 7); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(56, 2, 1, 0, 7); c.fill();
    });
  }
  function snomannTex(D) {
    return D.tex('pksnomann', 90, 130, (c) => {
      c.fillStyle = 'rgba(40,50,90,.25)'; c.beginPath(); c.ellipse(45, 126, 36, 6, 0, 0, 7); c.fill();
      for (const [y, r] of [[100, 28], [62, 21], [32, 15]]) {
        const gr = c.createRadialGradient(38, y - r * .4, 2, 45, y, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#c9d2ea');
        c.fillStyle = gr; c.beginPath(); c.arc(45, y, r, 0, 7); c.fill(); c.strokeStyle = K; c.lineWidth = 2.5; c.stroke();
      }
      c.fillStyle = K; for (const [x, y] of [[40, 28], [51, 28], [45, 56], [45, 66], [45, 92]]) { c.beginPath(); c.arc(x, y, 2.6, 0, 7); c.fill(); }
      c.fillStyle = '#ff8a1e'; c.beginPath(); c.moveTo(46, 33); c.lineTo(66, 36); c.lineTo(46, 38); c.closePath(); c.fill();
      c.fillStyle = '#e0453a'; c.fillRect(28, 44, 34, 7); c.fillRect(52, 46, 8, 20);
      c.fillStyle = '#1b1b2f'; c.fillRect(32, 14, 26, 4); c.fillRect(36, 0, 18, 15);
      c.strokeStyle = '#5c4030'; c.lineWidth = 3; c.beginPath(); c.moveTo(26, 60); c.lineTo(6, 46); c.moveTo(12, 50); c.lineTo(6, 54); c.moveTo(64, 60); c.lineTo(84, 48); c.stroke();
    });
  }

  // ---------- bakgrunnen i lag (fjell, åser med skog, husene på Maihaugen) ----------
  const per = (W, R, terms) => { const ph = terms.map(() => R() * 6.283); return x => terms.reduce((s, [k, a], i) => s + a * Math.sin(2 * Math.PI * k * x / W + ph[i]), 0); };
  function skyTex(D) {
    return D.tex('pksky', 8, 800, (c, W, H) => {
      const gr = c.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, '#121a44'); gr.addColorStop(.3, '#283678'); gr.addColorStop(.5, '#59509a'); gr.addColorStop(.63, '#b0709f'); gr.addColorStop(.72, '#ef9d86'); gr.addColorStop(.8, '#ffd2a4'); gr.addColorStop(1, '#ffe7c4');
      c.fillStyle = gr; c.fillRect(0, 0, W, H);
    });
  }
  function starTex(D) {
    return D.tex('pkstars', 1200, 420, (c, W, H, R) => {
      for (let i = 0; i < 260; i++) { const x = R() * W, y = R() * H, a = (1 - y / H) * (.4 + R() * .6), r = R() < .08 ? 1.8 : .5 + R() * .9; c.fillStyle = `rgba(255,255,255,${a})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); if (r > 1.5) { c.strokeStyle = `rgba(255,255,255,${a * .5})`; c.lineWidth = 1; c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + 6, y); c.moveTo(x, y - 6); c.lineTo(x, y + 6); c.stroke(); } }
    });
  }
  function mtnTex(D) {
    return D.tex('pkmtn', 2000, 270, (c, W, H, R) => {
      const f1 = per(W, R, [[2, 34], [3, 26], [5, 18], [9, 10], [17, 5]]), f2 = per(W, R, [[3, 22], [4, 18], [7, 12], [13, 6]]);
      // fjerne fjell med snø, lys fra solnedgangen
      c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 8) c.lineTo(x, 110 - f1(x)); c.lineTo(W, H); c.closePath();
      let gr = c.createLinearGradient(0, 30, 0, 220); gr.addColorStop(0, '#f6d3e0'); gr.addColorStop(.25, '#b5a3cf'); gr.addColorStop(.6, '#6c6aa6'); gr.addColorStop(1, '#4b4f88'); c.fillStyle = gr; c.fill();
      c.strokeStyle = 'rgba(255,235,240,.8)'; c.lineWidth = 2; c.beginPath(); for (let x = 0; x <= W; x += 8) { const y = 110 - f1(x); x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
      // skygger i fjellsidene
      c.fillStyle = 'rgba(40,40,100,.22)'; for (let x = 0; x < W; x += 8) { const d = f1(x + 8) - f1(x); if (d < 0) c.fillRect(x, 110 - f1(x), 8, 140); }
      c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 8) c.lineTo(x, 175 - f2(x)); c.lineTo(W, H); c.closePath();
      gr = c.createLinearGradient(0, 130, 0, 240); gr.addColorStop(0, '#5d5f9c'); gr.addColorStop(1, '#3b4278'); c.fillStyle = gr; c.fill();
      // Mjøsa med speiling av himmelen
      gr = c.createLinearGradient(0, 220, 0, H); gr.addColorStop(0, '#f2b39a'); gr.addColorStop(.5, '#a57aa8'); gr.addColorStop(1, '#5a5d9a'); c.fillStyle = gr; c.fillRect(0, 222, W, H - 222);
      c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 120; i++) c.fillRect(R() * W, 226 + R() * 40, 10 + R() * 40, 1.5);
      c.fillStyle = '#e9e6f4'; c.fillRect(0, 218, W, 5);
    });
  }
  function hillTex(D) {
    return D.tex('pkhill', 2000, 240, (c, W, H, R) => {
      const f = per(W, R, [[3, 20], [5, 14], [8, 9], [14, 5]]);
      const top = x => 90 - f(x);
      c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 6) c.lineTo(x, top(x)); c.lineTo(W, H); c.closePath();
      const gr = c.createLinearGradient(0, 40, 0, H); gr.addColorStop(0, '#c7c3e6'); gr.addColorStop(.35, '#8d8fc4'); gr.addColorStop(1, '#6a70aa'); c.fillStyle = gr; c.fill();
      // skog på åsen
      for (let x = 0; x < W; x += 9 + R() * 8) {
        const y = top(x) + 8 + R() * 40, h = 22 + R() * 30;
        c.fillStyle = R() < .5 ? '#2c3566' : '#343e74'; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x - h * .32, y); c.lineTo(x + h * .32, y); c.closePath(); c.fill();
        c.fillStyle = 'rgba(230,225,250,.55)'; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x - h * .16, y - h * .5); c.lineTo(x, y - h * .58); c.closePath(); c.fill();
      }
      // små hytter med lys i vinduene
      for (let i = 0; i < 9; i++) {
        const x = 80 + i * 210 + R() * 80, y = top(x) + 70 + R() * 50;
        const g2 = c.createRadialGradient(x, y, 0, x, y, 26); g2.addColorStop(0, 'rgba(255,200,110,.55)'); g2.addColorStop(1, 'rgba(255,200,110,0)'); c.fillStyle = g2; c.fillRect(x - 26, y - 26, 52, 52);
        c.fillStyle = '#3a2f4a'; c.fillRect(x - 12, y - 8, 24, 14); c.fillStyle = '#eef0fa'; c.beginPath(); c.moveTo(x - 16, y - 7); c.lineTo(x, y - 18); c.lineTo(x + 16, y - 7); c.closePath(); c.fill();
        c.fillStyle = '#ffd27a'; c.fillRect(x - 6, y - 3, 5, 5); c.fillRect(x + 2, y - 3, 5, 5);
      }
      c.fillStyle = '#dde0f2'; c.fillRect(0, H - 34, W, 34);
    });
  }
  function houseTex(D) {
    return D.tex('pkhus', 2400, 330, (c, W, H, R) => {
      const BASE = 272;
      const glow = (x, y, r, a) => { const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(255,196,100,${a})`); gr.addColorStop(1, 'rgba(255,196,100,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); };
      const window = (x, y, w, h) => { glow(x + w / 2, y + h / 2, w * 1.8, .45); c.fillStyle = '#ffd98a'; c.fillRect(x, y, w, h); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x + 1, y + 1, w / 2 - 2, h / 2 - 2); c.strokeStyle = '#3a2418'; c.lineWidth = 2; c.strokeRect(x, y, w, h); c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); c.stroke(); };
      // tømmerhus med torvtak dekket av snø
      const hus = (x, w, h, col, stabbur) => {
        const top = BASE - h, lift = stabbur ? 16 : 0;
        if (stabbur) { c.fillStyle = '#3a2418'; for (const px of [x + 8, x + w / 2 - 4, x + w - 16]) c.fillRect(px, BASE - lift, 8, lift); }
        const gr = c.createLinearGradient(0, top, 0, BASE); gr.addColorStop(0, D.shadeCol(col, .1)); gr.addColorStop(1, D.shadeCol(col, -.25)); c.fillStyle = gr;
        c.fillRect(x, top - lift, w, h); c.strokeStyle = 'rgba(30,15,8,.45)'; c.lineWidth = 1.5;
        for (let y = top - lift + 7; y < BASE - lift; y += 8) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke(); }
        // lafte-ender på hjørnene
        c.fillStyle = D.shadeCol(col, -.1); for (let y = top - lift + 2; y < BASE - lift - 4; y += 8) { c.beginPath(); c.arc(x - 1, y + 3, 3.5, 0, 7); c.arc(x + w + 1, y + 3, 3.5, 0, 7); c.fill(); }
        // tak
        const rh = w * .32, o = 12;
        c.fillStyle = '#3a2a24'; c.beginPath(); c.moveTo(x - o, top - lift + 2); c.lineTo(x + w / 2, top - lift - rh); c.lineTo(x + w + o, top - lift + 2); c.closePath(); c.fill();
        c.fillStyle = '#f4f5fb'; c.beginPath(); c.moveTo(x - o - 2, top - lift + 4); c.quadraticCurveTo(x - o + 6, top - lift - 4, x + w / 2, top - lift - rh - 6); c.quadraticCurveTo(x + w + o - 6, top - lift - 4, x + w + o + 2, top - lift + 4);
        for (let k = 8; k >= 0; k--) { const xx = x - o + (w + 2 * o) * k / 8; c.lineTo(xx, top - lift + 4 + (k % 2 ? 5 : 1)); } c.closePath(); c.fill();
        c.fillStyle = 'rgba(255,180,200,.45)'; c.beginPath(); c.moveTo(x - o - 2, top - lift + 4); c.lineTo(x + w / 2, top - lift - rh - 6); c.lineTo(x + w / 2 - 6, top - lift - rh + 2); c.lineTo(x - o + 8, top - lift + 2); c.closePath(); c.fill();
        // pipe
        if (!stabbur) { c.fillStyle = '#6b5a52'; c.fillRect(x + w * .68, top - lift - rh * .7, 12, rh * .5); c.fillStyle = '#f4f5fb'; c.fillRect(x + w * .68 - 2, top - lift - rh * .7 - 4, 16, 5); }
        // vinduer og dør
        const nw = Math.max(1, Math.floor(w / 46));
        for (let i = 0; i < nw; i++) window(x + (i + .5) * w / nw - 9, top - lift + h * .35, 18, 16);
        if (!stabbur) { c.fillStyle = '#5a2f1e'; c.fillRect(x + w * .12, BASE - 30, 16, 30); c.fillStyle = '#c8a04a'; c.fillRect(x + w * .12 + 11, BASE - 16, 3, 3); }
        // istapper
        c.fillStyle = 'rgba(220,240,255,.85)'; for (let xx = x - 4; xx < x + w; xx += 9) { const l = 4 + R() * 8; c.beginPath(); c.moveTo(xx, top - lift + 5); c.lineTo(xx + 3, top - lift + 5 + l); c.lineTo(xx + 6, top - lift + 5); c.closePath(); c.fill(); }
      };
      // stavkirka
      const kirke = (x) => {
        c.fillStyle = '#2b1d1a';
        const tier = (cx, by, w, h) => { c.beginPath(); c.moveTo(cx - w / 2 - 8, by); c.lineTo(cx, by - h); c.lineTo(cx + w / 2 + 8, by); c.closePath(); c.fill(); c.fillStyle = '#f4f5fb'; c.beginPath(); c.moveTo(cx - w / 2 - 8, by); c.lineTo(cx - w * .18, by - h * .62); c.lineTo(cx, by - h); c.lineTo(cx - w * .05, by - h * .45); c.closePath(); c.fill(); c.fillStyle = '#2b1d1a'; };
        c.fillRect(x - 60, BASE - 60, 120, 60); tier(x, BASE - 58, 130, 40);
        c.fillRect(x - 40, BASE - 110, 80, 54); tier(x, BASE - 108, 90, 34);
        c.fillRect(x - 22, BASE - 150, 44, 44); tier(x, BASE - 148, 48, 50);
        // dragehoder
        c.strokeStyle = '#2b1d1a'; c.lineWidth = 4; for (const sx of [-1, 1]) { c.beginPath(); c.moveTo(x + sx * 40, BASE - 138); c.quadraticCurveTo(x + sx * 56, BASE - 150, x + sx * 50, BASE - 160); c.stroke(); }
        c.fillRect(x - 2, BASE - 216, 4, 20); c.fillRect(x - 8, BASE - 210, 16, 4);
        window(x - 30, BASE - 44, 12, 18); window(x + 18, BASE - 44, 12, 18); window(x - 6, BASE - 96, 12, 16);
      };
      // juletreet på Torget
      const tre = (x) => {
        for (let i = 0; i < 6; i++) { const y = BASE - 190 + i * 30, w = 16 + i * 14; c.fillStyle = i % 2 ? '#1f4a3c' : '#245744'; c.beginPath(); c.moveTo(x, y - 20); c.lineTo(x - w, y + 24); c.lineTo(x + w, y + 24); c.closePath(); c.fill(); c.fillStyle = '#eef0fa'; c.beginPath(); c.moveTo(x, y - 18); c.lineTo(x - w * .8, y + 18); c.lineTo(x - w * .2, y + 12); c.closePath(); c.fill(); }
        c.fillStyle = '#4a3020'; c.fillRect(x - 7, BASE - 12, 14, 12);
        const cols = ['255,207,46', '255,90,90', '111,208,255', '126,224,129'];
        for (let i = 0; i < 46; i++) { const t = R(), y = BASE - 200 + t * 186, half = 6 + t * 84, xx = x + (R() * 2 - 1) * half * .8; const gr = c.createRadialGradient(xx, y, 0, xx, y, 9); gr.addColorStop(0, `rgba(${cols[i % 4]},1)`); gr.addColorStop(1, `rgba(${cols[i % 4]},0)`); c.fillStyle = gr; c.fillRect(xx - 9, y - 9, 18, 18); }
        glow(x, BASE - 212, 40, .6); c.fillStyle = '#ffe27a'; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 6 : 14; c.lineTo(x + Math.cos(a) * r, BASE - 212 + Math.sin(a) * r); } c.closePath(); c.fill();
      };
      const cols = ['#7a4a2e', '#6a3f28', '#8a5634', '#704530', '#9a3a2a'];
      let x = 70;
      const plan = [[150, 92, 0], [90, 70, 1], [180, 100, 0], ['kirke'], [120, 80, 0], [100, 76, 1], ['tre'], [170, 96, 0], [110, 72, 0], [140, 86, 1], [160, 90, 0]];
      for (const p of plan) {
        if (p[0] === 'kirke') { kirke(x + 70); x += 190; continue; }
        if (p[0] === 'tre') { tre(x + 70); x += 170; continue; }
        if (x + p[0] > W - 70) break;
        hus(x, p[0], p[1], cols[Math.floor(R() * cols.length)], p[2]); x += p[0] + 40 + R() * 40;
      }
      // snøen foran husene, med spor og skygger
      const gr = c.createLinearGradient(0, BASE - 4, 0, H); gr.addColorStop(0, '#f1eff9'); gr.addColorStop(1, '#c9cce8'); c.fillStyle = gr;
      c.beginPath(); c.moveTo(0, BASE + 2); for (let xx = 0; xx <= W; xx += 20) c.lineTo(xx, BASE - 2 + Math.sin(xx * .02) * 3); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); c.fill();
      for (let i = 0; i < 90; i++) { c.fillStyle = 'rgba(150,140,200,.18)'; c.beginPath(); c.ellipse(R() * W, BASE + 12 + R() * 50, 20 + R() * 40, 3, 0, 0, 7); c.fill(); }
    });
  }
  function sparkleTex(D) {
    return D.tex('pksparkle', 256, 256, (c, W, H, R) => {
      for (let i = 0; i < 140; i++) { c.fillStyle = `rgba(255,255,255,${.4 + R() * .6})`; c.fillRect(R() * W, R() * H, 1.6, 1.6); }
      for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(120,130,200,${.06 + R() * .08})`; c.beginPath(); c.ellipse(R() * W, R() * H, 10 + R() * 30, 3 + R() * 5, 0, 0, 7); c.fill(); }
    });
  }
  function auroraTex(D) {
    return D.tex('pkaurora', 16, 200, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(120,255,190,0)'); gr.addColorStop(.55, 'rgba(120,255,190,.55)'); gr.addColorStop(.8, 'rgba(160,140,255,.25)'); gr.addColorStop(1, 'rgba(160,140,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, W, H); });
  }

  MG.games.pickup = {
    title: 'Gaveløpet', snow: false, noAutoFx: true,
    init(api) {
      this.api = api; this.t = 0; this.state = 'intro'; this.btns = [];
      this.lvl = api.level ? api.level() : 0;
      this.ptr = {}; this.keys = {}; this.flash = null; this.parts = []; this.fw = [];
      this.flakes = []; for (let i = 0; i < (LETT() ? 30 : 90); i++) this.flakes.push({ x: Math.random() * 1200, y: Math.random() * 800, r: .8 + Math.random() * 2.6, d: .4 + Math.random() * .9, p: Math.random() * 6 });
      this.reset();
    },
    reset() {
      this.car = { x: 200, y: gY(200), vx: 0, vy: 0, sp: 0, a: 0, w: 0, ground: true, airT: 0, lane: 1, laneF: 1, wh: 0, rot: 0, bodyDy: 0, bodyV: 0, boost: 0, crash: 0, crashA: 0, wob: 0, wobV: 0, block: 0 };
      this.gifts = []; for (let i = 0; i < START_G; i++) this.gifts.push(i);
      this.lost = []; this.peps = PEP.map(p => Object.assign({ got: 0 }, p)); this.pepN = 0;
      this.roadGifts = GIFTS.map(([x, lane]) => ({ x, lane, got: 0 }));
      this.ice = ICE.concat(this.lvl >= 2 ? ICE_X : []);
      this.obst = OBST.map(([x, lane, kind]) => ({ x, lane, kind, flee: 0, hit: 0 }));
      this.bots = BOTS.map(b => Object.assign({}, b, { v: 0, y: gY(b.x), vy: 0, blockT: 0, laneF: b.lane, fin: 0, ph: Math.random() * 6 }));
      this.boostUsed = {}; this.cam = { x: this.car.x - CARX, y: this.car.y };
      this.raceT = 0; this.finT = 0; this.place = 0; this.done = false; this.tutT = 0; this.hints = {};
      this.lostN = 0; this.crashN = 0;
    },
    // ---------- styring ----------
    zone(x, y) {
      if (Math.hypot(x - 760, y - 720) < 72) return 'tut';
      if (x >= 1000 && y >= 470) return 'gass';
      if (x >= 845 && x < 1000 && y >= 560) return 'brems';
      if (x <= 210 && y >= 470 && y < 668) return 'opp';
      if (x <= 210 && y >= 668) return 'ned';
      return null;
    },
    down(x, y, id) {
      for (const b of this.btns) if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { b.fn(); return; }
      if (this.state !== 'count' && this.state !== 'race') return;
      const z = this.zone(x, y); this.ptr[id] = z; this.press(z);
    },
    move(x, y, id) {
      if (!(id in this.ptr)) return;
      const z = this.zone(x, y), old = this.ptr[id];
      if ((old === 'gass' || old === 'brems') && (z === 'gass' || z === 'brems') && z !== old) { this.ptr[id] = z; }
    },
    up(x, y, id) { delete this.ptr[id]; },
    key(k, d) {
      this.keys[k] = d;
      if (!d) return;
      if (this.state === 'intro' && (k === 'Enter' || k === ' ')) { this.go(); return; }
      if (k === 'ArrowUp' || k === 'w') this.press('opp');
      else if (k === 'ArrowDown' || k === 's') this.press('ned');
      else if (k === ' ' || k === 'h') this.press('tut');
      else if (k === 'ArrowRight' || k === 'd') this.press('gass');
    },
    held(z) {
      for (const id in this.ptr) if (this.ptr[id] === z) return true;
      if (z === 'gass') return !!(this.keys.ArrowRight || this.keys.d);
      if (z === 'brems') return !!(this.keys.ArrowLeft || this.keys.a);
      return false;
    },
    press(z) {
      const c = this.car;
      if (z === 'gass' && this.state === 'count') { this.gasAt = this.t; return; }
      if (z === 'gass' && this.state === 'race' && this.raceT < 0.45 && this.gasAt == null) { this.gasAt = this.t; this.perfect(); return; }
      if (this.state !== 'race' || c.crash > 0 || this.done) return;
      if (z === 'opp' || z === 'ned') {
        const to = c.lane + (z === 'opp' ? -1 : 1);
        if (to < 0 || to > 2) { this.api.sfx('tick'); return; }
        c.lane = to; this.api.sfx('pop');
      } else if (z === 'tut') this.tut();
    },
    go() { this.state = 'count'; this.countT = 0; this.gasAt = null; this.api.sfx('tick'); },
    perfect() {
      // gass rett før eller rett etter grønt lys gir turbostart
      const dtg = this.gasAt - this.greenAt;
      if (dtg > -0.15 && dtg < 0.45 && !this.perfectDone) { this.perfectDone = true; this.car.boost = 1.1; this.say('PERFEKT START! ⚡', '#ffcf2e'); this.api.sfx('coin'); }
    },
    tut() {
      if (this.tutT > 0) return;
      this.tutT = 0.9; this.api.sfx('tut'); const c = this.car;
      this.ring = { x: c.x + 100, y: c.y - 70, t: 0 };
      // det som står i veien i samme fil litt foran, flytter seg
      let any = false;
      for (const o of this.obst) if (!o.flee && o.lane === c.lane && o.x > c.x && o.x - c.x < 750) { o.flee = 0.001; any = true; }
      for (const b of this.bots) if (b.kind === 'plog' && b.lane === c.lane && b.x > c.x && b.x - c.x < 600) {
        const free = [0, 1, 2].filter(l => l !== c.lane && !this.bots.some(o => o !== b && o.lane === l && Math.abs(o.x - b.x) < 220));
        if (free.length) { b.lane = free.sort((p, q) => Math.abs(p - b.lane) - Math.abs(q - b.lane))[0]; any = true; this.say('SNØPLOGEN FLYTTER SEG!', '#2f6fd6'); }
      }
      if (any) this.api.sfx('good');
    },
    say(txt, col) { this.flash = { txt, t: 1.6, col: col || '#2f6fd6' }; },
    hint(k, txt) { if (this.hints[k]) return; this.hints[k] = 1; this.say(txt, '#e0457b'); },

    // ---------- verden ----------
    onIce(x, lane) { return this.ice.some(([a, b, l]) => l === lane && x > a && x < b); },
    inFonn(x, lane) { return FONN.some(([a, b, l]) => l === lane && x > a && x < b); },
    loseGift(n, why) {
      const c = this.car;
      for (let k = 0; k < n && this.gifts.length; k++) {
        const col = this.gifts.pop(), i = this.gifts.length, row = Math.floor(i / 3), cx = [-80, -52, -24][i % 3];
        const ca = Math.cos(c.a), sa = Math.sin(c.a), lx = cx, ly = -80 - row * 24;
        this.lost.push({ x: c.x + lx * ca - ly * sa, y: c.y + lx * sa + ly * ca, vx: c.vx * 0.5 - 60 - Math.random() * 80, vy: -320 - Math.random() * 200, rot: 0, vr: (Math.random() - .5) * 12, col, lane: c.lane, rest: 0 });
        this.lostN++;
      }
      if (n) { this.api.sfx('bad'); this.say(why || 'AU! EN GAVE FALT AV!', '#e0457b'); c.wobV += 14; }
    },
    crash(why) {
      const c = this.car; if (c.crash > 0) return;
      c.crash = 1.4; c.crashA = c.a; this.crashN++; this.api.sfx('crash');
      this.burst(c.x, c.y - 50, 26, ['#ffffff', '#dfe6f7', '#ffcf2e']);
      this.loseGift(2, why);
    },
    burst(x, y, n, cols, sp) {
      if (LETT()) n = Math.ceil(n / 3);
      for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = (sp || 260) * (.3 + Math.random()); this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, life: .6 + Math.random() * .6, age: 0, r: 2 + Math.random() * 5, col: cols[i % cols.length] }); }
      if (this.parts.length > 260) this.parts.splice(0, this.parts.length - 260);
    },
    update(dt) {
      this.t += dt; this.btns = this.btns || [];
      if (this.flash) { this.flash.t -= dt; if (this.flash.t <= 0) this.flash = null; }
      if (this.tutT > 0) this.tutT -= dt;
      if (this.ring) { this.ring.t += dt; if (this.ring.t > .6) this.ring = null; }
      // partikler i verden
      for (const p of this.parts) { p.age += dt; p.vy += 700 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
      this.parts = this.parts.filter(p => p.age < p.life);
      if (this.state === 'intro') { this.cam.x = this.car.x - CARX; return; }
      if (this.state === 'count') {
        this.countT += dt;
        if (this.countT >= 3 && this.greenAt == null) { this.greenAt = this.t; this.state = 'race'; this.raceT = 0; this.api.sfx('win'); this.say('KJØR! 🏁', '#3e9a41'); if (this.gasAt != null) this.perfect(); }
        else if (Math.floor(this.countT) !== Math.floor(this.countT - dt) && this.countT < 3) this.api.sfx('tick');
        if (this.held('gass') && Math.random() < dt * 20) this.puff();
        this.camera(dt); return;
      }
      if (this.state === 'race' || this.state === 'fin') {
        this.raceT += dt;
        const n = Math.ceil(dt / 0.017), h = dt / n;
        for (let i = 0; i < n; i++) { this.stepCar(h); this.stepBots(h); }
        this.stepWorld(dt);
        this.camera(dt);
        if (this.state === 'race' && this.car.x >= FIN) this.finish();
        if (this.state === 'fin') { this.finT += dt; this.fireworks(dt); if (this.finT > 3.4 && !this.done) this.end(); }
      }
    },
    puff() { const c = this.car; this.parts.push({ x: c.x - 118, y: c.y - 34, vx: -40 - Math.random() * 40, vy: -40, life: .7, age: 0, r: 5 + Math.random() * 4, col: 'rgba(225,228,240,.7)', smoke: 1 }); },
    stepCar(dt) {
      const c = this.car, fin = this.state === 'fin';
      const gas = !fin && this.held('gass') && c.crash <= 0, brake = fin || (this.held('brems') && c.crash <= 0);
      c.laneF += (c.lane - c.laneF) * Math.min(1, dt * 12);
      if (c.boost > 0) c.boost -= dt;
      if (c.crash > 0) {
        // bilen velter rundt, og settes på hjulene igjen der den stoppet
        c.crash -= dt; c.sp *= Math.pow(0.15, dt); c.vx = c.sp; c.x += c.vx * dt * .5;
        c.y = gY(c.x); c.a = c.crashA + (1.4 - c.crash) * 5.5;
        if (c.crash <= 0) { c.a = slopeAt(c.x); c.sp = 0; c.vx = 0; c.vy = 0; c.w = 0; c.wh = 0; c.ground = true; c.y = gY(c.x); this.say('OPP IGJEN! 💪', '#3e9a41'); }
        return;
      }
      const ice = this.onIce(c.x, c.lane) && c.ground, fonn = this.inFonn(c.x, c.lane) && c.ground;
      if (c.ground) {
        const s = slopeAt(c.x), tr = ice ? 0.28 : 1;
        let sp = c.vx * Math.cos(s) + c.vy * Math.sin(s);
        const vmax = (c.boost > 0 ? VMAX * 1.38 : VMAX) * (fonn ? 0.45 : 1);
        let acc = G_SL * Math.sin(s) - 30 * Math.sign(sp);
        if (gas) acc += (c.boost > 0 ? ACC * 1.7 : ACC) * tr * Math.max(0, 1 - sp / vmax) + (sp > vmax ? 0 : 0);
        if (sp > vmax) acc -= (sp - vmax) * 2.5;
        if (brake) acc -= Math.sign(sp) * Math.min(Math.abs(sp) / dt, BRAKE * tr);
        if (fonn) acc -= sp * 1.8;
        sp += acc * dt; sp = Math.max(-220, sp);
        // kjører man inn i en bil foran i samme fil, må man legge seg bak den
        c.block = 0;
        for (const b of this.bots) if (Math.round(b.laneF) === c.lane && Math.abs(b.laneF - c.laneF) < .5 && b.x > c.x && b.x - c.x < 190 && sp > b.v) { sp = Math.min(sp, b.v); c.block = b; }
        c.sp = sp; c.vx = sp * Math.cos(s); c.vy = sp * Math.sin(s);
        // bilen stiler seg på bakhjulene når man gir gass i lav fart
        if (gas && sp < 230 && !ice) c.wh += 1.25 * dt * (1 - Math.max(0, sp) / 230) * (1 + Math.max(0, -s) * 2); else c.wh -= 2.4 * dt;
        c.wh = Math.max(0, c.wh);
        if (c.wh > 0.72) this.hint('wh', 'SLIPP GASSEN LITT!');
        if (c.wh > 1.05) { this.crash('BILEN VELTET BAKOVER!'); return; }
        c.a += (s - c.wh * 0.55 - c.a) * Math.min(1, dt * 18); c.w = 0;
        if (fonn && Math.random() < dt * 30) this.parts.push({ x: c.x + 40, y: c.y - 10, vx: 80 + Math.random() * 200, vy: -200 - Math.random() * 200, life: .7, age: 0, r: 3 + Math.random() * 5, col: '#ffffff' });
        if (ice && gas && Math.random() < dt * 20) this.parts.push({ x: c.x - 60, y: c.y - 4, vx: -60 - Math.random() * 80, vy: -120, life: .5, age: 0, r: 2 + Math.random() * 3, col: '#c9ecff' });
      } else {
        c.airT += dt; c.vy += G_AIR * dt; c.wh = 0;
        if (gas) c.w -= AIRROT * dt; else if (brake) c.w += AIRROT * dt;
        else { const want = Math.atan2(c.vy, c.vx) * 0.6; c.w += (wrapA(want - c.a)) * 2.2 * dt; }
        c.w *= Math.pow(0.12, dt); c.a += c.w * dt;
      }
      c.x += c.vx * dt; c.y += c.vy * dt;
      const gy = gY(c.x);
      if (!c.ground) {
        if (c.y >= gy) {
          // landing
          const s = slopeAt(c.x), vn = -c.vx * Math.sin(s) + c.vy * Math.cos(s), diff = wrapA(c.a - s), air = c.airT;
          c.y = gy; c.ground = true; c.airT = 0;
          if (Math.abs(diff) > 1.3) { c.sp = (c.vx * Math.cos(s) + c.vy * Math.sin(s)) * .4; this.crash('BILEN LANDET PÅ TAKET!'); return; }
          let sp = (c.vx * Math.cos(s) + c.vy * Math.sin(s)) * (1 - Math.min(.5, Math.abs(diff) * .5));
          c.vx = sp * Math.cos(s); c.vy = sp * Math.sin(s); c.sp = sp; c.a = s; c.w = 0;
          c.bodyV += Math.min(700, vn) * .5; c.wobV += vn / 40;
          if (air > 0.12) {
            const hard = vn > 1000 || (Math.abs(diff) > .95 && vn > 500) ? 2 : vn > 700 || Math.abs(diff) > .75 ? 1 : 0;
            if (hard) this.loseGift(hard, Math.abs(diff) > .75 ? 'LAND PÅ ALLE HJULENE!' : 'HARD LANDING! EN GAVE FALT AV!');
            else if (air > .35) { this.say('FIN LANDING! 👍', '#3e9a41'); this.api.sfx('good'); }
            this.burst(c.x - 60, c.y - 4, 8, ['#ffffff', '#e8eef8'], 160); this.burst(c.x + 60, c.y - 4, 8, ['#ffffff', '#e8eef8'], 160);
          }
        }
      } else {
        // bakken faller bort raskere enn tyngdekrafta: bilen letter
        if (gy - c.y > 0.5 * G_AIR * dt * dt + 0.6) { c.ground = false; c.airT = 0; }
        else c.y = gy;
      }
      // fjæring og gavene som vugger
      c.bodyV += (-c.bodyDy * 260 - c.bodyV * 14) * dt; c.bodyDy += c.bodyV * dt; c.bodyDy = Math.max(-6, Math.min(10, c.bodyDy));
      c.wobV += (-c.wob * 90 - c.wobV * 6) * dt; c.wob += c.wobV * dt;
      c.rot += (c.ground ? c.sp : c.sp * .98) / 24 * dt + (this.held('gass') && this.onIce(c.x, c.lane) ? 18 * dt : 0);
    },
    stepBots(dt) {
      const c = this.car;
      for (const b of this.bots) {
        b.laneF += (b.lane - b.laneF) * Math.min(1, dt * 6);
        if (this.state === 'count') continue;
        if (b.fin) { b.v *= Math.pow(.3, dt); }
        else {
          // datamaskinbilene holder følge: litt fortere når de ligger bak, litt saktere når de ligger foran
          const gap = Math.max(-.3, Math.min(.28, (c.x - b.x) / 2600));
          let want = b.base * (1 + this.lvl * .05) * (1 + gap) * (1 - Math.max(-.25, Math.min(.35, -slopeAt(b.x) * .7)));
          if (b.kind === 'rein') want *= 1 + Math.sin(this.t * 2 + b.ph) * .05;
          // ikke kjør gjennom spilleren eller andre
          b.blocked = false;
          const ahead = [c].concat(this.bots.filter(o => o !== b)).find(o => (o === c ? c.lane : o.lane) === b.lane && o.x > b.x && o.x - b.x < 190 && c.crash <= 0);
          if (ahead) { want = Math.min(want, (ahead === c ? c.sp : ahead.v) * .98); b.blocked = true; }
          b.blockT = b.blocked ? b.blockT + dt : 0;
          if (b.blockT > 1.1) {
            const free = [b.lane - 1, b.lane + 1].filter(l => l >= 0 && l <= 2 && !(c.lane === l && Math.abs(c.x - b.x) < 220) && !this.bots.some(o => o !== b && o.lane === l && Math.abs(o.x - b.x) < 220));
            if (free.length) { b.lane = free[Math.floor(Math.random() * free.length)]; b.blockT = 0; }
          }
          b.v += (want - b.v) * Math.min(1, dt * 1.6);
          if (b.x >= FIN) { b.fin = this.raceT; }
        }
        b.x += b.v * dt;
        const gy = gY(b.x);
        if (b.y < gy - 1) { b.vy += G_AIR * dt; b.y += b.vy * dt; if (b.y > gy) { b.y = gy; b.vy = 0; } }
        else { b.vy = (gy - b.y) / dt * .3; b.y = gy; }
        b.ph += dt * (b.v / 40);
        // det som står i veien, flytter seg for datamaskinbilene
        for (const o of this.obst) if (!o.flee && o.lane === b.lane && o.x > b.x && o.x - b.x < 260) o.flee = 0.001;
      }
    },
    stepWorld(dt) {
      const c = this.car, me = this.carPoint();
      for (const o of this.obst) {
        if (o.flee > 0) o.flee += dt;
        else if (c.crash <= 0 && o.lane === c.lane && Math.abs(o.x - c.x) < 70 && c.y > gY(o.x) - 70 && !o.hit) {
          o.hit = 1; o.flee = 0.001;
          this.burst(o.x, gY(o.x) - 50, 22, o.kind === 'snomann' ? ['#ffffff', '#dfe6f7', '#ff8a1e'] : ['#8a5a34', '#ffffff']);
          c.sp *= o.kind === 'snomann' ? .35 : .2; c.vx = c.sp * Math.cos(c.a); c.vy = c.sp * Math.sin(c.a);
          this.loseGift(1, o.kind === 'snomann' ? 'BOM! RETT I SNØMANNEN! TRYKK TUT NESTE GANG' : 'REINSDYRET BLE SKREMT! TRYKK TUT NESTE GANG');
        } else if (o.lane === c.lane && o.x > c.x && o.x - c.x < 650) this.hint('tut' + o.kind, o.kind === 'snomann' ? 'EN SNØMANN I VEIEN! TRYKK TUT 📯' : 'ET REINSDYR I VEIEN! TRYKK TUT 📯');
      }
      for (const b of this.bots) if (b.kind === 'plog' && b.lane === c.lane && b.x > c.x && b.x - c.x < 260 && c.block === b) this.hint('plog', 'SNØPLOGEN! TRYKK TUT, ELLER BYTT FIL');
      if (c.block && c.block.kind !== 'plog') this.hint('forbi', 'BYTT FIL FOR Å KJØRE FORBI!');
      for (const p of this.peps) if (!p.got && p.lane === c.lane && Math.abs(p.x - me[0]) < 50 && Math.abs(p.y - me[1]) < 54) { p.got = 1; this.pepN++; this.api.sfx('coin'); this.burst(p.x, p.y, 6, ['#ffcf2e', '#c9813f'], 120); }
      for (const gft of this.roadGifts) if (!gft.got && gft.lane === c.lane && Math.abs(gft.x - c.x) < 60 && c.y > gY(gft.x) - 60) {
        gft.got = 1;
        if (this.gifts.length < MAXG) { this.gifts.push((this.gifts.length + 3 + Math.floor(gft.x)) % GIFT_COL.length); this.api.sfx('win'); this.say('EN GAVE TIL! 🎁', '#3e9a41'); c.wobV += 8; }
        else { this.pepN += 3; this.api.sfx('coin'); this.say('LASTEPLANET ER FULLT! +3 🍪', '#3e9a41'); }
      }
      for (const x of BOOST) if (!this.boostUsed[x] && c.x > x && c.x - x < 80) { this.boostUsed[x] = 1; c.boost = 1.6; this.api.sfx('coin'); this.say('JULELYS-TURBO! ⚡', '#ffcf2e'); }
      for (const l of this.lost) {
        if (l.rest) continue;
        l.vy += G_AIR * dt; l.x += l.vx * dt; l.y += l.vy * dt; l.rot += l.vr * dt;
        const gy = gY(l.x); if (l.y > gy - 10) { l.y = gy - 10; l.vy *= -.35; l.vx *= .6; l.vr *= .5; if (Math.abs(l.vy) < 60) { l.rest = 1; l.rot = Math.round(l.rot / (Math.PI / 2)) * (Math.PI / 2); } }
      }
      if (c.boost > 0 && Math.random() < dt * 40) this.parts.push({ x: c.x - 120, y: c.y - 36, vx: -200 - Math.random() * 100, vy: (Math.random() - .5) * 60, life: .35, age: 0, r: 4 + Math.random() * 4, col: Math.random() < .5 ? '#ffcf2e' : '#ff8a1e' });
      else if (this.held('gass') && Math.random() < dt * 8) this.puff();
      if (c.ground && c.sp > 250 && Math.random() < dt * 25) this.parts.push({ x: c.x - 62 - Math.random() * 10, y: c.y - 3, vx: -c.sp * .25 - Math.random() * 40, vy: -60 - Math.random() * 90, life: .5, age: 0, r: 2 + Math.random() * 3, col: 'rgba(255,255,255,.9)' });
      for (const b of this.bots) if (b.kind === 'plog' && b.v > 50 && Math.random() < dt * 30) this.parts.push({ x: b.x + 120, y: b.y - 20, vx: 60 + Math.random() * 120, vy: -180 - Math.random() * 160, life: .6, age: 0, r: 3 + Math.random() * 4, col: '#ffffff', lane: b.lane });
    },
    carPoint() { const c = this.car; return [c.x + Math.sin(c.a) * 60, c.y - Math.cos(c.a) * 60]; },
    camera(dt) {
      const c = this.car, look = c.boost > 0 ? 40 : 0;
      this.cam.x = c.x - CARX + look;
      const ty = (c.y + gY(c.x + 350)) / 2;
      this.cam.y += (ty - this.cam.y) * Math.min(1, dt * 3.2);
    },
    finish() {
      this.state = 'fin'; this.finT = 0;
      const ahead = this.bots.filter(b => b.fin || b.x > this.car.x).length;
      this.place = ahead + 1; this.api.sfx('fanfare');
      this.say(this.place === 1 ? 'DU VANT! 🏆' : `I MÅL! ${this.place}. PLASS 🏁`, this.place === 1 ? '#ffcf2e' : '#3e9a41');
    },
    fireworks(dt) {
      if (Math.random() < dt * (LETT() ? 2 : 5)) this.fw.push({ x: 200 + Math.random() * 800, y: 800, vy: -620 - Math.random() * 180, t: 0, boom: 0.7 + Math.random() * .4, col: ['#ffcf2e', '#e0457b', '#6fd0ff', '#7ee081', '#ffffff'][Math.floor(Math.random() * 5)], sp: [] });
      for (const f of this.fw) {
        f.t += dt;
        if (f.t < f.boom) { f.y += f.vy * dt; f.vy += 300 * dt; }
        else if (!f.sp.length) { const n = LETT() ? 18 : 36; for (let i = 0; i < n; i++) { const a = i / n * 6.283, v = 140 + Math.random() * 90; f.sp.push({ x: f.x, y: f.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v }); } if (Math.random() < .5) this.api.sfx('pop'); }
        else for (const s of f.sp) { s.vy += 120 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vx *= .985; }
      }
      this.fw = this.fw.filter(f => f.t < f.boom + 1.4);
    },
    end() {
      this.done = true;
      const place = this.place, n = this.gifts.length, bonus = [20, 10, 5, 0][place - 1] || 0;
      const score = n * 10 + this.pepN + bonus, coins = ([12, 8, 5, 3][place - 1] || 3) + n;
      const stars = place === 1 && n >= 6 ? 3 : place <= 2 && n >= 3 ? 2 : 1;
      this.api.finish({
        stars, coins, score,
        text: `${place === 1 ? 'DU VANT GAVELØPET! 🏆' : `DU KOM PÅ ${place}. PLASS!`}<br>🎁 ${n} GAVER LEVERT · 🍪 ${this.pepN} PEPPERKAKER<br>POENG: ${n * 10} + ${this.pepN}${bonus ? ' + ' + bonus : ''} = <b>${score}</b>`,
        sayText: `${place === 1 ? 'Du vant gaveløpet!' : `Du kom på ${place}. plass!`} Du leverte ${n} ${n === 1 ? 'gave' : 'gaver'} og fant ${this.pepN} pepperkaker. Det blir ${score} poeng.`
      });
    },

    // ---------- tegning ----------
    sx(x) { return x - this.cam.x; },
    sy(y) { return y - this.cam.y + CY; },
    drawBg(g) {
      const D = this.api.D, cx = this.cam.x, off = -this.cam.y;
      D.img(skyTex(D), 0, 0, 1200, 800);
      g.globalAlpha = .9; D.img(starTex(D), 0, 0, 1200, 420); g.globalAlpha = 1;
      if (!LETT()) for (let i = 0; i < 12; i++) { const a = (Math.sin(this.t * 2.2 + i * 3.7) + 1) / 2; if (a < .6) continue; const x = (i * 433) % 1200, y = 20 + (i * 197) % 260; g.fillStyle = `rgba(255,255,255,${(a - .6) * 2.2})`; g.beginPath(); g.arc(x, y, 1.8, 0, 7); g.fill(); }
      // månen
      D.img(glowTex(D, 'rgba(255,240,220,A)', 'mane'), 900, 40, 140, 140);
      g.fillStyle = '#fff8e8'; g.beginPath(); g.arc(970, 110, 26, 0, 7); g.fill(); g.fillStyle = '#3a3f82'; g.globalAlpha = .9; g.beginPath(); g.arc(982, 102, 23, 0, 7); g.fill(); g.globalAlpha = 1;
      // nordlys: tegnes i lav oppløsning på et eget lerret noen ganger i sekundet, og strekkes ut (myke kanter og raskt)
      if (!LETT()) {
        if (!this.aur) { this.aur = document.createElement('canvas'); this.aur.width = 300; this.aur.height = 110; this.aurT = -1; }
        if (this.t - this.aurT > 0.12) {
          this.aurT = this.t; const ac = this.aur.getContext('2d'), tx = auroraTex(D);
          ac.clearRect(0, 0, 300, 110); ac.globalCompositeOperation = 'lighter';
          for (let r = 0; r < 2; r++) for (let x = -5; x < 305; x += 4) {
            const X = x * 4, y = (40 + r * 70 + Math.sin(X * .004 + this.t * .25 + r * 2) * 40 + Math.sin(X * .011 - this.t * .4) * 14) / 4;
            ac.globalAlpha = Math.max(0, .22 + .2 * Math.sin(X * .006 + this.t * .6 + r) - r * .05);
            ac.drawImage(tx, x, y, 5, (150 + Math.sin(X * .02 + this.t) * 30) / 4);
          }
          ac.globalAlpha = 1;
        }
        g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(this.aur, 0, 0, 1200, 440); g.restore();
      }
      const layer = (tex, f, y, w, h) => { const ox = -((cx * f) % w + w) % w; for (let x = ox; x < 1200; x += w) D.img(tex, x, y, w, h); };
      layer(mtnTex(D), .04, 250 + off * .07, 2000, 270);
      layer(hillTex(D), .12, 340 + off * .14, 2000, 240);
      // dis mellom lagene
      let gr = g.createLinearGradient(0, 380 + off * .2, 0, 600 + off * .2); gr.addColorStop(0, 'rgba(240,170,170,0)'); gr.addColorStop(1, 'rgba(220,190,230,.35)'); g.fillStyle = gr; g.fillRect(0, 380 + off * .2, 1200, 220);
      layer(houseTex(D), .3, 236 + off * .28, 2400, 330);
      g.fillStyle = '#c9cce8'; g.fillRect(0, 560 + off * .28, 1200, 800);
    },
    roadPts() {
      const pts = [], x0 = this.cam.x - 40;
      for (let x = x0; x <= x0 + 1300; x += 10) pts.push([x - this.cam.x, this.sy(gY(x)), x]);
      return pts;
    },
    drawRoadBack(g, pts) {
      const D = this.api.D;
      // snøkanten bak veien
      g.beginPath(); g.moveTo(pts[0][0], 800);
      for (const [x, y, wx] of pts) g.lineTo(x, y - 52 - 8 - Math.sin(wx * .05) * 5 - Math.sin(wx * .013) * 6);
      g.lineTo(pts[pts.length - 1][0], 800); g.closePath();
      let gr = g.createLinearGradient(0, CY - 140, 0, CY); gr.addColorStop(0, '#f6f3ff'); gr.addColorStop(1, '#cdd3ee'); g.fillStyle = gr; g.fill();
      g.strokeStyle = 'rgba(255,200,215,.9)'; g.lineWidth = 3; g.beginPath(); pts.forEach(([x, y, wx], i) => { const yy = y - 52 - 8 - Math.sin(wx * .05) * 5 - Math.sin(wx * .013) * 6; i ? g.lineTo(x, yy) : g.moveTo(x, yy); }); g.stroke();
    },
    drawRoad(g, pts) {
      const D = this.api.D, top = y => y - 46, bot = y => y + 42;
      g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, top(y)) : g.moveTo(x, top(y))); for (let i = pts.length - 1; i >= 0; i--) g.lineTo(pts[i][0], bot(pts[i][1])); g.closePath();
      g.fillStyle = '#c3c8df'; g.fill();
      // hjulspor i hver fil
      g.lineCap = 'round';
      for (let l = 0; l < 3; l++) for (const o of [-9, 9]) {
        g.strokeStyle = 'rgba(95,100,150,.22)'; g.lineWidth = 6; g.beginPath(); pts.forEach(([x, y], i) => { const yy = y + LANE_Y[l] + o * .35 - 2; i ? g.lineTo(x, yy) : g.moveTo(x, yy); }); g.stroke();
      }
      // skygge fra snøkanten og kant
      g.strokeStyle = 'rgba(80,80,140,.35)'; g.lineWidth = 6; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, top(y) + 3) : g.moveTo(x, top(y) + 3)); g.stroke();
      // is
      for (const [a, b, l] of this.ice) {
        if (b < this.cam.x - 50 || a > this.cam.x + 1250) continue;
        g.beginPath(); for (let x = a; x <= b; x += 12) { const y = this.sy(gY(x)) + LANE_Y[l]; x === a ? g.moveTo(this.sx(x), y) : g.lineTo(this.sx(x), y); }
        g.strokeStyle = 'rgba(150,210,255,.85)'; g.lineWidth = 22; g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.setLineDash([18, 26]); g.stroke(); g.setLineDash([]);
        for (let x = a + 20; x < b; x += 70) { const y = this.sy(gY(x)) + LANE_Y[l], tw = (Math.sin(this.t * 4 + x) + 1) / 2; g.fillStyle = `rgba(255,255,255,${tw})`; g.beginPath(); g.moveTo(this.sx(x), y - 7); g.lineTo(this.sx(x) + 2, y); g.lineTo(this.sx(x), y + 7); g.lineTo(this.sx(x) - 2, y); g.closePath(); g.fill(); }
      }
      g.lineCap = 'butt';
    },
    drawGround(g, pts) {
      const D = this.api.D;
      const fy = (y, wx) => y + 42 + 6 + Math.sin(wx * .07) * 3;
      g.beginPath(); g.moveTo(pts[0][0], 820); pts.forEach(([x, y, wx]) => g.lineTo(x, fy(y, wx))); g.lineTo(pts[pts.length - 1][0], 820); g.closePath();
      const gr = g.createLinearGradient(0, CY, 0, 800); gr.addColorStop(0, '#f7f8fe'); gr.addColorStop(.5, '#dfe4f5'); gr.addColorStop(1, '#b7bfe0'); g.fillStyle = gr; g.fill();
      if (!LETT()) {
        try { const pat = g.createPattern(sparkleTex(D), 'repeat'); pat.setTransform(new DOMMatrix().translate(-this.cam.x % 256, -this.cam.y % 256).scale(.5)); g.fillStyle = pat; g.fill(); } catch (e) {}
      }
      g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.beginPath(); pts.forEach(([x, y, wx], i) => i ? g.lineTo(x, fy(y, wx)) : g.moveTo(x, fy(y, wx))); g.stroke();
      g.strokeStyle = 'rgba(120,120,190,.3)'; g.lineWidth = 3; g.beginPath(); pts.forEach(([x, y, wx], i) => i ? g.lineTo(x, fy(y, wx) - 5) : g.moveTo(x, fy(y, wx) - 5)); g.stroke();
      // busker og små graner foran
      for (const f of FRONT) { const x = this.sx(f.x); if (x < -80 || x > 1280) continue; const y = this.sy(gY(f.x)) + 128;
        if (f.k === 'gran') D.img(granTex(D, false), x - 70 * f.s * .5, y - 200 * f.s * .5, 140 * f.s * .5, 210 * f.s * .5);
        else { g.fillStyle = '#e8ecf8'; g.beginPath(); g.ellipse(x, y, 40 * f.s, 18 * f.s, 0, Math.PI, 0); g.fill(); g.fillStyle = '#2c4a52'; g.beginPath(); g.ellipse(x - 14 * f.s, y - 4 * f.s, 8 * f.s, 6 * f.s, 0, 0, 7); g.ellipse(x + 16 * f.s, y - 6 * f.s, 7 * f.s, 5 * f.s, 0, 0, 7); g.fill(); } }
    },
    drawFonn(g) {
      for (const [a, b, l] of FONN) {
        if (b < this.cam.x - 50 || a > this.cam.x + 1250) continue;
        const pts = []; for (let x = a; x <= b; x += 8) { const t = (x - a) / (b - a), h = Math.sin(t * Math.PI) * 24 + Math.sin(t * 19) * 2; pts.push([this.sx(x), this.sy(gY(x)) + LANE_Y[l] + 6, h]); }
        g.beginPath(); pts.forEach(([x, y, h], i) => i ? g.lineTo(x, y - h) : g.moveTo(x, y - h)); for (let i = pts.length - 1; i >= 0; i--) g.lineTo(pts[i][0], pts[i][1]); g.closePath();
        const gr = g.createLinearGradient(0, pts[0][1] - 26, 0, pts[0][1]); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#cfd6ee'); g.fillStyle = gr; g.fill(); g.strokeStyle = 'rgba(80,90,150,.35)'; g.lineWidth = 2; g.stroke();
      }
    },
    drawProps(g) {
      const D = this.api.D, x0 = this.cam.x - 300, x1 = this.cam.x + 1400;
      for (const p of PROPS) {
        if (p.x < x0 || p.x > x1) continue;
        const x = this.sx(p.x), y = this.sy(gY(p.x)) - 56;
        if (p.k === 'lykt') { D.img(glowTex(D, 'rgba(255,200,110,A)', 'lykt'), x - 64, y - 196, 128, 128); D.img(lyktTex(D), x - 30, y - 164, 60, 170); }
        else if (p.k === 'gran') { const s = p.s; D.img(granTex(D, p.lys), x - 70 * s, y - 206 * s, 140 * s, 210 * s); }
        else if (p.k === 'skigard') D.img(skigardTex(D), x - 60, y - 62, 120, 70);
        else if (p.k === 'nek') D.img(nekTex(D), x - 35, y - 146, 70, 150);
        else if (p.k === 'skilt') {
          const w = Math.max(150, p.t.length * 17 + 30);
          g.fillStyle = '#4a3020'; g.fillRect(x - 4, y - 70, 8, 72);
          D.rr(x - w / 2, y - 110, w, 44, 8, '#6b4226', K, 3); D.rr(x - w / 2 + 5, y - 105, w - 10, 34, 5, null, 'rgba(255,220,160,.35)', 2);
          D.text(p.t, x, y - 87, 22, '#fff3d6'); g.fillStyle = '#f4f5fb'; g.beginPath(); g.ellipse(x, y - 110, w / 2 + 2, 6, 0, Math.PI, 0); g.fill();
        } else if (p.k === 'flomlys') {
          g.fillStyle = '#2b2f4a'; g.fillRect(x - 5, y - 330, 10, 334);
          for (let k = 0; k < 4; k++) { g.fillStyle = '#2b2f4a'; g.fillRect(x - 6 - k * 4, y - 330 + k * 60, 12 + k * 8, 4); }
          g.save(); g.globalCompositeOperation = 'lighter';
          if (!LETT()) { const gr = g.createLinearGradient(x, y - 330, x + 260, y); gr.addColorStop(0, 'rgba(255,250,220,.28)'); gr.addColorStop(1, 'rgba(255,250,220,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(x - 16, y - 336); g.lineTo(x + 320, y + 20); g.lineTo(x - 120, y + 20); g.closePath(); g.fill(); }
          D.img(glowTex(D, 'rgba(255,250,220,A)', 'flom'), x - 60, y - 396, 120, 120);
          g.restore();
          D.rr(x - 26, y - 350, 52, 26, 5, '#fffbe8', '#2b2f4a', 3);
        } else if (p.k === 'taarn') {
          // hopptårnet i Lysgårdsbakken
          g.fillStyle = '#e8ebf6'; g.strokeStyle = '#2b2f4a'; g.lineWidth = 3;
          g.beginPath(); g.moveTo(x - 50, y); g.lineTo(x - 34, y - 380); g.lineTo(x + 34, y - 380); g.lineTo(x + 50, y); g.closePath(); g.fill(); g.stroke();
          g.fillStyle = '#2b2f4a'; for (let k = 1; k < 9; k++) g.fillRect(x - 30, y - 380 + k * 42, 60, 3);
          D.rr(x - 60, y - 420, 120, 44, 6, '#2f6fd6', '#2b2f4a', 3); D.text('OL 1994', x, y - 397, 22, '#fff');
          for (let k = 0; k < 5; k++) { const c = ['#3fa9f5', '#1b1b2f', '#e0453a', '#ffcf2e', '#3e9a41'][k]; g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.arc(x - 32 + k * 16, y - 436 + (k % 2) * 7, 7, 0, 7); g.stroke(); }
        } else if (p.k === 'folk') {
          const i = p.i, col = ['#e0453a', '#2f6fd6', '#ffcf2e', '#3e9a41', '#8e4fd6', '#ff8a1e'][i % 6], jump = this.state === 'fin' ? Math.abs(Math.sin(this.t * 8 + i)) * 10 : Math.abs(Math.sin(this.t * 2 + i)) * 3;
          const hy = y - 40 - (hash(i) * 14) - jump;
          g.fillStyle = col; g.beginPath(); g.roundRect(x - 13, hy + 8, 26, 34, 8); g.fill();
          g.fillStyle = '#f2c29b'; g.beginPath(); g.arc(x, hy, 10, 0, 7); g.fill();
          g.fillStyle = hash(i + 3) > .5 ? '#e0453a' : '#2f6fd6'; g.beginPath(); g.arc(x, hy - 3, 10, Math.PI, 0); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x, hy - 14, 4, 0, 7); g.fill();
          if (hash(i + 7) > .6) { // flagg
            g.strokeStyle = '#3e3e4e'; g.lineWidth = 2; g.beginPath(); g.moveTo(x + 12, hy + 14); g.lineTo(x + 18, hy - 30); g.stroke();
            const fx = x + 18, fy = hy - 30, wv = Math.sin(this.t * 6 + i) * 3;
            g.fillStyle = '#ba0c2f'; g.fillRect(fx, fy, 26, 18 + wv * .2); g.fillStyle = '#fff'; g.fillRect(fx + 7, fy, 6, 18); g.fillRect(fx, fy + 6, 26, 6); g.fillStyle = '#00205b'; g.fillRect(fx + 8.5, fy, 3, 18); g.fillRect(fx, fy + 7.5, 26, 3);
          }
        }
      }
    },
    drawArch(g, wx, front, kind) {
      const D = this.api.D, x = this.sx(wx); if (x < -120 || x > 1320) return;
      const y = this.sy(gY(wx)), topY = y - 230;
      if (!front) {
        g.strokeStyle = '#3a3f5c'; g.lineWidth = 8; g.beginPath(); g.moveTo(x - 6, y - 50); g.lineTo(x - 6, topY); g.stroke();
        return;
      }
      g.strokeStyle = '#4a4f6c'; g.lineWidth = 10; g.beginPath(); g.moveTo(x + 6, y + 46); g.lineTo(x + 6, topY + 8); g.stroke();
      g.strokeStyle = '#3a3f5c'; g.lineWidth = 9; g.beginPath(); g.moveTo(x - 6, topY); g.quadraticCurveTo(x, topY - 30, x + 6, topY + 8); g.stroke();
      if (kind === 'mal') {
        D.rr(x - 120, topY - 60, 240, 58, 8, '#fff', K, 4);
        for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) { g.fillStyle = K; g.fillRect(x - 116 + i * 19.3, topY - 56 + j * 25, 19.3, 25); }
        D.rr(x - 60, topY - 48, 120, 34, 8, '#e0453a', K, 3); D.text('MÅL', x, topY - 30, 28, '#fff');
      } else {
        // julelysport: lysene blinker
        for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * .14, px = x + Math.sin(a + Math.PI / 2) * 30, py = topY - 14 + Math.abs(i - 4) * 5, on = (Math.floor(this.t * 6) + i) % 3 !== 0, col = ['#ffcf2e', '#ff5a5a', '#6fd0ff'][i % 3];
          if (on) D.img(glowTex(D, col === '#ffcf2e' ? 'rgba(255,207,46,A)' : col === '#ff5a5a' ? 'rgba(255,90,90,A)' : 'rgba(111,208,255,A)', col), px - 16, py - 16, 32, 32);
          D.circ(px, py, 4, on ? '#fff' : col); }
        // lysslynge rundt stolpen foran
        for (let k = 0; k < 13; k++) { const py = y + 40 - k * 20, px = x + 6 + Math.sin(k * 1.3 + this.t * 3) * 7, col = ['#ffcf2e', '#ff5a5a', '#6fd0ff'][k % 3], on = (Math.floor(this.t * 6) + k) % 3 !== 0;
          if (on) D.img(glowTex(D, col === '#ffcf2e' ? 'rgba(255,207,46,A)' : col === '#ff5a5a' ? 'rgba(255,90,90,A)' : 'rgba(111,208,255,A)', col), px - 14, py - 14, 28, 28);
          D.circ(px, py, 3.5, on ? '#fff' : col); }
        D.rr(x - 74, topY - 84, 148, 52, 14, '#121736', '#ffcf2e', 4);
        for (let k = 0; k < 14; k++) { const on = (Math.floor(this.t * 8) + k) % 2; D.circ(x - 66 + (k % 7) * 22, topY - 84 + (k < 7 ? 0 : 52), 4, on ? '#ffe27a' : '#a86a10'); }
        D.text('⚡ TURBO', x, topY - 57, 26, '#ffcf2e');
      }
    },
    drawWheel(g, x, y, rot) {
      const D = this.api.D;
      D.circ(x, y, 24, '#22222c', K, 3);
      g.save(); g.translate(x, y); g.rotate(rot);
      g.fillStyle = '#3a3a4a'; for (let i = 0; i < 12; i++) { g.rotate(Math.PI / 6); g.fillRect(-3, -24, 6, 5); }
      g.fillStyle = '#b9b2a0'; for (let i = 0; i < 6; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.ellipse(0, -20, 2.2, 3.2, 0, 0, 7); g.fill(); }
      const gr = g.createRadialGradient(-4, -4, 2, 0, 0, 15); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#8e98a6'); D.circ(0, 0, 14, gr, K, 2);
      g.strokeStyle = '#6c7582'; g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.rotate(Math.PI * 2 / 5); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -12); g.stroke(); }
      g.restore();
      D.circ(x, y, 5, '#4a5260', K, 1.5);
    },
    drawPickup(g, sx, sy, a, s, o) {
      const D = this.api.D, c = this.car;
      g.save(); g.translate(sx, sy); g.rotate(a); g.scale(s, s); g.lineJoin = 'round';
      // frontlysene lyser opp veien foran
      if (!LETT()) {
        g.save(); g.globalCompositeOperation = 'lighter';
        const gr = g.createLinearGradient(112, 0, 430, 0); gr.addColorStop(0, 'rgba(255,236,170,.42)'); gr.addColorStop(1, 'rgba(255,236,170,0)');
        g.fillStyle = gr; g.beginPath(); g.moveTo(112, -64); g.lineTo(440, -130); g.lineTo(440, 6); g.lineTo(112, -50); g.closePath(); g.fill(); g.restore();
      }
      // hjulbuer og hjul
      D.circ(-62, -28, 29, '#141420'); D.circ(64, -28, 29, '#141420');
      this.drawWheel(g, -62, -24, o.rot); this.drawWheel(g, 64, -24, o.rot);
      g.translate(0, o.bodyDy || 0);
      // bakre vegg på lasteplanet og gavene
      D.rr(-104, -78, 98, 10, 3, '#7a1810', K, 2);
      const gifts = o.gifts || [];
      gifts.forEach((col, i) => {
        const row = Math.floor(i / 3), cx = [-92, -64, -36][i % 3], wob = (o.wob || 0) * (row + 1);
        const x = cx + Math.sin(i * 2.1) * 2 + wob * Math.sin(i * 1.7 + 1) * 1.2, y = -94 - row * 24 - Math.abs(wob) * .4;
        g.save(); g.translate(x + 14, y + 14); g.rotate(wob * .02 * Math.sin(i * 3.1)); D.img(giftTex(D, col), -16, -18, 32, 35); g.restore();
      });
      // karosseriet
      const bg = g.createLinearGradient(0, -114, 0, -30); bg.addColorStop(0, '#ff7a63'); bg.addColorStop(.35, '#e2382a'); bg.addColorStop(.75, '#b3241a'); bg.addColorStop(1, '#7d1710');
      g.fillStyle = bg; g.fill(BODY);
      g.save(); g.clip(BODY);
      g.fillStyle = '#ffffff'; g.fillRect(-120, -55, 240, 7); g.fillStyle = '#ffcf2e'; g.fillRect(-120, -46, 240, 3);
      g.fillStyle = 'rgba(0,0,0,.28)'; g.fillRect(-120, -38, 240, 10);
      g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(-120, -72, 240, 6);
      g.restore();
      g.lineWidth = 4; g.strokeStyle = K; g.stroke(BODY);
      // lynet på lasteplanet
      g.fillStyle = '#ffcf2e'; g.fill(BOLT); g.lineWidth = 2.5; g.stroke(BOLT);
      // vinduet med Nils
      g.save(); g.clip(WIN);
      g.fillStyle = '#2a2140'; g.fillRect(0, -110, 70, 40);
      const hb = o.bob || 0;
      g.fillStyle = '#f2c29b'; g.beginPath(); g.arc(32, -86 + hb, 11, 0, 7); g.fill();
      g.fillStyle = '#f4f1ea'; g.beginPath(); g.ellipse(36, -78 + hb, 10, 9, 0, 0, 7); g.fill();
      g.fillStyle = '#e0453a'; g.beginPath(); g.moveTo(20, -91 + hb); g.lineTo(44, -91 + hb); g.lineTo(16, -112 + hb); g.closePath(); g.fill();
      g.fillStyle = '#f4f1ea'; g.fillRect(19, -94 + hb, 26, 5); g.beginPath(); g.arc(15, -110 + hb, 4, 0, 7); g.fill();
      g.fillStyle = K; g.beginPath(); g.arc(39, -87 + hb, 1.8, 0, 7); g.fill(); g.fillStyle = '#f08a72'; g.beginPath(); g.arc(43, -84 + hb, 2.6, 0, 7); g.fill();
      g.strokeStyle = '#3a3a4a'; g.lineWidth = 3; g.beginPath(); g.ellipse(54, -82, 3, 10, -.3, 0, 7); g.stroke();
      g.strokeStyle = '#e0453a'; g.lineWidth = 5; g.beginPath(); g.moveTo(34, -74 + hb); g.lineTo(52, -80); g.stroke();
      const wg = g.createLinearGradient(0, -106, 0, -74); wg.addColorStop(0, 'rgba(255,190,210,.4)'); wg.addColorStop(1, 'rgba(120,140,220,.15)'); g.fillStyle = wg; g.fillRect(0, -110, 70, 40);
      g.fillStyle = 'rgba(255,255,255,.28)'; g.beginPath(); g.moveTo(22, -106); g.lineTo(32, -106); g.lineTo(16, -74); g.lineTo(6, -74); g.closePath(); g.fill();
      g.restore();
      g.lineWidth = 3; g.strokeStyle = K; g.stroke(WIN);
      // dør, håndtak og speil
      g.strokeStyle = 'rgba(27,27,47,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(2, -36); g.lineTo(2, -100); g.moveTo(70, -38); g.lineTo(70, -68); g.stroke();
      D.rr(46, -66, 14, 5, 2, '#e6e9ef', K, 1.5);
      D.rr(64, -84, 9, 9, 2, '#c92a1e', K, 2);
      // glans langs kantene
      g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(10, -110); g.lineTo(40, -110); g.moveTo(78, -66); g.lineTo(104, -62); g.moveTo(-102, -69); g.lineTo(-10, -69); g.stroke();
      // støtfangere og lykter
      const ch = g.createLinearGradient(0, -46, 0, -32); ch.addColorStop(0, '#ffffff'); ch.addColorStop(1, '#8e98a6');
      D.rr(106, -46, 16, 13, 4, ch, K, 2); D.rr(-120, -46, 16, 13, 4, ch, K, 2);
      D.rr(104, -66, 11, 10, 3, '#fff7c8', K, 2);
      D.rr(-112, -70, 8, 15, 2, '#ff3b3b', K, 2);
      g.fillStyle = '#6b7480'; g.fillRect(-122, -36, 12, 5);
      g.save(); g.globalCompositeOperation = 'lighter';
      D.img(glowTex(D, 'rgba(255,246,200,A)', 'front'), 80, -92, 60, 60);
      D.img(glowTex(D, 'rgba(255,60,60,A)', 'bak'), -132, -86, 44, 44);
      g.restore();
      // juletreet på taket
      D.rr(4, -120, 44, 5, 2, '#3a3a48', K, 1.5);
      g.fillStyle = '#4a3020'; g.fillRect(-8, -128, 12, 6);
      g.fillStyle = '#245744'; g.beginPath(); g.moveTo(2, -138); for (let i = 0; i <= 6; i++) { const x = 2 + i * 12; g.lineTo(x + 6, -138 + i * 2 + 4); g.lineTo(x + 12, -136 + i * 2.2); } g.lineTo(76, -125); g.lineTo(2, -116); g.closePath(); g.fill(); g.strokeStyle = K; g.lineWidth = 2; g.stroke();
      g.fillStyle = '#f4f5fb'; for (let i = 0; i < 6; i++) { g.beginPath(); g.ellipse(10 + i * 11, -133 + i * 1.6, 5, 2.2, 0, 0, 7); g.fill(); }
      g.fillStyle = '#7a1810'; g.fillRect(16, -138, 4, 22); g.fillRect(40, -134, 4, 18);
      // snø på panseret
      g.fillStyle = '#f4f5fb'; g.beginPath(); g.ellipse(92, -66, 12, 3, .12, 0, 7); g.fill();
      g.restore();
    },
    drawSpark(g, sx, sy, s, ph, b) {
      const D = this.api.D;
      g.save(); g.translate(sx, sy); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
      g.fillStyle = 'rgba(40,40,90,.25)'; g.beginPath(); g.ellipse(0, 2, 80, 7, 0, 0, 7); g.fill();
      g.strokeStyle = '#5a6270'; g.lineWidth = 5; g.beginPath(); g.moveTo(-70, -2); g.lineTo(54, -2); g.quadraticCurveTo(76, -2, 72, -18); g.stroke();
      g.strokeStyle = '#3e2a1e'; g.lineWidth = 5; g.beginPath(); g.moveTo(18, -2); g.lineTo(18, -44); g.moveTo(50, -2); g.lineTo(50, -44); g.moveTo(18, -44); g.lineTo(8, -96); g.lineTo(-6, -98); g.stroke();
      D.rr(14, -50, 42, 9, 3, '#a8743f', K, 2.5);
      // Pepperkake-Per
      const kick = Math.sin(ph) * 26, col = '#b8733a';
      g.strokeStyle = K; g.lineWidth = 16; g.beginPath(); g.moveTo(-22, -54); g.lineTo(-22 - kick, -8); g.stroke(); g.strokeStyle = col; g.lineWidth = 11; g.stroke();
      g.strokeStyle = K; g.lineWidth = 16; g.beginPath(); g.moveTo(-30, -54); g.lineTo(-34, -6); g.stroke(); g.strokeStyle = col; g.lineWidth = 11; g.stroke();
      D.rr(-44, -100, 32, 50, 12, col, K, 3);
      g.strokeStyle = K; g.lineWidth = 14; g.beginPath(); g.moveTo(-18, -90); g.lineTo(-2, -96); g.stroke(); g.strokeStyle = col; g.lineWidth = 9; g.stroke();
      D.circ(-28, -116, 17, col, K, 3);
      g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.arc(-26, -114, 8, .3, 2.6); g.stroke();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(-30, -120, 2.4, 0, 7); g.arc(-20, -120, 2.4, 0, 7); g.fill();
      D.circ(-28, -84, 3.4, '#e0453a'); D.circ(-28, -70, 3.4, '#3e9a41');
      g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(-42, -60); for (let i = 0; i < 4; i++) g.quadraticCurveTo(-38 + i * 7, -56 + (i % 2 ? -3 : 3), -35 + i * 7, -60); g.stroke();
      D.rr(-42, -102, 28, 7, 3, '#e0453a');
      g.restore();
    },
    drawPlog(g, sx, sy, s, rot, b) {
      const D = this.api.D;
      g.save(); g.translate(sx, sy); g.scale(s, s); g.lineJoin = 'round';
      g.fillStyle = 'rgba(40,40,90,.25)'; g.beginPath(); g.ellipse(10, 2, 120, 8, 0, 0, 7); g.fill();
      D.circ(-58, -28, 30, '#141420'); D.circ(48, -28, 30, '#141420');
      // lasteplan med strøsand
      D.rr(-100, -84, 110, 50, 6, '#8e98a6', K, 3); D.rr(-96, -96, 100, 14, 4, '#6c7582', K, 2.5);
      g.fillStyle = '#c9a36b'; g.beginPath(); g.ellipse(-46, -96, 46, 9, 0, Math.PI, 0); g.fill();
      // førerhus
      const gr = g.createLinearGradient(0, -128, 0, -34); gr.addColorStop(0, '#ffe27a'); gr.addColorStop(1, '#d9a512');
      D.rr(10, -128, 78, 96, 10, gr, K, 3.5);
      D.rr(38, -118, 42, 36, 6, '#2a2140', K, 2.5);
      g.save(); g.beginPath(); g.roundRect(38, -118, 42, 36, 6); g.clip();
      D.circ(58, -96, 10, '#f2c29b'); g.fillStyle = '#f4f1ea'; g.beginPath(); g.ellipse(62, -88, 9, 8, 0, 0, 7); g.fill();
      g.fillStyle = '#e0453a'; g.beginPath(); g.moveTo(46, -100); g.lineTo(70, -100); g.lineTo(44, -122); g.closePath(); g.fill(); g.fillStyle = '#f4f1ea'; g.fillRect(45, -103, 26, 5);
      g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(40, -118, 8, 36);
      g.restore();
      g.fillStyle = K; for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? K : '#ffcf2e'; g.fillRect(12 + i * 15, -44, 15, 8); }
      // plogen
      g.fillStyle = '#ff8a1e'; g.strokeStyle = K; g.lineWidth = 3; g.beginPath(); g.moveTo(92, -14); g.lineTo(118, -76); g.quadraticCurveTo(136, -62, 132, -40); g.lineTo(112, -6); g.closePath(); g.fill(); g.stroke();
      g.save(); g.clip(); g.fillStyle = K; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(90, -70 + i * 14); g.lineTo(140, -90 + i * 14); g.lineTo(140, -84 + i * 14); g.lineTo(90, -64 + i * 14); g.closePath(); g.fill(); } g.restore();
      g.fillStyle = '#f4f5fb'; g.beginPath(); g.ellipse(140, -10, 30, 16, 0, Math.PI, 0); g.fill();
      // blinklys
      const on = Math.sin(this.t * 10) > 0;
      D.rr(30, -140, 20, 12, 4, on ? '#ffb020' : '#a86a10', K, 2);
      if (on) { g.save(); g.globalCompositeOperation = 'lighter'; D.img(glowTex(D, 'rgba(255,170,40,A)', 'blink'), -10, -190, 100, 100); g.restore(); }
      g.restore();
      this.drawWheel(g, sx - 58 * s, sy - 24 * s, rot); this.drawWheel(g, sx + 48 * s, sy - 24 * s, rot);
    },
    drawRein(g, sx, sy, s, ph, pose) {
      // reinsdyr sett fra siden. pose: 'run', 'stand' (spiser) eller 'jump'
      const D = this.api.D;
      g.save(); g.translate(sx, sy); g.scale(s, s); g.lineCap = 'round'; g.lineJoin = 'round';
      const body = '#8a5a34', run = pose === 'run', bob = run ? Math.sin(ph * 2) * 3 : 0;
      g.fillStyle = 'rgba(40,40,90,.25)'; g.beginPath(); g.ellipse(0, 2, 44, 6, 0, 0, 7); g.fill();
      const leg = (x, ang) => { g.strokeStyle = K; g.lineWidth = 9; g.beginPath(); g.moveTo(x, -40 + bob); g.lineTo(x + Math.sin(ang) * 30, -40 + bob + Math.cos(ang) * 38); g.stroke(); g.strokeStyle = '#6b4226'; g.lineWidth = 5; g.stroke(); };
      const a = run ? Math.sin(ph) * .7 : pose === 'jump' ? .6 : 0;
      leg(-22, a); leg(20, -a); leg(-16, -a * .8); leg(26, a * .8);
      g.fillStyle = body; g.strokeStyle = K; g.lineWidth = 3; g.beginPath(); g.ellipse(0, -52 + bob, 36, 18, 0, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#efe4d2'; g.beginPath(); g.ellipse(2, -42 + bob, 24, 7, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(-36, -58 + bob, 6, 5, 0, 0, 7); g.fill();
      const down = pose === 'stand' ? 30 : 0;
      g.strokeStyle = K; g.lineWidth = 15; g.beginPath(); g.moveTo(26, -60 + bob); g.lineTo(40, -82 + bob + down); g.stroke(); g.strokeStyle = body; g.lineWidth = 10; g.stroke();
      g.fillStyle = '#efe4d2'; g.beginPath(); g.ellipse(32, -62 + bob, 8, 10, .4, 0, 7); g.fill();
      g.fillStyle = body; g.strokeStyle = K; g.lineWidth = 3; g.beginPath(); g.ellipse(48, -86 + bob + down, 15, 9, .3, 0, 7); g.fill(); g.stroke();
      D.circ(60, -82 + bob + down, 4, '#3a2418');
      D.circ(46, -90 + bob + down, 2, K);
      g.strokeStyle = '#d8c49a'; g.lineWidth = 3.5; const ax = 40, ay = -94 + bob + down;
      g.beginPath(); g.moveTo(ax, ay); g.quadraticCurveTo(ax - 14, ay - 18, ax - 6, ay - 34); g.moveTo(ax - 9, ay - 16); g.lineTo(ax - 20, ay - 22); g.moveTo(ax - 8, ay - 26); g.lineTo(ax + 2, ay - 32); g.moveTo(ax + 4, ay - 2); g.quadraticCurveTo(ax + 4, ay - 20, ax + 14, ay - 30); g.moveTo(ax + 7, ay - 16); g.lineTo(ax + 16, ay - 18); g.stroke();
      g.restore();
    },
    drawSlede(g, sx, sy, s, ph) {
      const D = this.api.D;
      this.drawRein(g, sx + 70 * s, sy, s, ph, 'run');
      g.save(); g.translate(sx, sy); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
      g.strokeStyle = '#5c4030'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(22, -60); g.lineTo(60, -66); g.moveTo(22, -50); g.lineTo(62, -56); g.stroke();
      g.strokeStyle = '#c8a04a'; g.lineWidth = 5; g.beginPath(); g.moveTo(-70, -4); g.lineTo(20, -4); g.quadraticCurveTo(40, -4, 34, -24); g.stroke();
      // Bestemor Rakett
      D.circ(-24, -84, 13, '#f2c29b', K, 2.5);
      g.fillStyle = '#c9ccd6'; g.beginPath(); g.arc(-26, -90, 13, Math.PI * .9, Math.PI * 2.05); g.fill(); D.circ(-38, -96, 7, '#c9ccd6', K, 2);
      g.strokeStyle = K; g.lineWidth = 2; g.beginPath(); g.arc(-17, -86, 4.5, 0, 7); g.stroke();
      D.rr(-34, -102, 20, 6, 3, '#3a3a48'); D.circ(-20, -99, 4, '#9fd8ff', K, 1.5);
      g.fillStyle = '#f08a72'; g.beginPath(); g.arc(-14, -80, 3, 0, 7); g.fill();
      g.strokeStyle = '#e0453a'; g.lineWidth = 6; g.beginPath(); g.moveTo(-30, -72); g.quadraticCurveTo(-50, -70 + Math.sin(this.t * 9) * 4, -66, -78 + Math.sin(this.t * 9 + 1) * 5); g.stroke();
      D.rr(-40, -74, 30, 30, 8, '#8e4fd6', K, 2.5);
      // sleden
      g.fillStyle = '#d92b2b'; g.strokeStyle = K; g.lineWidth = 3;
      g.beginPath(); g.moveTo(-64, -14); g.quadraticCurveTo(-74, -64, -54, -60); g.lineTo(-48, -40); g.lineTo(8, -40); g.quadraticCurveTo(26, -40, 24, -60); g.quadraticCurveTo(36, -40, 18, -14); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = '#ffcf2e'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-58, -24); g.quadraticCurveTo(-20, -32, 12, -24); g.stroke();
      g.strokeStyle = '#3e2a1e'; g.lineWidth = 3; g.beginPath(); g.moveTo(-50, -14); g.lineTo(-50, -4); g.moveTo(6, -14); g.lineTo(6, -4); g.stroke();
      g.restore();
    },
    drawEntities(g) {
      const D = this.api.D, c = this.car, list = [];
      const lane = (lf) => LANE_Y[0] + (LANE_Y[2] - LANE_Y[0]) * lf / 2, scl = (lf) => LANE_S[0] + (LANE_S[2] - LANE_S[0]) * lf / 2;
      for (const o of this.obst) list.push({ l: o.lane + (o.flee ? (o.kind === 'rein' ? -Math.min(1.5, o.flee * 3) : Math.min(1.6, o.flee * 3)) : 0), x: o.x, fn: () => {
        const f = o.flee, lf = o.lane + (f ? (o.kind === 'rein' ? -Math.min(2.4, f * 5) : Math.min(2.6, f * 5)) : 0);
        const x = this.sx(o.x + (f ? Math.min(120, f * 200) * (o.kind === 'rein' ? 1 : .2) : 0)), y = this.sy(gY(o.x)) + lane(lf), sc = scl(Math.max(-.5, lf));
        const hop = f && f < .6 ? Math.sin(f / .6 * Math.PI) * 50 : 0;
        if (o.kind === 'rein') { g.globalAlpha = f ? Math.max(0, 1 - (f - .5)) : 1; this.drawRein(g, x, y - hop, sc, this.t * 8, f ? 'jump' : 'stand'); g.globalAlpha = 1; }
        else { g.globalAlpha = o.hit ? Math.max(0, 1 - f * 3) : 1; D.img(snomannTex(D), x - 45 * sc, y - hop - 126 * sc, 90 * sc, 130 * sc); g.globalAlpha = 1; }
        if (!f && Math.abs(o.x - c.x) < 900 && o.x > c.x) D.label('📯', x, y - 160 * sc + Math.sin(this.t * 5) * 4, 22, 'rgba(255,255,255,.85)');
      } });
      for (const p of this.peps) if (!p.got) list.push({ l: p.lane, x: p.x, fn: () => {
        const x = this.sx(p.x); if (x < -40 || x > 1240) return; const y = this.sy(p.y) + LANE_Y[p.lane] + Math.sin(this.t * 3 + p.x) * 4, sc = LANE_S[p.lane];
        g.save(); g.translate(x, y); g.scale(sc, sc); g.rotate(Math.sin(this.t * 2 + p.x) * .2);
        D.img(glowTex(D, 'rgba(255,220,120,A)', 'pep'), -30, -30, 60, 60);
        g.fillStyle = '#c9813f'; g.strokeStyle = K; g.lineWidth = 2.5; g.beginPath(); g.arc(0, -10, 7, 0, 7); g.moveTo(-6, -4); g.lineTo(-14, 2); g.lineTo(-12, 6); g.lineTo(-5, 2); g.lineTo(-7, 14); g.lineTo(-2, 14); g.lineTo(0, 6); g.lineTo(2, 14); g.lineTo(7, 14); g.lineTo(5, 2); g.lineTo(12, 6); g.lineTo(14, 2); g.lineTo(6, -4); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#fff'; g.beginPath(); g.arc(-2.5, -11, 1.3, 0, 7); g.arc(2.5, -11, 1.3, 0, 7); g.fill(); g.fillStyle = '#e0453a'; g.beginPath(); g.arc(0, 2, 1.6, 0, 7); g.fill();
        g.restore();
      } });
      for (const gf of this.roadGifts) if (!gf.got) list.push({ l: gf.lane, x: gf.x, fn: () => {
        const x = this.sx(gf.x); if (x < -60 || x > 1260) return; const y = this.sy(gY(gf.x)) + LANE_Y[gf.lane], sc = LANE_S[gf.lane] * 1.3;
        D.img(glowTex(D, 'rgba(255,240,170,A)', 'gave'), x - 40, y - 76, 80, 80);
        g.save(); g.translate(x, y - 22 * sc - Math.abs(Math.sin(this.t * 3 + gf.x)) * 8); g.scale(sc, sc); D.img(giftTex(D, (gf.x / 7 | 0) % GIFT_COL.length), -20, -22, 40, 44); g.restore();
      } });
      for (const l of this.lost) list.push({ l: l.lane, x: l.x, fn: () => {
        const x = this.sx(l.x); if (x < -60 || x > 1260) return; const y = this.sy(l.y) + LANE_Y[l.lane], sc = LANE_S[l.lane];
        g.save(); g.translate(x, y); g.rotate(l.rot); g.scale(sc, sc); D.img(giftTex(D, l.col), -16, -18, 32, 35); g.restore();
      } });
      for (const b of this.bots) list.push({ l: b.laneF, x: b.x, fn: () => {
        const x = this.sx(b.x); if (x < -260 || x > 1460) return; const y = this.sy(b.y) + lane(b.laneF), sc = scl(b.laneF);
        if (b.kind === 'spark') this.drawSpark(g, x, y, sc, b.ph, b);
        else if (b.kind === 'plog') this.drawPlog(g, x, y, sc, b.x / 26, b);
        else this.drawSlede(g, x, y, sc, b.ph * .6);
        const top = b.kind === 'plog' ? 150 : 135;
        if (this.state !== 'intro') D.label(b.name, x, y - top * sc - 10, 15, 'rgba(18,23,54,.75)', '#fff');
      } });
      list.push({ l: c.laneF, x: c.x, me: 1, fn: () => {
        const x = this.sx(c.x), gy = this.sy(gY(c.x)) + lane(c.laneF), y = this.sy(c.y) + lane(c.laneF), sc = scl(c.laneF);
        if (!c.ground || c.crash > 0) { const d = Math.max(0, gy - y); g.fillStyle = `rgba(30,30,80,${Math.max(.05, .28 - d / 1200)})`; g.beginPath(); g.ellipse(x, gy + 2, 110 * sc * Math.max(.4, 1 - d / 700), 9 * sc, 0, 0, 7); g.fill(); }
        else { g.fillStyle = 'rgba(30,30,80,.28)'; g.beginPath(); g.ellipse(x, y + 2, 118 * sc, 9 * sc, 0, 0, 7); g.fill(); }
        this.drawPickup(g, x, y, c.a, sc, { rot: c.rot, bodyDy: c.bodyDy, gifts: this.gifts, wob: c.wob, bob: Math.sin(this.t * 7) * (c.ground ? Math.min(1.5, c.sp / 300) : 0) });
        if (this.state === 'race' && c.crash <= 0) { const by = y - 190 * sc + Math.sin(this.t * 6) * 3; g.fillStyle = '#ffcf2e'; g.strokeStyle = K; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 9, by - 7); g.lineTo(x + 9, by - 7); g.lineTo(x, by + 6); g.closePath(); g.fill(); g.stroke(); }
      } });
      list.sort((p, q) => p.l - q.l || p.x - q.x);
      for (const e of list) e.fn();
    },
    drawParts(g) {
      for (const p of this.parts) {
        const x = this.sx(p.x), y = this.sy(p.y) + (p.lane != null ? LANE_Y[p.lane] : 0), a = 1 - p.age / p.life;
        if (x < -20 || x > 1220) continue;
        g.globalAlpha = Math.max(0, a); g.fillStyle = p.col; g.beginPath(); g.arc(x, y, p.r * (p.smoke ? 1 + p.age * 3 : 1), 0, 7); g.fill();
      }
      g.globalAlpha = 1;
    },
    drawSnow(g, dt) {
      const vx = this.car.vx || 0;
      g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath();
      for (const f of this.flakes) {
        f.y += (30 + 40 * f.d) * dt * f.d * 1.4; f.x += (Math.sin(this.t + f.p) * 14 - vx * f.d * .9) * dt;
        if (f.y > 806) { f.y = -6; f.x = Math.random() * 1200; } if (f.x < -10) f.x += 1220; if (f.x > 1210) f.x -= 1220;
        if (this.car.boost > 0 && f.d > .9) { g.moveTo(f.x, f.y); g.rect(f.x, f.y, 26 * f.d, f.r * .7); } else { g.moveTo(f.x + f.r, f.y); g.arc(f.x, f.y, f.r, 0, 7); }
      }
      g.fill();
    },
    drawLights(g) {
      // trafikklyset ved start
      const D = this.api.D, x = this.sx(470); if (x < -100 || x > 1300) return;
      const y = this.sy(gY(470)) - 52;
      g.fillStyle = '#3a3f5c'; g.fillRect(x - 5, y - 200, 10, 202);
      D.rr(x - 26, y - 300, 52, 116, 12, '#23232f', K, 3);
      const t = this.state === 'count' ? this.countT : this.state === 'intro' ? -1 : 9;
      const on = [t >= 0 && t < 3, t >= 1 && t < 3, t >= 3];
      [['#ff3b3b', '#5a1a1a'], ['#ffcf2e', '#5a4a10'], ['#4ce05a', '#164a1c']].forEach(([c1, c0], i) => {
        const cy = y - 280 + i * 36; if (on[i]) { g.save(); g.globalCompositeOperation = 'lighter'; D.img(glowTex(D, i === 0 ? 'rgba(255,59,59,A)' : i === 1 ? 'rgba(255,207,46,A)' : 'rgba(76,224,90,A)', 'tl' + i), x - 40, cy - 40, 80, 80); g.restore(); }
        D.circ(x, cy, 13, on[i] ? c1 : c0, K, 2);
      });
      // startlinje
      const ry = this.sy(gY(470));
      for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#fff' : K; g.fillRect(x - 6, ry - 46 + i * 9.8, 12, 9.8); }
    },
    btn(x, y, w, h, txt, fn, col, size) {
      const D = this.api.D; D.rr(x, y + 6, w, h, Math.min(30, h / 2), 'rgba(0,0,0,.3)'); D.rr(x, y, w, h, Math.min(30, h / 2), col || '#7ee081', '#121736', 4); D.gloss(x + 4, y + 4, w - 8, h - 8, Math.min(26, h / 2 - 4), .5); D.text(txt, x + w / 2, y + h / 2 + 2, size || Math.min(30, h * .45), '#121736');
      this.btns.push({ x, y, w, h, fn });
    },
    drawControls(g) {
      const D = this.api.D, gas = this.held('gass'), br = this.held('brems');
      const pad = (x, y, w, h, col, on, txt, sub) => {
        D.rr(x, y + (on ? 2 : 8), w, h, 22, 'rgba(0,0,0,.35)'); const yy = y + (on ? 6 : 0);
        D.rr(x, yy, w, h, 22, col, '#121736', 4); D.gloss(x + 5, yy + 5, w - 10, h * .5, 18, .45);
        D.text(txt, x + w / 2, yy + h / 2 - (sub ? 12 : 0), sub ? 44 : 32, '#121736'); if (sub) D.text(sub, x + w / 2, yy + h / 2 + 30, 20, '#121736');
      };
      g.globalAlpha = .92;
      pad(1030, 560, 150, 220, gas ? '#b6f2b0' : '#7ee081', gas, '▶', 'GASS');
      pad(880, 640, 130, 140, br ? '#ffb3b3' : '#ff7a7a', br, '■', 'BREMS');
      pad(30, 488, 150, 150, '#9fd8ff', false, '▲', 'OPP');
      pad(30, 660, 150, 120, '#9fd8ff', false, '▼', 'NED');
      const tr = this.tutT > 0 ? .8 : 1;
      D.circ(760, 726, 54 * tr, 'rgba(0,0,0,.3)'); D.circ(760, 720, 52 * tr, '#ffcf2e', '#121736', 4); D.text('📯', 760, 708, 36); D.text('TUT', 760, 744, 20, '#121736');
      g.globalAlpha = 1;
    },
    drawHud(g) {
      const D = this.api.D, c = this.car;
      // gaver og pepperkaker
      D.rr(14, 14, 300, 62, 31, 'rgba(18,23,54,.82)');
      D.img(giftTex(this.api.D, 0), 26, 20, 40, 44); D.text(`${this.gifts.length}`, 94, 47, 34, '#fff');
      g.fillStyle = '#c9813f'; g.beginPath(); g.arc(166, 46, 16, 0, 7); g.fill(); g.strokeStyle = K; g.lineWidth = 2; g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.arc(161, 42, 2, 0, 7); g.arc(171, 42, 2, 0, 7); g.fill();
      D.text(`${this.pepN}`, 216, 47, 34, '#fff');
      // hvor langt det er igjen, og hvor de andre er
      const bx = 360, bw = 480, by = 44;
      D.rr(bx - 14, 18, bw + 28, 52, 26, 'rgba(18,23,54,.82)');
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + bw, by); g.stroke(); g.lineCap = 'butt';
      MG.emo(g, '🏁', bx + bw, by - 2, 28);
      const px = x => bx + Math.max(0, Math.min(1, x / FIN)) * bw;
      for (const b of this.bots) D.circ(px(b.x), by, 11, b.col, '#fff', 3);
      D.circ(px(c.x), by, 14, '#e2382a', '#ffcf2e', 4);
      // plass
      if (this.state !== 'intro') {
        const place = this.state === 'fin' ? this.place : 1 + this.bots.filter(b => b.x > c.x).length;
        D.rr(1036, 14, 150, 62, 31, place === 1 ? '#ffcf2e' : 'rgba(18,23,54,.82)'); D.text(`${place}. PLASS`, 1111, 46, 26, place === 1 ? '#121736' : '#fff');
      }
    },
    draw(g) {
      const D = this.api.D, now = performance.now(), dt = Math.min(.05, (now - (this.lastDraw || now)) / 1000); this.lastDraw = now;
      this.btns = [];
      this.drawBg(g);
      const pts = this.roadPts();
      this.drawRoadBack(g, pts);
      this.drawProps(g);
      for (const x of BOOST) this.drawArch(g, x, false);
      this.drawArch(g, FIN, false, 'mal');
      this.drawRoad(g, pts);
      this.drawLights(g);
      this.drawFonn(g);
      this.drawEntities(g);
      this.drawParts(g);
      for (const x of BOOST) this.drawArch(g, x, true);
      this.drawArch(g, FIN, true, 'mal');
      this.drawGround(g, pts);
      // fyrverkeri
      for (const f of this.fw) {
        if (f.t < f.boom) { g.fillStyle = '#fff6c8'; g.beginPath(); g.arc(f.x, f.y, 3, 0, 7); g.fill(); }
        else { const a = Math.max(0, 1 - (f.t - f.boom) / 1.4); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = f.col; g.globalAlpha = a; for (const s of f.sp) { g.beginPath(); g.arc(s.x, s.y, 3, 0, 7); g.fill(); } g.restore(); }
      }
      this.drawSnow(g, dt);
      if (this.ring) { const r = this.ring, a = 1 - r.t / .6; g.strokeStyle = `rgba(255,207,46,${a})`; g.lineWidth = 6; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(this.sx(r.x), this.sy(r.y), 30 + r.t * 260 + k * 30, -.7, .7); g.stroke(); } }
      // fartsstriper ved turbo
      if (this.car.boost > 0 && !LETT()) { g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 3; for (let i = 0; i < 14; i++) { const y = 100 + ((i * 97 + this.t * 900) % 600), x = (i * 211 + this.t * 2400) % 1300 - 100; g.beginPath(); g.moveTo(1200 - x, y); g.lineTo(1200 - x + 120, y); g.stroke(); } }
      D.vignette(.25);
      if (this.state === 'intro') return this.drawIntro(g);
      this.drawHud(g);
      if (this.state === 'race' || this.state === 'count') this.drawControls(g);
      if (this.state === 'count') { const n = 3 - Math.floor(this.countT); D.label(n > 0 ? String(n) : 'KJØR!', 600, 250, 90, n > 0 ? '#e0457b' : '#3e9a41', '#fff'); D.label('GJØR KLAR GASSEN!', 600, 340, 26, 'rgba(18,23,54,.8)', '#fff'); }
      if (this.flash) D.label(this.flash.txt, 600, 180, 34, this.flash.col, this.flash.col === '#ffcf2e' ? '#121736' : '#fff');
      if (this.state === 'race' && this.raceT < 6 && !this.hints.start) D.label('HOLD INNE GASS ▶  ·  BYTT FIL ▲▼', 600, 250, 24, 'rgba(18,23,54,.8)', '#fff');
    },
    drawIntro(g) {
      const D = this.api.D;
      g.fillStyle = 'rgba(18,23,54,.45)'; g.fillRect(0, 0, 1200, 800);
      D.rr(170, 70, 860, 560, 34, 'rgba(255,255,255,.95)', '#121736', 5);
      D.text('🎁 GAVELØPET 🎁', 600, 130, 56, '#e0453a');
      D.text('KJØR GAVENE GJENNOM MAIHAUGEN', 600, 190, 28, '#121736');
      D.text('OG NED TIL MÅLET I OL-BAKKEN!', 600, 228, 28, '#121736');
      const row = (y, icon, txt) => { D.text(icon, 290, y, 40); D.text(txt, 330, y, 24, '#121736', 'left'); };
      row(300, '▶', 'GASS  ·  ■ BREMS  ·  I LUFTA VIPPER DE BILEN');
      row(350, '▲', 'OG ▼ BYTTER FIL. KJØR FORBI DE ANDRE!');
      row(400, '🎁', 'LAND PÅ HJULENE, SÅ GAVENE BLIR LIGGENDE');
      row(450, '📯', 'TUT FÅR SNØMENN OG REINSDYR TIL Å FLYTTE SEG');
      row(500, '🧊', 'PASS DEG FOR IS OG SNØFONNER');
      this.btn(430, 540, 340, 76, 'KJØR! 🏁', () => this.go(), '#7ee081', 34);
      const sx = 900, sy = 540;
      D.circ(sx + 38, sy + 38, 34, '#9fd8ff', '#121736', 4); D.text('🔊', sx + 38, sy + 38, 30);
      this.btns.push({ x: sx, y: sy, w: 76, h: 76, fn: () => this.api.say('Gaveløpet! Kjør gavene gjennom Maihaugen og ned til målet i OL-bakken. Hold inne gass for å kjøre. Pilene opp og ned bytter fil. Land pent på hjulene, så gavene blir liggende. Trykk tut hvis en snømann eller et reinsdyr står i veien.') });
      if (this.api.bestBadge) this.api.bestBadge(600, 660, 0);
    }
  };
})();
