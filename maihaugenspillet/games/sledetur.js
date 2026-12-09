// Sledeturen (julespillet, Bjørnstad): Nils låner en slede og kjører ned fjellsida til Maihaugen en kveld med nordlys.
// Man ser fra sleden, over ryggen på to reinsdyr, rett fram nedover løypa. Styr unna trær, snømenn og steiner, og hopp over kløftene.
// Steiner kan også hoppes over. Gaver og julegodteri (polkagris, pepperkake og marsipangris) gir ett poeng hver.
// Godteri gir superfart i 2 sekunder (cirka 50 prosent raskere), og da tåler sleden alt.
// Hopp: trykker man HOPP opptil et halvt sekund før en kløft, hopper sleden selv i riktig øyeblikk. Er man i lufta når kløfta
// kommer, varer hoppet til sleden er over. Et hopp som så vidt når kanten på andre siden, går bra.
// Det er ett hinder per rad, og en kløft cirka hver tiende rad (4 til 6 per tur, minst 150 meter mellom).
// Lenger ned blir kløftene lengre og hindringene står tettere. Spillet blir også litt raskere og tettere for hver stjerne.
// Man kan kræsje tre ganger: sleden starter igjen der man kræsjet. Fjerde kræsj avslutter turen.
// Poeng: gaver og godteri (flest er best). Et kræsj koster opptil 3 poeng.
// Alle figurene tegnes én gang i høy oppløsning når spillet starter, og gjenbrukes som bilder, så iPaden ikke blir treg.
(() => {
  const HOR = 250, F = 720, CAMH = 2.4, SLOPE = 0.13, SEG = 2, HW = 4.2, PZ = 7;
  const JT = 0.9, JH = 1.7, LANES = [-0.62, 0, 0.62], BOOST_T = 2, BOOST_F = 1.5;
  // kollisjonsfelt (i løypebredder fra midten): 60 prosent av halve bredden på figuren som tegnes, pluss litt for sleden
  const SLED = 0.08, HIT = { gran: 0.6 * 0.35 + SLED, stein: 0.6 * 0.19 + SLED, snomann: 0.6 * 0.12 + SLED };
  const K = '#1d2547';
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const lett = () => document.body.classList.contains('lett');
  const hash = i => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  // høyde og sving langs løypa (meter). Høyden går alltid nedover, med små kuler.
  const elev = z => -SLOPE * z + 1.6 * Math.sin(z / 38) + 0.8 * Math.sin(z / 17 + 2);
  const cx = z => 9 * Math.sin(z / 70) + 5 * Math.sin(z / 29 + 1);
  const GIFT = [['#e0453a', '#ffcf2e'], ['#2f6fd6', '#fff'], ['#3e9a41', '#e0453a'], ['#8e4fd6', '#ffcf2e'], ['#ffcf2e', '#e0453a']];
  const CANDY = ['polkagris', 'pepperkake', 'marsipan'];
  const SCARF = ['#e0453a', '#2f6fd6', '#3e9a41', '#8e4fd6'];
  const per = (W, R, terms) => { const ph = terms.map(() => R() * 6.283); return x => terms.reduce((s, [k, a], i) => s + a * Math.sin(2 * Math.PI * k * x / W + ph[i]), 0); };

  // ---------- figurer, tegnet én gang ----------
  const T = {};
  function granTex(D, v) {
    return D.tex('sl-gran' + v, 240, 340, (c, W, H, R) => {
      for (let i = 0; i < v * 7; i++) R();
      const tiers = 3 + (v % 2), cxm = 120 + (R() - .5) * 8, lean = (R() - .5) * .06, fat = .85 + R() * .3;
      c.lineJoin = 'round'; c.lineCap = 'round';
      c.fillStyle = 'rgba(30,40,90,.28)'; c.beginPath(); c.ellipse(120, 330, 90 * fat, 9, 0, 0, 7); c.fill();
      c.fillStyle = '#5a3a22'; c.strokeStyle = K; c.lineWidth = 3; c.beginPath(); c.roundRect(110, 284, 20, 46, 4); c.fill(); c.stroke();
      const topY = 18, botY = 296, th = (botY - topY) / (tiers - .35);
      for (let i = 0; i < tiers; i++) {
        const y0 = topY + i * th * .82, y1 = y0 + th * 1.12, w = (34 + i * 74 / tiers * 1.6) * fat * (.92 + R() * .16), ax = cxm + (i - tiers / 2) * lean * 60;
        const path = new Path2D();
        path.moveTo(ax, y0);
        path.quadraticCurveTo(ax - w * .45, y0 + th * .5, ax - w, y1);
        const sc = 4;
        for (let k = 0; k < sc; k++) { const x1 = ax - w + (2 * w) * (k + .5) / sc, x2 = ax - w + (2 * w) * (k + 1) / sc; path.quadraticCurveTo(x1, y1 + 14 + R() * 6, x2, y1 + (k === sc - 1 ? 0 : 2)); }
        path.quadraticCurveTo(ax + w * .45, y0 + th * .5, ax, y0); path.closePath();
        c.fillStyle = i % 2 ? '#1f5243' : '#256150'; c.fill(path);
        // skyggeside til høyre, lys side til venstre (månen)
        c.save(); c.clip(path);
        const gr = c.createLinearGradient(ax - w, 0, ax + w, 0); gr.addColorStop(0, 'rgba(160,210,220,.35)'); gr.addColorStop(.45, 'rgba(0,0,0,0)'); gr.addColorStop(.55, 'rgba(10,20,50,.15)'); gr.addColorStop(1, 'rgba(10,20,50,.45)');
        c.fillStyle = gr; c.fillRect(ax - w - 4, y0, w * 2 + 8, y1 - y0 + 30);
        for (let k = 0; k < 14; k++) { c.strokeStyle = 'rgba(10,30,30,.35)'; c.lineWidth = 2; const px = ax + (R() - .5) * w * 1.6, py = y0 + 20 + R() * (y1 - y0); c.beginPath(); c.moveTo(px, py); c.lineTo(px + (px < ax ? -8 : 8), py + 10); c.stroke(); }
        c.restore();
        c.strokeStyle = K; c.lineWidth = 3; c.stroke(path);
        // snøpute på greinene
        const sp = new Path2D(), sw = w * .82;
        sp.moveTo(ax, y0 + 2); sp.quadraticCurveTo(ax - sw * .5, y0 + th * .45, ax - sw, y1 - th * .22);
        for (let k = 0; k < 5; k++) { const x1 = ax - sw + 2 * sw * (k + .5) / 5, x2 = ax - sw + 2 * sw * (k + 1) / 5; sp.quadraticCurveTo(x1, y1 - th * .22 + 12 + R() * 8 - Math.abs(k - 2) * 2, x2, y1 - th * .25 - (k === 4 ? 0 : R() * 4)); }
        sp.quadraticCurveTo(ax + sw * .5, y0 + th * .45, ax, y0 + 2); sp.closePath();
        c.fillStyle = '#f4f6ff'; c.fill(sp);
        c.save(); c.clip(sp); c.fillStyle = 'rgba(150,160,220,.45)'; c.fillRect(ax, y0, w * 2, th * 2); c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.ellipse(ax - sw * .45, y1 - th * .5, sw * .3, 5, -.5, 0, 7); c.fill(); c.restore();
        c.strokeStyle = 'rgba(29,37,71,.6)'; c.lineWidth = 2; c.stroke(sp);
      }
      // snø på toppen
      c.fillStyle = '#f4f6ff'; c.strokeStyle = K; c.lineWidth = 2.5; c.beginPath(); c.ellipse(cxm, topY + 4, 9, 7, 0, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#eef1fb'; c.beginPath(); c.ellipse(120, 326, 84 * fat, 10, 0, 0, 7); c.fill();
    });
  }
  function snomannTex(D, v) {
    return D.tex('sl-snomann' + v, 200, 260, (c, W, H, R) => {
      const scarf = SCARF[v % SCARF.length], hat = SCARF[(v + 2) % SCARF.length];
      c.lineJoin = 'round'; c.lineCap = 'round';
      c.fillStyle = 'rgba(30,40,90,.28)'; c.beginPath(); c.ellipse(100, 250, 66, 9, 0, 0, 7); c.fill();
      // pinnearmer bak kroppen
      c.strokeStyle = '#5a3a22'; c.lineWidth = 6;
      c.beginPath(); c.moveTo(70, 140); c.lineTo(20, 104); c.moveTo(34, 114); c.lineTo(22, 92); c.moveTo(34, 114); c.lineTo(14, 120); c.stroke();
      c.beginPath(); c.moveTo(130, 140); c.lineTo(182, 112); c.moveTo(166, 121); c.lineTo(180, 100); c.moveTo(166, 121); c.lineTo(188, 126); c.stroke();
      const ball = (x, y, r) => {
        const gr = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.7, '#e6eaf8'); gr.addColorStop(1, '#b9c1e3');
        c.fillStyle = gr; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.strokeStyle = K; c.lineWidth = 3.5; c.stroke();
      };
      ball(100, 205, 46); ball(100, 138, 35); ball(100, 82, 27);
      // kullknapper
      c.fillStyle = '#23232f'; for (const y of [120, 140, 160, 192, 214]) { c.beginPath(); c.arc(100, y, 4.5, 0, 7); c.fill(); }
      // øyne, munn og gulrotnese
      c.beginPath(); c.arc(91, 76, 4, 0, 7); c.arc(110, 76, 4, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(89.5, 74.5, 1.4, 0, 7); c.arc(108.5, 74.5, 1.4, 0, 7); c.fill();
      c.fillStyle = '#23232f'; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(90 + k * 5, 96 + Math.sin(k / 4 * Math.PI) * 4, 2, 0, 7); c.fill(); }
      c.fillStyle = '#ff8a1e'; c.strokeStyle = K; c.lineWidth = 2.5; c.beginPath(); c.moveTo(100, 82); c.lineTo(136, 88); c.lineTo(100, 91); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(160,70,0,.6)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(112, 84); c.lineTo(112, 89); c.moveTo(122, 86); c.lineTo(122, 89); c.stroke();
      // skjerf
      c.fillStyle = scarf; c.strokeStyle = K; c.lineWidth = 3;
      c.beginPath(); c.moveTo(72, 104); c.quadraticCurveTo(100, 118, 128, 104); c.lineTo(130, 116); c.quadraticCurveTo(100, 130, 70, 116); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(112, 114); c.lineTo(122, 152); c.lineTo(108, 154); c.lineTo(102, 118); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(110, 132, 10, 4); c.fillRect(112, 142, 9, 4);
      // lue med dusk
      c.fillStyle = hat; c.beginPath(); c.moveTo(76, 64); c.quadraticCurveTo(78, 26, 100, 22); c.quadraticCurveTo(124, 24, 126, 64); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.35)'; for (let k = 0; k < 4; k++) c.fillRect(82 + k * 10, 34, 4, 26);
      c.fillStyle = '#f4f1ea'; c.beginPath(); c.roundRect(72, 56, 58, 14, 6); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(29,37,71,.35)'; c.lineWidth = 2; for (let k = 0; k < 7; k++) { c.beginPath(); c.moveTo(77 + k * 8, 58); c.lineTo(77 + k * 8, 68); c.stroke(); }
      c.fillStyle = '#f4f1ea'; c.strokeStyle = K; c.lineWidth = 3; c.beginPath(); c.arc(100, 20, 11, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#eef1fb'; c.beginPath(); c.ellipse(100, 248, 60, 9, 0, 0, 7); c.fill();
    });
  }
  function steinTex(D, v) {
    return D.tex('sl-stein' + v, 220, 140, (c, W, H, R) => {
      for (let i = 0; i < v * 5; i++) R();
      c.lineJoin = 'round';
      c.fillStyle = 'rgba(30,40,90,.28)'; c.beginPath(); c.ellipse(110, 130, 100, 10, 0, 0, 7); c.fill();
      const pts = []; for (let k = 0; k <= 10; k++) { const a = Math.PI + k / 10 * Math.PI, r = .8 + R() * .25; pts.push([110 + Math.cos(a) * 96 * r, 128 + Math.sin(a) * 100 * r * (.9 + v * .05)]); }
      const p = new Path2D(); p.moveTo(10, 128); for (const [x, y] of pts) p.lineTo(x, Math.min(128, y)); p.lineTo(210, 128); p.closePath();
      const gr = c.createLinearGradient(0, 20, 0, 128); gr.addColorStop(0, '#9aa3bd'); gr.addColorStop(1, '#5d6582'); c.fillStyle = gr; c.fill(p);
      c.save(); c.clip(p); c.fillStyle = 'rgba(20,25,60,.28)'; c.beginPath(); c.moveTo(130, 0); c.lineTo(220, 0); c.lineTo(220, 140); c.lineTo(110, 140); c.closePath(); c.fill();
      // mørk sprekk
      c.strokeStyle = '#2a2f4a'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(96, 64); c.lineTo(108, 84); c.lineTo(98, 100); c.lineTo(112, 126); c.moveTo(108, 84); c.lineTo(126, 92); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(99, 64); c.lineTo(111, 84); c.stroke();
      // snøhette
      c.fillStyle = '#f4f6ff'; c.beginPath(); c.moveTo(0, 70); for (let x = 0; x <= 220; x += 22) c.lineTo(x, 46 + Math.sin(x * .09 + v) * 6 + (x % 44 ? 14 : 4) + R() * 6); c.lineTo(220, 0); c.lineTo(0, 0); c.closePath(); c.fill();
      c.fillStyle = 'rgba(150,160,220,.45)'; c.fillRect(120, 0, 100, 80);
      c.restore();
      c.strokeStyle = K; c.lineWidth = 3.5; c.stroke(p);
      c.fillStyle = '#eef1fb'; c.beginPath(); c.ellipse(110, 129, 104, 7, 0, 0, 7); c.fill();
    });
  }
  function itemTex(D, k, col) {
    return D.tex('sl-item' + k + (col ? col[0] : ''), 120, 130, (c) => {
      c.lineJoin = 'round'; c.lineCap = 'round';
      const gl = c.createRadialGradient(60, 66, 4, 60, 66, 60); gl.addColorStop(0, 'rgba(255,240,170,.55)'); gl.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = gl; c.fillRect(0, 0, 120, 130);
      c.strokeStyle = K; c.lineWidth = 3.5;
      if (k === 'gave') {
        c.fillStyle = col[0]; c.beginPath(); c.roundRect(26, 46, 68, 62, 6); c.fill(); c.stroke();
        c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(74, 48, 18, 58);
        c.fillStyle = col[1]; c.fillRect(53, 47, 14, 60); c.fillRect(27, 68, 66, 13);
        c.fillStyle = col[1]; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(60, 46); c.bezierCurveTo(60 + s * 8, 20, 60 + s * 34, 20, 60 + s * 26, 44); c.closePath(); c.fill(); c.stroke(); }
        c.beginPath(); c.arc(60, 44, 7, 0, 7); c.fill(); c.stroke();
        c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(30, 50, 20, 6);
      } else if (k === 'polkagris') {
        // stripete polkagris-stang med krok
        c.save(); c.translate(60, 70); c.rotate(-.35);
        const p = new Path2D(); p.moveTo(-9, 48); p.lineTo(-9, -24); p.arc(9, -24, 18, Math.PI, 0); p.lineTo(27, -14); p.lineTo(17, -14); p.lineTo(17, -24); p.arc(9, -24, 8, 0, Math.PI, true); p.lineTo(1, 48); p.closePath();
        c.fillStyle = '#fff'; c.fill(p); c.save(); c.clip(p); c.fillStyle = '#e0453a'; for (let i = -6; i < 8; i++) { c.beginPath(); c.moveTo(-40, i * 14); c.lineTo(40, i * 14 - 26); c.lineTo(40, i * 14 - 20); c.lineTo(-40, i * 14 + 6); c.closePath(); c.fill(); } c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(-7, -20, 3, 64); c.restore();
        c.stroke(p); c.restore();
      } else if (k === 'pepperkake') {
        // hjerteformet pepperkake med glasur
        const p = new Path2D(); p.moveTo(60, 108); p.bezierCurveTo(14, 80, 12, 40, 38, 32); p.bezierCurveTo(52, 28, 60, 40, 60, 46); p.bezierCurveTo(60, 40, 68, 28, 82, 32); p.bezierCurveTo(108, 40, 106, 80, 60, 108); p.closePath();
        const gr = c.createLinearGradient(0, 30, 0, 108); gr.addColorStop(0, '#d48a46'); gr.addColorStop(1, '#a35d26'); c.fillStyle = gr; c.fill(p); c.stroke(p);
        c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(60, 98); c.bezierCurveTo(26, 76, 24, 48, 40, 42); c.bezierCurveTo(50, 39, 56, 46, 60, 54); c.bezierCurveTo(64, 46, 70, 39, 80, 42); c.bezierCurveTo(96, 48, 94, 76, 60, 98); c.stroke();
        c.fillStyle = '#e0453a'; c.beginPath(); c.arc(60, 70, 6, 0, 7); c.fill(); c.fillStyle = '#3e9a41'; c.beginPath(); c.arc(46, 58, 4, 0, 7); c.arc(74, 58, 4, 0, 7); c.fill();
      } else if (k === 'marsipan') {
        // rosa marsipangris med rød sløyfe
        const gr = c.createRadialGradient(50, 62, 6, 60, 74, 44); gr.addColorStop(0, '#ffd4e2'); gr.addColorStop(1, '#f08bb0');
        c.fillStyle = gr; c.beginPath(); c.ellipse(60, 76, 40, 30, 0, 0, 7); c.fill(); c.stroke();
        c.fillStyle = '#f7a6c2'; for (const x of [40, 74]) { c.beginPath(); c.roundRect(x, 98, 12, 12, 4); c.fill(); c.stroke(); }
        c.beginPath(); c.moveTo(38, 52); c.lineTo(34, 34); c.lineTo(52, 46); c.closePath(); c.fill(); c.stroke();
        c.beginPath(); c.moveTo(72, 46); c.lineTo(88, 34); c.lineTo(84, 52); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = '#f7a6c2'; c.beginPath(); c.ellipse(60, 84, 14, 10, 0, 0, 7); c.fill(); c.stroke();
        c.fillStyle = '#b5486e'; c.beginPath(); c.arc(55, 84, 2.6, 0, 7); c.arc(65, 84, 2.6, 0, 7); c.fill();
        c.fillStyle = '#3a2418'; c.beginPath(); c.arc(48, 66, 4, 0, 7); c.arc(72, 66, 4, 0, 7); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.arc(47, 65, 1.4, 0, 7); c.arc(71, 65, 1.4, 0, 7); c.fill();
        c.fillStyle = '#e0453a'; c.strokeStyle = K; c.lineWidth = 2.5; c.beginPath(); c.moveTo(60, 54); c.lineTo(44, 46); c.lineTo(46, 62); c.closePath(); c.moveTo(60, 54); c.lineTo(76, 46); c.lineTo(74, 62); c.closePath(); c.fill(); c.stroke();
        c.beginPath(); c.arc(60, 54, 5, 0, 7); c.fill(); c.stroke();
        c.strokeStyle = K; c.lineWidth = 3; c.beginPath(); c.moveTo(100, 76); c.quadraticCurveTo(110, 66, 104, 60); c.stroke();
      }
    });
  }
  // reinsdyr sett bakfra: kropp med seletøy, og hode med gevir (beina tegnes for seg, så de kan gå)
  function reinBodyTex(D) {
    return D.tex('sl-reinbody', 180, 170, (c) => {
      c.lineJoin = 'round'; c.lineCap = 'round';
      const gr = c.createRadialGradient(80, 70, 10, 90, 100, 90); gr.addColorStop(0, '#a9764a'); gr.addColorStop(1, '#6e4426');
      c.fillStyle = gr; c.strokeStyle = K; c.lineWidth = 4;
      c.beginPath(); c.moveTo(40, 150); c.bezierCurveTo(20, 110, 36, 40, 90, 34); c.bezierCurveTo(144, 40, 160, 110, 140, 150); c.quadraticCurveTo(90, 166, 40, 150); c.closePath(); c.fill(); c.stroke();
      // lys bakpart og hale
      c.fillStyle = '#efe4d2'; c.beginPath(); c.ellipse(90, 118, 34, 30, 0, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.strokeStyle = 'rgba(29,37,71,.5)'; c.lineWidth = 2; c.beginPath(); c.ellipse(90, 98, 11, 15, 0, 0, 7); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(29,37,71,.4)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(90, 116); c.lineTo(90, 150); c.stroke();
      // seletøy med bjeller
      c.strokeStyle = K; c.lineWidth = 3; c.fillStyle = '#c0392b';
      c.beginPath(); c.moveTo(26, 82); c.quadraticCurveTo(90, 60, 154, 82); c.lineTo(152, 96); c.quadraticCurveTo(90, 74, 28, 96); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#ffcf2e'; for (let k = 0; k < 5; k++) { const x = 42 + k * 24, y = 80 - Math.sin(k / 4 * Math.PI) * 9; c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill(); }
      c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(64, 56, 22, 10, -.4, 0, 7); c.fill();
    });
  }
  function reinHeadTex(D) {
    return D.tex('sl-reinhead', 180, 150, (c) => {
      c.lineJoin = 'round'; c.lineCap = 'round';
      // gevir
      const antler = s => { c.strokeStyle = K; c.lineWidth = 9; const p = () => { c.beginPath(); c.moveTo(90 + s * 16, 92); c.quadraticCurveTo(90 + s * 40, 60, 90 + s * 70, 30); c.moveTo(90 + s * 34, 70); c.lineTo(90 + s * 30, 40); c.moveTo(90 + s * 52, 52); c.lineTo(90 + s * 76, 52); c.moveTo(90 + s * 62, 40); c.lineTo(90 + s * 58, 14); c.stroke(); }; p(); c.strokeStyle = '#e2cfa0'; c.lineWidth = 5; p(); };
      antler(-1); antler(1);
      // ører
      c.fillStyle = '#8a5a34'; c.strokeStyle = K; c.lineWidth = 3;
      for (const s of [-1, 1]) { c.beginPath(); c.ellipse(90 + s * 32, 106, 16, 8, s * .5, 0, 7); c.fill(); c.stroke(); }
      // bakhodet
      const gr = c.createRadialGradient(84, 100, 4, 90, 112, 30); gr.addColorStop(0, '#a9764a'); gr.addColorStop(1, '#6e4426');
      c.fillStyle = gr; c.beginPath(); c.ellipse(90, 114, 24, 26, 0, 0, 7); c.fill(); c.stroke();
      c.fillStyle = '#efe4d2'; c.beginPath(); c.ellipse(90, 132, 14, 8, 0, 0, 7); c.fill();
    });
  }

  // ---------- bakgrunnen ----------
  function skyTex(D) {
    return D.tex('sl-sky', 8, 420, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0a1034'); gr.addColorStop(.35, '#16215a'); gr.addColorStop(.55, '#2a3a7e'); gr.addColorStop(.62, '#4b4f98'); gr.addColorStop(.68, '#8a6aa8'); gr.addColorStop(1, '#3a4a86'); c.fillStyle = gr; c.fillRect(0, 0, W, H); });
  }
  function starTex(D) {
    return D.tex('sl-stars', 1800, 240, (c, W, H, R) => {
      for (let i = 0; i < 300; i++) { const x = R() * W, y = R() * H, a = (1 - y / H * .8) * (.4 + R() * .6), r = R() < .07 ? 1.9 : .5 + R() * .9; c.fillStyle = `rgba(255,255,255,${a})`; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); if (r > 1.6) { c.strokeStyle = `rgba(255,255,255,${a * .5})`; c.lineWidth = 1; c.beginPath(); c.moveTo(x - 6, y); c.lineTo(x + 6, y); c.moveTo(x, y - 6); c.lineTo(x, y + 6); c.stroke(); } }
    });
  }
  function auroraStrip(D) {
    return D.tex('sl-aurora', 16, 200, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(120,255,190,0)'); gr.addColorStop(.55, 'rgba(120,255,190,.6)'); gr.addColorStop(.8, 'rgba(170,130,255,.28)'); gr.addColorStop(1, 'rgba(170,130,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, W, H); });
  }
  function mtnTex(D) {
    return D.tex('sl-mtn', 2400, 190, (c, W, H, R) => {
      const f = per(W, R, [[3, 34], [5, 24], [8, 14], [15, 8], [27, 4]]), top = x => 96 - f(x);
      c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 8) c.lineTo(x, top(x)); c.lineTo(W, H); c.closePath();
      const gr = c.createLinearGradient(0, 20, 0, H); gr.addColorStop(0, '#d9dcf6'); gr.addColorStop(.3, '#8f95c8'); gr.addColorStop(.7, '#4c5490'); gr.addColorStop(1, '#3a4280'); c.fillStyle = gr; c.fill();
      // skygge i fjellsidene som vender bort fra månen
      c.fillStyle = 'rgba(20,25,70,.28)'; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 8) c.lineTo(x, top(x) + Math.max(0, f(x) - f(x - 40)) * 2.5 + 6); c.lineTo(W, H); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(230,240,255,.8)'; c.lineWidth = 2; c.beginPath(); for (let x = 0; x <= W; x += 8) x ? c.lineTo(x, top(x)) : c.moveTo(x, top(x)); c.stroke();
    });
  }
  function hillTex(D) {
    return D.tex('sl-hill', 2400, 150, (c, W, H, R) => {
      const f = per(W, R, [[4, 16], [7, 10], [13, 6]]), top = x => 60 - f(x);
      c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 6) c.lineTo(x, top(x)); c.lineTo(W, H); c.closePath();
      const gr = c.createLinearGradient(0, 30, 0, H); gr.addColorStop(0, '#7c83bf'); gr.addColorStop(1, '#4a5292'); c.fillStyle = gr; c.fill();
      for (let x = 0; x < W; x += 7 + R() * 7) { const y = top(x) + 6 + R() * 50, h = 16 + R() * 22; c.fillStyle = R() < .5 ? '#232c62' : '#2b356c'; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x - h * .33, y); c.lineTo(x + h * .33, y); c.closePath(); c.fill(); c.fillStyle = 'rgba(220,225,255,.5)'; c.beginPath(); c.moveTo(x, y - h); c.lineTo(x - h * .15, y - h * .55); c.lineTo(x + h * .05, y - h * .6); c.closePath(); c.fill(); }
    });
  }
  function valleyTex(D) {
    return D.tex('sl-valley', 2400, 170, (c, W, H, R) => {
      const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#8d93cc'); gr.addColorStop(1, '#c3c8ea'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
      // Mjøsa med månelys
      const lake = c.createLinearGradient(0, 18, 0, 60); lake.addColorStop(0, '#2c3874'); lake.addColorStop(1, '#4a5aa0'); c.fillStyle = lake;
      c.beginPath(); c.moveTo(0, 30); for (let x = 0; x <= W; x += 40) c.lineTo(x, 26 + Math.sin(x * .004) * 6); for (let x = W; x >= 0; x -= 40) c.lineTo(x, 56 + Math.sin(x * .003 + 1) * 8); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,250,220,.5)'; for (let i = 0; i < 40; i++) c.fillRect(1650 + (R() - .5) * 80, 30 + R() * 24, 10 + R() * 30, 1.5);
      // lys fra gårder og bygder
      for (let i = 0; i < 140; i++) { const x = R() * W, y = 62 + R() * 100; const g2 = c.createRadialGradient(x, y, 0, x, y, 6); g2.addColorStop(0, 'rgba(255,210,120,.95)'); g2.addColorStop(1, 'rgba(255,210,120,0)'); c.fillStyle = g2; c.fillRect(x - 6, y - 6, 12, 12); }
      for (let i = 0; i < 90; i++) { const x = R() * W, y = 66 + R() * 100; c.fillStyle = 'rgba(40,50,100,.5)'; c.beginPath(); c.moveTo(x, y - 10); c.lineTo(x - 4, y + 2); c.lineTo(x + 4, y + 2); c.fill(); }
    });
  }
  function husTex(D) {
    return D.tex('sl-hus', 2400, 130, (c, W, H, R) => {
      const BASE = 120;
      const glow = (x, y, r) => { const gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(255,200,110,.7)'); gr.addColorStop(1, 'rgba(255,200,110,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, r * 2, r * 2); };
      for (let x = 40; x < W - 140;) {
        const w = 60 + R() * 70, h = 34 + R() * 26, top = BASE - h, rh = w * .32;
        c.fillStyle = R() < .5 ? '#5a3a2a' : '#4a3024'; c.fillRect(x, top, w, h);
        c.strokeStyle = 'rgba(20,10,5,.4)'; c.lineWidth = 1.2; for (let y = top + 5; y < BASE; y += 6) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + w, y); c.stroke(); }
        c.fillStyle = '#eef0fb'; c.beginPath(); c.moveTo(x - 8, top + 3); c.lineTo(x + w / 2, top - rh); c.lineTo(x + w + 8, top + 3); c.closePath(); c.fill();
        c.fillStyle = 'rgba(140,150,210,.5)'; c.beginPath(); c.moveTo(x + w / 2, top - rh); c.lineTo(x + w + 8, top + 3); c.lineTo(x + w / 2, top + 3); c.closePath(); c.fill();
        const n = Math.max(1, Math.floor(w / 30)); for (let i = 0; i < n; i++) { const wx = x + (i + .5) * w / n - 5, wy = top + h * .35; glow(wx + 5, wy + 5, 16); c.fillStyle = '#ffd98a'; c.fillRect(wx, wy, 10, 10); c.strokeStyle = '#3a2418'; c.lineWidth = 1.5; c.strokeRect(wx, wy, 10, 10); }
        x += w + 30 + R() * 50;
      }
      c.fillStyle = '#d6daf2'; c.fillRect(0, BASE, W, H - BASE);
    });
  }
  function sparkleTex(D) {
    return D.tex('sl-glimt', 24, 24, (c) => { const gr = c.createRadialGradient(12, 12, 0, 12, 12, 12); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.3, 'rgba(220,235,255,.6)'); gr.addColorStop(1, 'rgba(220,235,255,0)'); c.fillStyle = gr; c.fillRect(0, 0, 24, 24); c.fillStyle = '#fff'; c.fillRect(11, 0, 2, 24); c.fillRect(0, 11, 24, 2); });
  }

  MG.games.sledetur = {
    snow: true, title: 'Sledeturen', noAutoFx: true,
    init(api) {
      const lv = this.lvl = api.level();
      this.V = [20, 21.5, 23, 24.5][lv];
      this.LEN = Math.round(this.V * 59.4);
      this.t = 0; this.state = 'intro'; this.camZ = 0; this.speed = 0; this.px = 0; this.vx = 0;
      this.jumpT = -1; this.jumpH = 0; this.jumpQ = false; this.jumpZ = 0; this.points = 0; this.crashes = 0; this.time = 0; this.inv = 0; this.ct = 0; this.boost = 0;
      this.flash = null; this.shake = 0; this.white = 0; this.keys = {}; this.ptr = {}; this.hintHole = 0; this.legPh = 0; this.sprays = [];
      this.build();
      this.prerender();
      api.dialog(`<div class="row2 sayrow"><h3>SLEDETUREN 🛷</h3></div><p>NILS KJØRER SLEDE NED FJELLET TIL MAIHAUGEN.<br>🎁 GAVER OG 🍬 GODTERI GIR POENG. SAMLE FLEST MULIG!<br>🍭 GODTERI GIR SUPERFART. DA TÅLER SLEDEN ALT!<br>◀ ▶ STYR UNNA TRÆR, SNØMENN OG STEINER.<br>⬆ HOPP OVER KLØFTENE. TRYKK LITT FØR, SÅ HOPPER SLEDEN SELV.<br>DU KAN KRÆSJE TRE GANGER ❤️❤️❤️</p>`,
        [['START', 1]], { sayText: 'Sledeturen! Nils kjører slede ned fjellet til Maihaugen. Gaver og godteri gir poeng. Samle flest mulig! Godteri gir superfart, og da tåler sleden alt. Styr unna trær, snømenn og steiner. Hopp over kløftene. Trykk litt før, så hopper sleden selv. Du kan kræsje tre ganger.' })
        .then(() => { this.state = 'go'; this.goT = 1.2; this.api.sfx('bells'); this.api.say('Hei hå, nå kjører vi!'); });
    },
    // alle figurene tegnes én gang nå, så det ikke hakker når de dukker opp første gang
    prerender() {
      const D = this.api.D;
      for (let v = 0; v < 4; v++) { granTex(D, v); snomannTex(D, v); }
      for (let v = 0; v < 3; v++) steinTex(D, v);
      for (const c of GIFT) itemTex(D, 'gave', c); for (const k of CANDY) itemTex(D, k);
      reinBodyTex(D); reinHeadTex(D); skyTex(D); starTex(D); auroraStrip(D); mtnTex(D); hillTex(D); valleyTex(D); husTex(D); sparkleTex(D);
    },
    // løypa: rader med ett hinder hver, kløfter cirka hver tiende rad, gaver, godteri og pynt langs kanten
    build() {
      const lv = this.lvl, L = this.LEN, base = [30, 27, 24, 21][lv];
      this.obs = []; this.holes = []; this.gs = []; this.deco = [];
      // radene: tettere jo lenger ned i løypa
      const rows = [];
      for (let z = 75; z < L - 90;) { rows.push({ z }); const f = z / L; z += base * (1 - 0.35 * f) * rnd(0.88, 1.12); }
      // kløftene: 4 til 6, jevnt fordelt, minst 150 meter mellom
      const z0 = 140, z1 = L - 150, maxN = Math.floor((z1 - z0) / 150) + 1, nH = Math.max(1, Math.min(maxN, 4 + Math.floor(Math.random() * 3)));
      let prev = -1e9;
      for (let k = 0; k < nH; k++) {
        let zt = z0 + (z1 - z0) * (k + .5) / nH + rnd(-15, 15); zt = Math.max(zt, prev + 150);
        let best = -1, bd = 1e9;
        rows.forEach((r, i) => { if (r.z < prev + 150 || r.hole || (rows[i - 1] && rows[i - 1].hole)) return; const d = Math.abs(r.z - zt); if (d < bd) { bd = d; best = i; } });
        if (best < 0) continue;
        rows[best].hole = true; prev = rows[best].z;
        if (rows[best - 1]) rows[best - 1].clear = true; if (rows[best + 1]) rows[best + 1].clear = true;
      }
      let candyN = 0;
      for (const r of rows) {
        const z = r.z, f = z / L;
        if (r.hole) {
          const hz = Math.round(z / SEG) * SEG, hl = Math.round((6 + 2 * lv + 4 * f) / SEG) * SEG;
          this.holes.push({ z: hz, L: hl });
          this.gs.push({ z: hz + hl / 2, x: pick(LANES), air: true, k: 'gave' });
          for (const s of [-1, 1]) this.deco.push({ z: hz - 5, x: s * 1.22, k: 'flagg' });
          continue;
        }
        const ls = LANES.slice().sort(() => Math.random() - 0.5);
        const item = () => { const candy = Math.random() < 0.34; if (candy) candyN++; return candy ? pick(CANDY) : 'gave'; };
        if (r.clear) { this.gs.push({ z, x: ls[0], air: false, k: item() }); continue; }
        const rk = Math.random(), kind = rk < 0.28 ? 'stein' : rk < 0.68 ? 'gran' : 'snomann';
        this.obs.push({ z, x: ls[0] + (kind === 'stein' ? 0 : rnd(-0.04, 0.04)), k: kind, v: Math.floor(Math.random() * 4) });
        const free = ls[1], k = item();
        if (k === 'gave' && Math.random() < 0.4) for (let j = 0; j < 3; j++) this.gs.push({ z: z - 9 + j * 3.5, x: free, air: false, k: 'gave' });
        else this.gs.push({ z, x: free, air: false, k });
      }
      for (const g of this.gs) g.c = pick(GIFT);
      // pynt: graner, brøytestikker og steiner langs løypa
      for (let z = 4; z < L + 200; z += rnd(5, 9)) { const s = Math.random() < 0.5 ? -1 : 1; this.deco.push({ z, x: s * rnd(1.55, 4.5), k: Math.random() < 0.85 ? 'tre' : 'stein', s: rnd(0.8, 1.35), v: Math.floor(Math.random() * 4) }); }
      for (let z = 10; z < L + 200; z += 16) for (const s of [-1, 1]) this.deco.push({ z, x: s * 1.18, k: 'stikk' });
      this.deco.push({ z: L, x: 0, k: 'maal' });
      this.total = this.gs.length;
    },
    // --- styring ---
    down(x, y, id) {
      if (this.state === 'intro') return;
      const p = this.ptr[id] = { x, y, sy: y, dir: 0, jumped: false };
      if (y > 420) { if (x < 200) p.dir = -1; else if (x < 420) p.dir = 1; else if (x > 860) { this.jump(); p.jumped = true; } }
    },
    move(x, y, id) { const p = this.ptr[id]; if (!p) return; if (!p.jumped && p.sy - y > 60) { this.jump(); p.jumped = true; } if (p.dir) p.dir = y > 380 ? (x < 200 ? -1 : x < 460 ? 1 : 0) : 0; },
    up(x, y, id) { delete this.ptr[id]; },
    key(k, d) { k = k.toLowerCase(); this.keys[k] = d; if (d && (k === ' ' || k === 'arrowup' || k === 'w')) this.jump(); },
    nextHole(z) { let best = null; for (const h of this.holes) if (h.z + h.L > z && (!best || h.z < best.z)) best = h; return best; },
    // hvor langt før kløfta sleden bør lette, så toppen av hoppet er midt over
    takeoff(h) { return Math.max(1, (JT * this.speed - h.L) / 2); },
    jump() {
      if (this.state !== 'drive' || this.jumpT >= 0) return;
      // hoppbuffer: trykker man litt før en kløft, hopper sleden selv i riktig øyeblikk
      const z1 = this.camZ + PZ, h = this.nextHole(z1);
      if (h && h.z > z1) { const d = h.z - z1, tk = this.takeoff(h); if (d > tk && d < tk + this.speed * 0.5) { this.jumpQ = true; return; } }
      this.startJump();
    },
    startJump() { this.jumpT = 0; this.jumpQ = false; this.jumpZ = this.camZ + PZ; this.api.sfx('whoosh'); },
    steer() {
      if (this.keys['arrowleft'] || this.keys['a']) return -1; if (this.keys['arrowright'] || this.keys['d']) return 1;
      let s = 0; for (const id in this.ptr) s += this.ptr[id].dir; return Math.max(-1, Math.min(1, s));
    },
    // --- oppdatering ---
    update(dt) {
      if (this.state === 'intro') return;
      this.t += dt;
      if (this.flash) { this.flash.t -= dt; if (this.flash.t <= 0) this.flash = null; }
      if (this.shake > 0) this.shake -= dt;
      if (this.white > 0) this.white = Math.max(0, this.white - dt * 1.5);
      this.legPh += dt * (2 + this.speed * 0.55);
      for (const s of this.sprays) { s.age += dt; s.vy += 900 * dt; s.x += s.vx * dt; s.y += s.vy * dt; }
      this.sprays = this.sprays.filter(s => s.age < s.life);
      if (this.state === 'go') { this.goT -= dt; if (this.goT <= 0) this.state = 'drive'; }
      if (this.state === 'crash') { this.ct += dt; if (this.ct >= 1.7) this.respawn(); return; }
      if (this.state === 'done') { this.speed *= 1 - dt * 2.5; this.camZ += this.speed * dt; this.ct += dt; return; }
      if (this.state !== 'drive') return;
      this.time += dt;
      if (this.inv > 0) this.inv -= dt;
      if (this.boost > 0) { this.boost -= dt; if (this.boost <= 0) { this.flash = { txt: 'VANLIG FART IGJEN', t: .9, col: '#2f6fd6' }; } }
      const pz = this.camZ + PZ, z0 = pz;
      // hoppet som venter på kløfta, og hopp av seg selv i superfart
      const hn = this.nextHole(pz);
      if (this.jumpT < 0 && hn && hn.z > pz) {
        const d = hn.z - pz, tk = this.takeoff(hn);
        if ((this.jumpQ || this.boost > 0) && d <= tk) this.startJump();
      }
      if (this.jumpQ && (!hn || hn.z - pz > this.takeoff(hn) + this.speed * 0.6)) this.jumpQ = false;
      // hopp: forlenges til sleden er over kløfta hvis man er i lufta når den kommer
      if (this.jumpT >= 0) {
        let rate = 1; const u = this.jumpT / JT;
        if (u > 0.5) {
          const tr = (1 - u) * JT, zl = pz + this.speed * tr;
          for (const h of this.holes) if (this.jumpZ < h.z + 1 && zl > h.z - 0.5 && pz < h.z + h.L + 1.2) { const need = (h.z + h.L + 1.4 - pz) / Math.max(1, this.speed); if (need > tr) rate = Math.max(0.2, tr / need); }
        }
        this.jumpT += dt * rate; const u2 = this.jumpT / JT;
        if (u2 >= 1) { this.jumpT = -1; this.jumpH = 0; this.api.sfx('pop'); this.puff(10); this.spray(18, 0); } else this.jumpH = 4 * JH * u2 * (1 - u2);
      }
      // fart: litt saktere i snøkanten, raskere i superfart
      const edge = Math.abs(this.px) > 1;
      const target = this.V * (edge ? 0.75 : 1) * (this.boost > 0 ? BOOST_F : 1);
      this.speed += (target - this.speed) * Math.min(1, dt * (this.boost > 0 ? 4 : 1.8));
      // styring, med litt drag utover i svingene
      const dd = cx(pz + 1) - 2 * cx(pz) + cx(pz - 1);
      const tvx = this.steer() * 1.7;
      this.vx += (tvx - this.vx) * Math.min(1, dt * 8);
      this.px += (this.vx - dd * this.speed * this.speed * 0.08) * dt;
      this.px = Math.max(-1.15, Math.min(1.15, this.px));
      if (edge && this.jumpH < 0.1 && Math.random() < 0.4) this.puff(1);
      // snøsprut når man svinger
      if (this.jumpH < 0.1 && Math.abs(this.vx) > 1 && Math.random() < dt * 30) this.spray(2, Math.sign(this.vx));
      this.camZ += this.speed * dt;
      const z1 = this.camZ + PZ;
      // gaver og godteri
      for (const g of this.gs) {
        if (g.got || g.z <= z0 - 0.01 || g.z > z1) continue;
        if (Math.abs(g.x - this.px) < 0.42 && (g.air ? this.jumpH > 0.7 : this.jumpH < 1.4)) {
          g.got = true; this.points++;
          const p = this.teamPos(), fx = p.x + (g.x - this.px) * 180;
          this.api.fx.burst(fx, p.y - 120, { kind: 'star', n: 10, speed: 200 });
          if (g.k === 'gave') { this.api.sfx('coin'); this.api.fx.float(fx, p.y - 150, '+1 🎁', '#ffcf2e'); }
          else {
            this.api.fx.float(fx, p.y - 150, '+1 ' + (g.k === 'polkagris' ? '🍭' : g.k === 'pepperkake' ? '🍪' : '🐷'), '#ff9df0');
            this.boost = BOOST_T; this.api.sfx('turbo'); this.flash = { txt: 'SUPERFART! ⚡', t: 1.2, col: '#ffcf2e' };
          }
        }
      }
      // hindringer: i superfart brøyter sleden seg gjennom
      if (this.inv <= 0) {
        for (const o of this.obs) {
          if (o.hit || o.z <= z0 - 0.01 || o.z > z1) continue;
          const h = o.k === 'stein' ? 0.8 : 9;
          if (Math.abs(o.x - this.px) < HIT[o.k] && this.jumpH < h) {
            o.hit = true;
            if (this.boost > 0) { o.smash = this.t; this.api.sfx('pop'); const p = this.teamPos(); this.api.fx.burst(p.x + (o.x - this.px) * 180, p.y - 160, { kind: 'puff', n: 12, speed: 300, colors: ['rgba(255,255,255,.95)'], life: .8, size: 1.2 }); continue; }
            this.crash(o.z, o.k); return;
          }
        }
        // kløft: et hopp som så vidt når kanten på andre siden, går bra
        if (this.jumpH < 0.05) for (const h of this.holes) if (z1 > h.z + 0.8 && z1 < h.z + h.L - 2.0) { this.crash(h.z + h.L + 1, 'hull'); return; }
      }
      // hint før kløftene på det letteste nivået, akkurat når et trykk på HOPP virker
      this.hintHole = 0;
      if (this.lvl === 0) for (const h of this.holes) { const d = h.z - z1; if (d > 0 && d < this.takeoff(h) + this.speed * 0.5) this.hintHole = 1; }   // samme tid som hoppbufferen
      if (z1 >= this.LEN) this.arrive();
    },
    teamPos() {
      const camY = elev(this.camZ) + CAMH;
      return { x: 600 + this.vx * 25, y: Math.max(470, Math.min(640, HOR - (elev(this.camZ + PZ) - camY) * F / PZ)) };
    },
    puff(n) { const p = this.teamPos(); for (const s of [-1, 1]) this.api.fx.burst(p.x + s * 230, 780, { kind: 'puff', n, speed: 120, dir: -Math.PI / 2 - s * 0.5, colors: ['rgba(255,255,255,.85)'], life: .6, size: .8 }); },
    // snøsprut fra meiene (side: -1 venstre, 1 høyre, 0 begge)
    spray(n, side) {
      if (lett()) n = Math.ceil(n / 3);
      for (let i = 0; i < n; i++) { const s = side || (i % 2 ? 1 : -1); this.sprays.push({ x: 600 + s * rnd(250, 310), y: 790, vx: s * rnd(120, 420), vy: -rnd(250, 520), age: 0, life: rnd(.4, .8), r: rnd(3, 8) }); }
      if (this.sprays.length > 160) this.sprays.splice(0, this.sprays.length - 160);
    },
    crash(zBack, kind) {
      const a = this.api;
      this.state = 'crash'; this.ct = 0; this.crashKind = kind; this.crashes++; this.backZ = zBack; this.speed = 0; this.jumpT = -1; this.jumpH = 0; this.jumpQ = false; this.boost = 0;
      this.shake = 0.5; a.sfx('crash');
      const p = this.teamPos();
      // snøsky
      a.fx.burst(p.x, p.y - 60, { kind: 'puff', n: 22, speed: 360, colors: ['rgba(255,255,255,.95)', 'rgba(220,235,250,.9)'], life: 1.1, size: 1.6 });
      this.spray(30, 0);
      const lost = Math.min(3, this.points); this.points -= lost;
      if (lost) { a.fx.burst(p.x, p.y - 100, { kind: 'confetti', n: 12, speed: 380, up: 300, colors: ['#e0453a', '#ffcf2e', '#2f6fd6', '#3e9a41'] }); a.fx.float(p.x, p.y - 190, `−${lost} POENG`, '#ff7a6b'); }
      this.flash = { txt: kind === 'hull' ? 'PLUMP! NED I KLØFTA!' : 'KRÆSJ!', t: 1.5 };
      const left = 3 - this.crashes;
      a.say(left >= 0 ? (kind === 'hull' ? 'Plump! Husk å hoppe over kløftene.' : 'Kræsj!') + (left > 0 ? ` Du kan kræsje ${left === 1 ? 'én gang' : left + ' ganger'} til.` : ' Nå må du kjøre helt uten å kræsje!') : 'Å nei, sleden tålte ikke mer.');
    },
    respawn() {
      if (this.crashes > 3) { this.state = 'done'; this.end(false); return; }
      this.camZ = this.backZ - PZ; this.speed = 0; this.state = 'go'; this.goT = 0.6; this.inv = 1.6; this.white = 1; this.vx = 0;
      this.api.sfx('bells');
    },
    arrive() { this.state = 'done'; this.ct = 0; this.boost = 0; this.api.sfx('fanfare'); this.flash = { txt: 'FRAMME PÅ MAIHAUGEN! 🎉', t: 3 }; this.api.say('Framme på Maihaugen!'); setTimeout(() => { if (!this.dead) this.end(true); }, 1500); },
    end(ok) {
      if (this.ended) return; this.ended = true;
      const n = this.points, c = this.crashes, coins = Math.round(n * 0.6) + (ok ? 5 : 0);
      const stars = !ok ? 1 : c === 0 ? 3 : c <= 2 ? 2 : 1;
      const tid = Math.round(this.time);
      this.api.finish({ stars, coins, score: n,
        text: (ok ? `DU KOM HELT NED PÅ ${tid} SEKUNDER${c ? ` OG KRÆSJET ${c} ${c === 1 ? 'GANG' : 'GANGER'}` : ' UTEN Å KRÆSJE'}.` : 'SLEDEN TÅLTE IKKE FLERE KRÆSJ.') + `<br>⭐ DU FIKK ${n} POENG.` + (ok ? '<br>+5 KR FOR Å KOMME FRAM!' : '') + `<br>DU TJENTE ${coins} KR.`,
        sayText: (ok ? `Du kom helt ned på ${tid} sekunder.` : 'Sleden tålte ikke flere kræsj.') + ` Du fikk ${n} poeng og tjente ${coins} kroner.` });
    },
    // --- tegning ---
    drawSky(g, camX, camJ, dir) {
      const D = this.api.D, f = Math.min(1, (this.camZ + PZ) / this.LEN), lt = lett();
      const by = -(camJ * 6);
      D.img(skyTex(D), 0, by - 20, 1200, HOR + 30);
      const scroll = (tex, k, y, w, h) => { let ox = (-dir * 700 * k - camX * 4 * k) % w; if (ox > 0) ox -= w; for (let x = ox; x < 1200; x += w) D.img(tex, x, y, w, h); };
      scroll(starTex(D), .25, by - 10, 1800, 240);
      // månen
      g.save(); g.globalCompositeOperation = 'lighter'; const mg = g.createRadialGradient(980, by + 70, 10, 980, by + 70, 90); mg.addColorStop(0, 'rgba(255,245,220,.5)'); mg.addColorStop(1, 'rgba(255,245,220,0)'); g.fillStyle = mg; g.fillRect(890, by - 20, 180, 180); g.restore();
      g.fillStyle = '#fff8e8'; g.beginPath(); g.arc(980, by + 70, 26, 0, 7); g.fill(); g.fillStyle = '#16215a'; g.beginPath(); g.arc(992, by + 62, 23, 0, 7); g.fill();
      // nordlys som beveger seg (lav oppløsning, strekkes ut)
      if (!lt) {
        if (!this.aur) { this.aur = document.createElement('canvas'); this.aur.width = 300; this.aur.height = 70; this.aurT = -1; }
        if (this.t - this.aurT > 0.12) {
          this.aurT = this.t; const ac = this.aur.getContext('2d'), tx = auroraStrip(D);
          ac.clearRect(0, 0, 300, 70); ac.globalCompositeOperation = 'lighter';
          for (let r = 0; r < 2; r++) for (let x = -5; x < 305; x += 4) {
            const X = x * 4, y = (20 + r * 40 + Math.sin(X * .004 + this.t * .3 + r * 2) * 28 + Math.sin(X * .011 - this.t * .45) * 10) / 4;
            ac.globalAlpha = Math.max(0, .25 + .22 * Math.sin(X * .006 + this.t * .7 + r) - r * .06);
            ac.drawImage(tx, x, y, 5, (110 + Math.sin(X * .02 + this.t) * 25) / 4);
          }
          ac.globalAlpha = 1;
        }
        g.save(); g.globalCompositeOperation = 'lighter'; g.drawImage(this.aur, 0, by - 10, 1200, 280); g.restore();
      }
      scroll(mtnTex(D), .35, by + HOR - 150, 2400, 190);
      scroll(hillTex(D), .6, by + HOR - 70, 2400, 150);
      scroll(valleyTex(D), .8, by + HOR + 2, 2400, 170);
      // Maihaugen-husene dukker opp mot slutten
      const hf = Math.max(0, Math.min(1, (f - .55) / .3));
      if (hf > 0) { g.globalAlpha = hf; scroll(husTex(D), .8, by + HOR + 70 - hf * 40, 2400, 130); g.globalAlpha = 1; }
      g.fillStyle = '#c3c8ea'; g.fillRect(0, by + HOR + 170, 1200, 800);
    },
    sprite(g, o, x, y, s, z) {
      const D = this.api.D;
      if (o.k === 'tre' || o.k === 'gran') {
        const h = (o.k === 'gran' ? 4.2 : 4.6 * o.s) * s, w = h * 240 / 340; if (h < 2) return;
        if (o.smash) { const a = Math.max(0, 1 - (this.t - o.smash) * 3); if (!a) return; g.globalAlpha = a; }
        D.img(granTex(D, o.v || 0), x - w / 2, y - h * 0.97, w, h); g.globalAlpha = 1; return;
      }
      if (o.k === 'stein') {
        const w = (o.s ? 1.6 * o.s : 1.6) * s, h = w * 140 / 220; if (w < 2) return;
        if (o.smash) { const a = Math.max(0, 1 - (this.t - o.smash) * 3); if (!a) return; g.globalAlpha = a; }
        D.img(steinTex(D, (o.v || 0) % 3), x - w / 2, y - h * .93, w, h); g.globalAlpha = 1; return;
      }
      if (o.k === 'snomann') {
        const h = 2.1 * s, w = h * 200 / 260; if (h < 3) return;
        if (o.smash) { const a = Math.max(0, 1 - (this.t - o.smash) * 3); if (!a) return; g.globalAlpha = a; }
        D.img(snomannTex(D, o.v || 0), x - w / 2, y - h * .96, w, h); g.globalAlpha = 1; return;
      }
      if (o.k === 'stikk' || o.k === 'flagg') {
        const h = 1.6 * s, w = Math.max(1, .09 * s); if (h < 3) return;
        g.fillStyle = o.k === 'flagg' ? '#ff8a1e' : '#e0453a'; g.fillRect(x - w / 2, y - h, w, h);
        if (o.k === 'stikk') { g.fillStyle = '#fff'; for (let i = 0; i < 3; i++) g.fillRect(x - w / 2, y - h + h * (0.15 + i * .3), w, h * .12); if (s > 40 && !lett()) { g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = 'rgba(255,90,90,.25)'; g.beginPath(); g.arc(x, y - h, w * 2, 0, 7); g.fill(); g.restore(); } }
        else { g.fillStyle = '#ff8a1e'; g.beginPath(); g.moveTo(x + w / 2, y - h); g.lineTo(x + w / 2 + .7 * s * Math.sign(-o.x || 1), y - h * .85); g.lineTo(x + w / 2, y - h * .7); g.fill(); if (s > 30) D.text('⬆', x, y - h - .4 * s, Math.min(60, .6 * s), '#ff8a1e'); }
        return;
      }
      if (o.k === 'item') {
        const w = 1.0 * s; if (w < 3) return;
        const bob = Math.sin(this.t * 4 + z) * .08 * s, by = y - (o.air ? 1.5 * s : .1 * s) + bob;
        g.save(); g.translate(x, by - w * .5); g.rotate(Math.sin(this.t * 2.5 + z) * .12);
        D.img(itemTex(D, o.it, o.it === 'gave' ? o.c : null), -w / 2, -w * .58, w, w * 130 / 120);
        g.restore();
        if (!lett() && s > 25) { const tw = (Math.sin(this.t * 6 + z * 3) + 1) / 2; if (tw > .7) D.img(sparkleTex(D), x + w * .3 - 8, by - w * .9 - 8, 16, 16); }
        return;
      }
      if (o.k === 'maal') {
        const w = HW * 1.15 * s, h = 3.6 * s;
        g.fillStyle = '#7a4a2a'; g.fillRect(x - w - .1 * s, y - h, .2 * s, h); g.fillRect(x + w - .1 * s, y - h, .2 * s, h);
        g.fillStyle = '#e0453a'; g.fillRect(x - w, y - h, w * 2, .9 * s);
        if (s > 6) { for (let i = 0; i < 12; i++) { const on = (Math.floor(this.t * 6) + i) % 2; g.fillStyle = on ? '#ffe27a' : '#a86a10'; g.beginPath(); g.arc(x - w + (i + .5) * w * 2 / 12, y - h + .9 * s, Math.max(1.5, .08 * s), 0, 7); g.fill(); } D.text('MAIHAUGEN · MÅL', x, y - h + .45 * s, Math.min(80, .6 * s), '#fff'); }
      }
    },
    draw(g) {
      const D = this.api.D, lt = lett();
      const N = lt ? 80 : 115;
      const camZ = this.camZ, pz = camZ + PZ, camJ = this.jumpH * 0.6 - (this.state === 'crash' && this.crashKind === 'hull' ? Math.min(1, this.ct) * 2.5 : 0);
      const camX = cx(pz) + this.px * HW, camY = elev(camZ) + CAMH + camJ;
      g.save();
      if (this.shake > 0) g.translate(rnd(-8, 8), rnd(-6, 6));
      const dir = (cx(pz + 6) - cx(pz - 6)) / 12;
      this.drawSky(g, camX, camJ, dir);
      // løypa, fra langt borte og nærmere
      const i0 = Math.floor(camZ / SEG), P = [];
      for (let k = 0; k <= N; k++) {
        const z = (i0 + k + 2) * SEG, dz = z - camZ, s = F / dz;
        P.push({ z, s, x: 600 + (cx(z) - camX) * s, y: HOR - (elev(z) - camY) * s, w: HW * s });
      }
      const bucket = Array.from({ length: N + 1 }, () => []);
      const zMin = P[0].z - SEG, add = (o, z, ox2) => { const k = Math.floor((z - zMin) / SEG); if (k >= 1 && k <= N && z - camZ > 1) bucket[k].push({ o, z, ox: ox2 }); };
      for (const o of this.deco) if (o.z > zMin && o.z < P[N].z) add(o, o.z, o.x);
      for (const o of this.obs) if (o.z > zMin && o.z < P[N].z) add(o, o.z, o.x);
      for (const o of this.gs) if (!o.got && o.z > zMin && o.z < P[N].z) add({ k: 'item', it: o.k, air: o.air, c: o.c }, o.z, o.x);
      const hole = z => { for (const h of this.holes) if (z > h.z && z <= h.z + h.L) return h; return null; };
      const fogAt = k => Math.max(0, Math.min(.55, (k / N - .45) * 1.1));
      for (let k = N; k >= 1; k--) {
        const a = P[k - 1], b = P[k];
        if (b.y < a.y - 0.01) {
          const alt = Math.floor(b.z / (SEG * 3)) % 2, ho = hole(b.z);
          const y1 = Math.min(800, a.y), y2 = b.y;
          if (ho) {
            g.fillStyle = k % 2 ? '#141c3a' : '#18224a'; g.fillRect(0, y2, 1200, y1 - y2 + 1);
            if (Math.abs(b.z - ho.z - SEG) < 0.01 || Math.abs(b.z - ho.z - ho.L) < 0.01) { g.fillStyle = '#bfe0ff'; g.fillRect(0, y2 - Math.max(1, b.s * .12), 1200, Math.max(2, b.s * .15)); }
          } else {
            g.fillStyle = alt ? '#d9def3' : '#d2d8f0'; g.fillRect(0, y2, 1200, y1 - y2 + 1);
            const quad = (o1, o2, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(a.x + o1 * a.w, a.y); g.lineTo(a.x + o2 * a.w, a.y); g.lineTo(b.x + o2 * b.w, b.y); g.lineTo(b.x + o1 * b.w, b.y); g.closePath(); g.fill(); };
            quad(-1.12, 1.12, alt ? '#b7bfe2' : '#c0c8e8');
            quad(-1, 1, alt ? '#e9ecfa' : '#f0f2fc');
            // spor etter meiene i hver fil
            if (!lt) for (const l of LANES) for (const t of [l - 0.1, l + 0.1]) quad(t - 0.018, t + 0.018, 'rgba(120,135,195,.42)');
            // glimt i snøen
            if (!lt && b.s > 10 && hash(b.z) > .55) { const tw = (Math.sin(this.t * 5 + b.z) + 1) / 2; if (tw > .55) { const sx = a.x + (hash(b.z + 3) - .5) * a.w * 2.6, sz = 6 + b.s * .1; g.globalAlpha = (tw - .55) * 2.2; D.img(sparkleTex(D), sx - sz / 2, y2 - sz / 2, sz, sz); g.globalAlpha = 1; } }
          }
          const fog = fogAt(k); if (fog > 0) { g.fillStyle = `rgba(120,125,190,${fog})`; g.fillRect(0, y2, 1200, y1 - y2 + 1); }
        }
        const items = bucket[k]; if (!items.length) continue;
        items.sort((p, q) => q.z - p.z);
        for (const it of items) {
          const dz = it.z - camZ, s = F / dz;
          const x = 600 + (cx(it.z) + it.ox * HW - camX) * s, y = HOR - (elev(it.z) - camY) * s;
          if (x < -400 || x > 1600) continue;
          this.sprite(g, it.o, x, y, s, it.z);
        }
      }
      // fartsstriper i superfart
      if (this.boost > 0 && !lt) {
        g.save(); g.strokeStyle = 'rgba(255,170,40,.6)'; g.lineCap = 'round';
        for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283 + Math.sin(i * 7) * .3, r0 = 180 + ((this.t * 1400 + i * 137) % 520), len = 70 + (i % 4) * 30; g.lineWidth = 2 + (i % 3); g.beginPath(); g.moveTo(600 + Math.cos(a) * r0, HOR + 60 + Math.sin(a) * r0 * .7); g.lineTo(600 + Math.cos(a) * (r0 + len), HOR + 60 + Math.sin(a) * (r0 + len) * .7); g.stroke(); }
        g.restore();
      }
      this.drawTeam(g, this.teamPos());
      // snøsprut fra meiene
      if (this.sprays.length) { g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); for (const s of this.sprays) { const r = s.r * (1 - s.age / s.life * .5); g.moveTo(s.x + r, s.y); g.arc(s.x, s.y, r, 0, 7); } g.fill(); }
      g.restore();
      if (this.white > 0) { g.fillStyle = `rgba(255,255,255,${this.white})`; g.fillRect(0, 0, 1200, 800); }
      this.hud(g);
    },
    // to reinsdyr sett bakfra, og fronten på sleden
    drawTeam(g, tp) {
      const D = this.api.D, st = this.state, lift = this.jumpH * 0.4 * F / PZ;
      let ty = tp.y - lift, rot = this.vx * 0.05, fall = 0;
      if (st === 'crash') {
        const k = Math.min(1, this.ct / 0.6);
        if (this.crashKind === 'hull') fall = k * 520; else { rot += Math.sin(this.ct * 14) * 0.25 * (1 - Math.min(1, this.ct / 1.4)); ty += k * 30; }
      }
      const blink = this.inv > 0 && Math.floor(this.t * 10) % 2 === 0;
      g.save(); if (blink) g.globalAlpha = 0.45;
      // glød rundt sleden i superfart
      if (this.boost > 0) {
        const p = .75 + Math.sin(this.t * 14) * .25;
        const gr = g.createRadialGradient(600, 740, 80, 600, 740, 440); gr.addColorStop(0, `rgba(255,190,40,${.5 * p})`); gr.addColorStop(.55, `rgba(255,120,190,${.22 * p})`); gr.addColorStop(1, 'rgba(255,120,190,0)'); g.fillStyle = gr; g.fillRect(160, 300, 880, 500);
        for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283 + this.t * 2, r = 330 + Math.sin(this.t * 7 + i) * 30, x = 600 + Math.cos(a) * r, y = 700 + Math.sin(a) * r * .45; if (y < 520) continue; D.img(sparkleTex(D), x - 12, y - 12, 24, 24); }
      }
      const sy = 800 + fall * 0.6 + (ty - tp.y) * 0.5 - this.jumpH * 0.15 * F / PZ + (st === 'crash' && this.crashKind !== 'hull' ? Math.sin(this.ct * 20) * 6 : 0);
      // reinsdyrene: beina går i takt med farten, hodene vipper, og bjellene dingler
      const ry = 700 + fall * 0.5 + (ty - tp.y) * 0.45 - this.jumpH * 0.12 * F / PZ, run = st === 'drive' || st === 'go' || st === 'done';
      const body = reinBodyTex(D), head = reinHeadTex(D);
      for (const s of [-1, 1]) {
        const x = 600 + s * 118 + this.vx * 18 + Math.sin(rot) * 40, ph = this.legPh + (s > 0 ? Math.PI * .5 : 0), bob = run ? Math.abs(Math.sin(ph)) * 7 : 0;
        g.save(); g.translate(x, ry - bob); g.rotate(rot * .6); g.scale(.8, .8);
        // bein (bakbeina nærmest, forbeina lenger fram mellom dem)
        const leg = (lx, a, back) => { const len = back ? 58 : 44, y0 = back ? -44 : -64, k2 = Math.sin(a); g.strokeStyle = K; g.lineWidth = back ? 15 : 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(lx, y0); g.quadraticCurveTo(lx + k2 * 6, y0 + len * .5 - Math.max(0, k2) * 10, lx, y0 + len - Math.max(0, k2) * 22); g.stroke(); g.strokeStyle = '#6e4426'; g.lineWidth = back ? 10 : 7; g.stroke(); g.fillStyle = '#2a1a10'; g.beginPath(); g.ellipse(lx, y0 + len - Math.max(0, k2) * 22, back ? 7 : 6, 4, 0, 0, 7); g.fill(); };
        const a = run ? ph : 0;
        leg(-16, a + Math.PI, false); leg(16, a, false);
        leg(-30, a, true); leg(30, a + Math.PI, true);
        // nakke og rygg fram mot hodet
        g.fillStyle = '#7a4c2a'; g.strokeStyle = K; g.lineWidth = 4; g.beginPath(); g.moveTo(-34, -112); g.quadraticCurveTo(-20, -150, 0, -156); g.quadraticCurveTo(20, -150, 34, -112); g.closePath(); g.fill(); g.stroke();
        D.img(body, -90, -150, 180, 170);
        // bjeller på seletøyet
        for (let k = 0; k < 3; k++) { const bx = -40 + k * 40, byy = -70 - Math.sin((k + .5) / 3 * Math.PI) * 8 + Math.abs(Math.sin(ph * 2 + k)) * 3; D.circ(bx, byy + 6, 7, '#ffcf2e', K, 2); g.fillStyle = '#a86a10'; g.fillRect(bx - 1.5, byy + 8, 3, 4); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(bx - 2, byy + 3, 2, 0, 7); g.fill(); }
        g.save(); g.translate(0, -134 + (run ? Math.sin(ph * 2) * 4 : 0)); g.rotate((run ? Math.sin(ph) * .08 : 0) + s * .04); D.img(head, -80, -120, 160, 133); g.restore();
        g.restore();
      }
      // tømmene fra sleden til reinsdyrene
      g.strokeStyle = '#7a1810'; g.lineWidth = 4; g.beginPath(); for (const s of [-1, 1]) { g.moveTo(600 + s * 40, sy - 110); g.quadraticCurveTo(600 + s * 80, ry - 30, 600 + s * 118 + this.vx * 18, ry - 58); } g.stroke();
      // sleden (følger kameraet, løfter seg litt i hoppet)
      g.save(); g.translate(600, sy); g.rotate(rot * 0.4);
      g.strokeStyle = '#ffcf2e'; g.lineWidth = 12; g.lineCap = 'round';
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 300, 10); g.quadraticCurveTo(s * 330, -120, s * 270, -150); g.quadraticCurveTo(s * 230, -160, s * 240, -120); g.stroke(); }
      const sg = g.createLinearGradient(0, -110, 0, 0); sg.addColorStop(0, '#e0453a'); sg.addColorStop(1, '#8e1f18');
      g.fillStyle = sg; g.beginPath(); g.moveTo(-290, 10); g.quadraticCurveTo(-280, -95, -200, -105); g.quadraticCurveTo(0, -122, 200, -105); g.quadraticCurveTo(280, -95, 290, 10); g.closePath(); g.fill();
      g.strokeStyle = K; g.lineWidth = 4; g.stroke();
      g.strokeStyle = '#ffcf2e'; g.lineWidth = 6; g.beginPath(); g.moveTo(-262, -60); g.quadraticCurveTo(-240, -100, -200, -104); g.quadraticCurveTo(0, -121, 200, -104); g.quadraticCurveTo(240, -100, 262, -60); g.stroke();
      g.fillStyle = '#ffcf2e'; for (const x of [-140, 0, 140]) { g.beginPath(); g.arc(x, -62, 10, 0, 7); g.fill(); }
      g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.ellipse(-120, -92, 90, 8, -.04, 0, 7); g.fill();
      for (const s of [-1, 1]) { D.circ(s * 55, -125, 26, '#d8432f', '#121736', 3); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(s * 55 - 8, -133, 7, 0, 7); g.fill(); g.fillStyle = '#f4f1ea'; g.fillRect(s * 55 - 24, -104, 48, 12); }
      g.restore();
      g.restore();
    },
    hud(g) {
      const D = this.api.D;
      D.rr(18, 18, 330, 64, 32, 'rgba(18,23,54,.85)');
      for (let i = 0; i < 3; i++) { g.globalAlpha = i < 3 - Math.min(3, this.crashes) ? 1 : 0.25; MG.emo(g, '❤️', 52 + i * 46, 50, 36); }
      g.globalAlpha = 1;
      MG.emo(g, '⭐', 210, 50, 34); D.text(String(this.points), 270, 52, 34, '#ffcf2e');
      // superfart: hvor lenge den varer
      if (this.boost > 0) { D.rr(18, 92, 330, 36, 18, 'rgba(18,23,54,.85)'); D.rr(24, 98, 318 * this.boost / BOOST_T, 24, 12, '#ffcf2e'); D.text('⚡ SUPERFART', 183, 111, 20, '#121736'); }
      const f = Math.max(0, Math.min(1, (this.camZ + PZ) / this.LEN));
      D.rr(880, 26, 300, 30, 15, 'rgba(18,23,54,.85)'); D.rr(885, 31, 290 * f, 20, 10, '#ffcf2e');
      MG.emo(g, '🛷', 885 + 290 * f, 41, 32); MG.emo(g, '🏁', 1186, 41, 28);
      if (this.state === 'drive' || this.state === 'go') {
        const btn = (x, y, r, txt, on) => { D.circ(x, y + 6, r, 'rgba(18,23,54,.35)'); D.circ(x, y, r, on ? 'rgba(255,255,255,.9)' : 'rgba(255,255,255,.55)', '#121736', 4); D.text(txt, x, y + 2, r * .7, '#121736'); };
        const st = this.steer();
        btn(110, 700, 72, '◀', st < 0); btn(290, 700, 72, '▶', st > 0); btn(1090, 690, 86, this.jumpQ ? 'KLAR!' : 'HOPP', this.jumpT >= 0 || this.jumpQ);
      }
      if (this.state === 'go') D.label(this.crashes ? 'KJØR VIDERE!' : 'KLAR... KJØR!', 600, 330, 54, '#121736', '#ffcf2e');
      if (this.hintHole && this.state === 'drive' && this.jumpT < 0 && !this.jumpQ && this.boost <= 0) D.label('KLØFT! HOPP! ⬆', 600, 330, 46, '#ff8a1e', '#121736');
      if (this.flash) D.label(this.flash.txt, 600, 250, 50, this.flash.col || '#e0457b', this.flash.col === '#ffcf2e' ? '#121736' : '#fff');
    }
  };
})();
