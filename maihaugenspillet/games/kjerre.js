// Hest og kjerre fra Bjørnstad: kjør gjestene rundt gården. Kjører du ustøtt, blir de kvalme og vil ha pengene tilbake.
(() => {
  const CART_Y = 560, ROAD_W = 250;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const COLS = ['#e0453a', '#2f6fd6', '#ffcf2e', '#8e4fd6', '#ff8a1e', '#3e9a41'];
  const HAIR = ['#7a4a1e', '#f2d16b', '#2b1a10', '#b5523b', '#9a9a9a'];
  // steder gjestene kan ville til: navn, lengde, pris og veisving
  const DEST = [{ n: 'STAVKIRKA', em: '⛪', len: 4200, fare: 10, amp: 0.7 }, { n: 'BREISJØEN', em: '🏞️', len: 5700, fare: 15, amp: 0.85 }, { n: 'SETRA', em: '🛖', len: 7200, fare: 20, amp: 1 }];

  MG.games.kjerre = {
    snow: true, title: 'Hest og kjerre',
    pauseOnDialog: true,
    init(api) {
      this.t = 0; this.state = 'intro'; this.s = 0; this.x = 600; this.vx = 0; this.speed = 0; this.gas = false; this.steerX = null; this.keys = {};
      this.flash = null; this.shake = 0; this.trees = [];
      for (let i = 0; i < 160; i++) this.trees.push({ s: i * 70 + rnd(0, 60), side: Math.random() < 0.5 ? -1 : 1, d: rnd(170, 520), r: rnd(18, 34), k: Math.random() < 0.3 ? 'busk' : 'tre' });
      this.choose();
    },
    async choose() {
      const a = this.api, n = 2 + Math.floor(Math.random() * 3);
      // gjestene sier hvor de vil. Kjører du dit de vil, får du 3 kr i drikkepenger.
      const want = MG.ri(0, DEST.length - 1), W = DEST[want];
      const v = await a.dialog(`<div class="row2 sayrow"><h3>${n} GJESTER VENTER!</h3></div><p>${'🧑'.repeat(n)}</p><p>«VI VIL TIL ${W.n} ${W.em}!»<br>VELG HVOR DU KJØRER. KJØR FORSIKTIG OG UNNGÅ STEINER OG SØLEPYTTER.<br>STYR MED FINGEREN. HOLD «FORT» FOR Å KJØRE FORTERE.</p>`,
        DEST.map((d, i) => [`${d.em} ${d.n} · ${d.fare} KR`, i, i === want ? '' : 'alt']),
        { sayText: `${n} gjester venter. De sier: Vi vil til ${W.n.toLowerCase()}! Velg hvor du kjører. Kjør forsiktig, og unngå steiner og sølepytter.` });
      this.dest = DEST[v] || DEST[0]; this.wanted = v === want;
      if (!this.wanted) a.say(`Hmm, gjestene ville egentlig til ${W.n.toLowerCase()}.`);
      this.fare = this.dest.fare; this.len = this.dest.len; this.amp = this.dest.amp;
      this.guests = Array.from({ length: n }, (_, i) => ({ n: 0, tol: rnd(0.8, 1.25), sick: false, col: COLS[(i * 2 + n) % COLS.length], hair: HAIR[(i + n) % HAIR.length] }));
      this.obs = [];
      for (let s = 500; s < this.len - 300; s += rnd(330, 560)) this.obs.push({ s, off: rnd(-90, 90), type: Math.random() < 0.45 ? 'stein' : Math.random() < 0.6 ? 'pytt' : 'hump', hit: false });
      this.state = 'go'; this.goT = 1.5; this.speed = 0; a.say('Hei og hå! Nå kjører vi!'); a.sfx('good');
      this.time = 0;
    },
    cx(s) { return 600 + this.amp * (190 * Math.sin(s / 520) + 90 * Math.sin(s / 210 + 1.3) + (s > 2000 ? 40 * Math.sin(s / 95) : 0)); },
    gasBtn() { return { x: 1110, y: 700, r: 70 }; },
    down(x, y, id) {
      const b = this.gasBtn();
      if (Math.hypot(x - b.x, y - b.y) < b.r) { this.gas = true; this.gasId = id; return; }
      this.steerId = id; this.steerX = x;
    },
    move(x, y, id) { if (id === this.steerId) this.steerX = x; },
    up(x, y, id) { if (id === this.gasId) { this.gas = false; this.gasId = null; } if (id === this.steerId) { this.steerId = null; this.steerX = null; } },
    key(k, d) { this.keys[k.toLowerCase()] = d; },
    sicken(amount) {
      for (const g of this.guests) {
        if (g.sick) continue;
        g.n += amount * g.tol;
        if (g.n >= 100) { g.n = 100; g.sick = true; this.flash = { txt: 'BLÆÆÆ! 🤢', t: 1.4 }; this.api.sfx('bad'); this.api.say('Å nei, en gjest kastet opp!'); }
      }
    },
    update(dt) {
      if (this.state === 'intro' || this.state === 'done') return;
      const a = this.api; this.t += dt;
      if (this.flash) { this.flash.t -= dt; if (this.flash.t <= 0) this.flash = null; }
      if (this.shake > 0) this.shake -= dt;
      if (this.state === 'go') { this.goT -= dt; if (this.goT <= 0) this.state = 'drive'; return; }
      this.time += dt;
      const gas = this.gas || this.keys['arrowup'] || this.keys['w'] || this.keys[' '];
      const target = gas ? 430 : 230;
      this.speed += (target - this.speed) * Math.min(1, dt * 1.6);
      // styring: mot fingeren, eller med piltaster
      let want = 0;
      if (this.keys['arrowleft'] || this.keys['a']) want = -1; else if (this.keys['arrowright'] || this.keys['d']) want = 1;
      else if (this.steerX != null) want = Math.max(-1, Math.min(1, (this.steerX - this.x) / 120));
      const tvx = want * 340, pvx = this.vx;
      this.vx += (tvx - this.vx) * Math.min(1, dt * 6);
      this.x = Math.max(80, Math.min(1120, this.x + this.vx * dt));
      this.s += this.speed * dt;
      // kvalme: brå styring i fart, utenfor veien, hindringer
      const jerk = Math.abs(this.vx - pvx) / dt;
      const curve = Math.abs(this.vx) / 340 * (this.speed / 300);
      this.sicken(dt * (curve * curve * 12 + Math.min(25, jerk / 260) * (this.speed / 300)));
      const off = Math.abs(this.x - this.cx(this.s)) > ROAD_W / 2 - 20;
      if (off) { this.sicken(dt * 22 * (this.speed / 300)); this.speed *= 1 - dt * 1.2; this.shake = 0.1; }
      else for (const g of this.guests) if (!g.sick) g.n = Math.max(0, g.n - dt * 3);
      for (const o of this.obs) {
        if (o.hit || Math.abs(o.s - this.s) > 22) continue;
        if (Math.abs(this.cx(o.s) + o.off - this.x) < (o.type === 'pytt' ? 52 : 40)) {
          o.hit = true; this.shake = 0.35; this.hits = (this.hits || 0) + 1;
          const k = this.speed / 300;
          this.sicken(o.type === 'stein' ? 24 * k : o.type === 'pytt' ? 12 * k : 8 * k); a.sfx(o.type === 'pytt' ? 'splash' : 'chop');
          if (!this.flash) this.flash = { txt: o.type === 'stein' ? 'DUNK!' : o.type === 'pytt' ? 'PLASK!' : 'HUMP!', t: 0.7 };
        }
      }
      if (this.s >= this.len) { this.state = 'done'; this.end(); }
    },
    async end() {
      const a = this.api, n = this.guests.length, sick = this.guests.filter(g => g.sick).length, F = this.fare;
      a.say('Framme!');
      let bonus = 0, ok1, ok2 = true;
      ok1 = await a.ask(`${n} GJESTER BETALTE ${F} KR HVER.<br>${Array(n).fill(F).join(' + ')} = ?`, n * F, `${n} gjester betalte ${F} kroner hver. Hvor mye betalte de til sammen?`);
      a.mathResult(ok1);
      if (sick) {
        ok2 = await a.ask(`${sick} ${sick === 1 ? 'GJEST' : 'GJESTER'} KASTET OPP OG VIL HA ${sick * F} KR TILBAKE.<br>${n * F} − ${sick * F} = ?`, (n - sick) * F,
          `${sick} ${sick === 1 ? 'gjest' : 'gjester'} kastet opp og vil ha ${sick * F} kroner tilbake. Hvor mye sitter du igjen med?`);
        a.mathResult(ok2);
      }
      if (ok1 && ok2) bonus = 2;
      const tip = this.wanted && sick < n ? 3 : 0, net = (n - sick) * F + tip, stars = sick === 0 ? 3 : sick === 1 ? 2 : 1;
      // poeng: tid fram til mål pluss 3 sekunder for hvert treff på en hindring (lavest er best), i tideler
      a.finish({ stars, coins: net + bonus, score: Math.round((this.time + 3 * (this.hits || 0)) * 10), text: (sick ? `${sick} AV ${n} GJESTER BLE KVALME.` : 'INGEN BLE KVALME. FLOTT KJØRT!') + (tip ? `<br>DU KJØRTE DIT GJESTENE VILLE! +3 KR I DRIKKEPENGER` : '') + `<br>DU TJENTE ${net} KR.` + (bonus ? '<br>+2 KR FOR RIKTIG REGNING!' : '') });
    },
    face(g, x, y, r, gst) {
      const D = this.api.D, n = gst.n, sick = gst.sick;
      const skin = sick || n > 55 ? '#a8d08d' : '#f2c29b';
      D.circ(x, y, r, skin, '#121736', 3);
      g.fillStyle = gst.hair; g.beginPath(); g.arc(x, y - 2, r, Math.PI * 1.05, Math.PI * 1.95); g.fill();
      D.circ(x - r * 0.35, y, r * 0.11, '#121736'); D.circ(x + r * 0.35, y, r * 0.11, '#121736');
      g.strokeStyle = '#121736'; g.lineWidth = 3; g.beginPath();
      if (sick) { g.fillStyle = '#8fbf3a'; g.ellipse(x, y + r * 0.45, r * 0.3, r * 0.22, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, y + r * 0.95, r * 0.45, r * 0.25, 0, 0, 7); g.fill(); }
      else if (n > 55) { g.moveTo(x - r * 0.35, y + r * 0.45); for (let i = 1; i <= 4; i++) g.lineTo(x - r * 0.35 + i * r * 0.175, y + r * 0.45 + (i % 2 ? -4 : 4)); g.stroke(); }
      else { g.arc(x, y + r * 0.2, r * 0.38, 0.3, Math.PI - 0.3); g.stroke(); }
    },
    draw(g) {
      const D = this.api.D, s = this.s || 0;
      g.save();
      if (this.shake > 0) g.translate(rnd(-5, 5), rnd(-4, 4));
      // gress som ruller forbi
      const go = ((s % 800) + 800) % 800;
      D.grass(-10, go - 800, 1220, 810, '#86c45e'); D.grass(-10, go - 1, 1220, 810, '#86c45e');
      // veien
      const pts = [];
      for (let y = -20; y <= 820; y += 10) pts.push([this.cx(s + (CART_Y - y)), y]);
      g.fillStyle = '#d9b77a'; g.beginPath();
      pts.forEach(([x, y], i) => i ? g.lineTo(x - ROAD_W / 2, y) : g.moveTo(x - ROAD_W / 2, y));
      for (let i = pts.length - 1; i >= 0; i--) g.lineTo(pts[i][0] + ROAD_W / 2, pts[i][1]);
      g.closePath();
      g.save(); g.fillStyle = 'rgba(40,60,20,.25)'; g.translate(0, 8); g.fill(); g.restore();
      g.save(); g.clip(); D.dirt(-10, go - 800, 1220, 810, '#d9b77a'); D.dirt(-10, go - 1, 1220, 810, '#d9b77a'); g.restore();
      g.strokeStyle = '#a8854a'; g.lineWidth = 5; g.stroke();
      // gresskant langs veien
      g.strokeStyle = '#6aa548'; g.lineWidth = 3; g.lineCap = 'round';
      for (let i = 0; i < pts.length; i += 2) { const [px, py] = pts[i]; for (const sd of [-1, 1]) { const ex = px + sd * ROAD_W / 2; g.beginPath(); g.moveTo(ex, py); g.lineTo(ex - sd * 8, py - 6); g.stroke(); } }
      g.strokeStyle = 'rgba(130,95,50,.45)'; g.lineWidth = 10;
      for (const o of [-45, 45]) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x + o, y) : g.moveTo(x + o, y)); g.stroke(); }
      g.strokeStyle = 'rgba(255,240,200,.25)'; g.lineWidth = 3;
      for (const o of [-40, 50]) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x + o, y) : g.moveTo(x + o, y)); g.stroke(); }
      // mål
      if (this.len) { const fy = CART_Y - (this.len - s); if (fy > -40 && fy < 840) { const fx = this.cx(this.len); for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? '#fff' : '#121736'; g.fillRect(fx - ROAD_W / 2 + i * ROAD_W / 10, fy - 10, ROAD_W / 10, 20); } D.label(`${(this.dest || DEST[0]).em} ${(this.dest || DEST[0]).n}`, fx, fy - 40, 26, '#3e9a41'); } }
      // hindringer
      for (const o of this.obs || []) {
        const y = CART_Y - (o.s - s); if (y < -40 || y > 840) continue; const x = this.cx(o.s) + o.off;
        if (o.type === 'stein') { D.shadow(x + 6, y + 10, 28, 12, .3); const sg = g.createRadialGradient(x - 8, y - 8, 3, x, y, 28); sg.addColorStop(0, '#c9cdd2'); sg.addColorStop(1, '#7c838a'); g.fillStyle = sg; g.strokeStyle = '#4c5258'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 24, y + 4); g.quadraticCurveTo(x - 22, y - 20, x - 2, y - 22); g.quadraticCurveTo(x + 22, y - 18, x + 25, y + 2); g.quadraticCurveTo(x + 16, y + 20, x - 4, y + 20); g.quadraticCurveTo(x - 20, y + 18, x - 24, y + 4); g.fill(); g.stroke(); g.fillStyle = 'rgba(80,120,50,.6)'; g.beginPath(); g.ellipse(x + 8, y - 12, 8, 4, .4, 0, 7); g.fill(); }
        else if (o.type === 'pytt') { g.fillStyle = '#8a6a3a'; g.beginPath(); g.ellipse(x, y + 3, 52, 27, 0, 0, 7); g.fill(); const pg = g.createLinearGradient(0, y - 24, 0, y + 24); pg.addColorStop(0, '#9fd0ee'); pg.addColorStop(1, '#4a7ea4'); g.fillStyle = pg; g.beginPath(); g.ellipse(x, y, 48, 24, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(x - 14, y - 8, 16, 4, -0.2, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x + 10, y + 4, 10 + (this.t * 20) % 14, 4 + (this.t * 8) % 5, 0, 0, 7); g.stroke(); }
        else { D.shadow(x + 4, y + 8, 52, 10, .25); const lg = g.createLinearGradient(0, y - 12, 0, y + 12); lg.addColorStop(0, '#c49a62'); lg.addColorStop(1, '#7a5a30'); g.fillStyle = lg; g.beginPath(); g.roundRect(x - 50, y - 12, 100, 24, 12); g.fill(); g.strokeStyle = '#5a3a1a'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#e8c890'; g.beginPath(); g.ellipse(x + 46, y, 6, 11, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = 'rgba(90,58,26,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 40, y - 4); g.lineTo(x + 30, y - 5); g.moveTo(x - 30, y + 5); g.lineTo(x + 20, y + 4); g.stroke(); }
      }
      // trær og busker
      for (const t of this.trees) {
        const y = CART_Y - (t.s - s); if (y < -50 || y > 850) continue; const x = this.cx(t.s) + t.side * t.d;
        if (t.k === 'tre') { D.circ(x + 14, y + 14, t.r * 1.5, 'rgba(0,0,0,.18)'); D.bush(x, y, t.r * 1.6, '#3f8a3a'); }
        else D.bush(x, y, t.r * 0.9, '#5f9b3c');
      }
      // hest og kjerre
      const x = this.x, lean = this.vx / 340 * 0.12, step = Math.sin(this.t * (this.speed / 18));
      g.save(); g.translate(x, CART_Y); g.rotate(lean);
      // hest sett ovenfra
      D.shadow(6, -60, 32, 64, .2);
      g.fillStyle = '#5a3418';
      for (const [lx, ly, ph] of [[-13, -100, 1], [13, -100, -1], [-13, -38, -1], [13, -38, 1]]) { g.beginPath(); g.ellipse(lx, ly + step * 7 * ph, 6.5, 10, 0, 0, 7); g.fill(); g.fillStyle = '#2a1a0e'; g.beginPath(); g.ellipse(lx, ly + step * 7 * ph + 8, 5, 3, 0, 0, 7); g.fill(); g.fillStyle = '#5a3418'; }
      // hale som svinger
      g.strokeStyle = '#3a2214'; g.lineWidth = 8; g.lineCap = 'round'; const sw = Math.sin(this.t * 4) * 10; g.beginPath(); g.moveTo(0, -28); g.quadraticCurveTo(sw, -10, sw * 1.4, 2); g.stroke(); g.strokeStyle = '#5a3a24'; g.lineWidth = 3; g.beginPath(); g.moveTo(2, -26); g.quadraticCurveTo(sw + 3, -10, sw * 1.4 + 3, 0); g.stroke();
      const hb = g.createLinearGradient(-22, 0, 22, 0); hb.addColorStop(0, '#7a4824'); hb.addColorStop(.45, '#b07040'); hb.addColorStop(1, '#6a3c1c');
      g.beginPath(); g.ellipse(0, -70, 22, 44, 0, 0, 7); g.fillStyle = hb; g.fill(); g.strokeStyle = '#4d2d18'; g.lineWidth = 3; g.stroke();
      // seletøy
      g.strokeStyle = '#2b1a10'; g.lineWidth = 5; g.beginPath(); g.ellipse(0, -88, 21, 6, 0, 0, 7); g.stroke();
      g.strokeStyle = '#c0c6cc'; g.lineWidth = 2; for (const bx of [-21, 21]) { g.beginPath(); g.arc(bx, -88, 3, 0, 7); g.stroke(); }
      // hode og hals
      g.beginPath(); g.ellipse(0, -124, 13, 24, 0, 0, 7); g.fillStyle = hb; g.fill(); g.strokeStyle = '#4d2d18'; g.lineWidth = 3; g.stroke();
      g.fillStyle = '#f4efe2'; g.beginPath(); g.ellipse(0, -138, 4, 8, 0, 0, 7); g.fill();
      // man med hår
      g.fillStyle = '#2b1a10'; g.fillRect(-4, -112, 8, 54);
      g.strokeStyle = '#3a2214'; g.lineWidth = 2; for (let k = 0; k < 9; k++) { const my = -110 + k * 6, mw = Math.sin(this.t * 6 + k) * 2; g.beginPath(); g.moveTo(-3, my); g.lineTo(-9 + mw, my + 4); g.moveTo(3, my); g.lineTo(9 + mw, my + 4); g.stroke(); }
      D.circ(-9, -140, 5, '#9a5f34', '#4d2d18', 2); D.circ(9, -140, 5, '#9a5f34', '#4d2d18', 2);
      g.strokeStyle = '#6b4a2a'; g.lineWidth = 4; g.beginPath(); g.moveTo(-20, -40); g.lineTo(-40, 10); g.moveTo(20, -40); g.lineTo(40, 10); g.stroke();
      g.strokeStyle = '#2b1a10'; g.lineWidth = 2; g.beginPath(); g.moveTo(-10, -132); g.quadraticCurveTo(-30, -60, -8, 20); g.moveTo(10, -132); g.quadraticCurveTo(30, -60, 8, 20); g.stroke();
      // kjerre med planker og hjul med eiker
      D.shadow(6, 80, 76, 80, .2);
      const wa = s / 14;
      for (const [wx, wy] of [[-70, 40], [70, 40], [-70, 115], [70, 115]]) { g.save(); g.translate(wx, wy); D.rr(-9, -18, 18, 36, 6, '#4d2d18', '#2a1a0e', 2); g.strokeStyle = '#8a6a44'; g.lineWidth = 2; for (let k = 0; k < 4; k++) { const yy = ((k * 9 + wa * 9) % 36) - 18; g.beginPath(); g.moveTo(-8, yy); g.lineTo(8, yy); g.stroke(); } g.restore(); }
      D.wood(-62, 0, 124, 150, '#b5824a', 'v', 31);
      g.strokeStyle = '#6b4a2a'; g.lineWidth = 6; g.strokeRect(-62, 0, 124, 150);
      g.strokeStyle = 'rgba(255,255,255,.2)'; g.lineWidth = 2; g.strokeRect(-58, 4, 116, 142);
      D.wood(-56, 6, 112, 28, '#8a5a30', 'h', 28);
      if (this.speed > 60 && Math.random() < .3) for (const wx of [-70, 70]) this.api.fx.burst(this.x + wx, CART_Y + 140, { kind: 'puff', n: 1, speed: 40, dir: Math.PI / 2, colors: ['rgba(232,214,168,.6)'], life: .5, size: .45 });
      D.boy(0, 22, 0, 0.7, this.api.shirt, 0);
      (this.guests || []).forEach((gs, i) => this.face(g, -28 + (i % 2) * 56, 68 + Math.floor(i / 2) * 50, 18, gs));
      g.restore();
      g.restore();
      // panel med gjestene
      if (this.guests) {
        D.rr(20, 20, 110 + this.guests.length * 90, 110, 24, 'rgba(18,23,54,.85)');
        D.text('GJESTER', 75, 75, 20, '#fff');
        this.guests.forEach((gs, i) => {
          const fx = 175 + i * 90; this.face(g, fx, 64, 30, gs);
          D.rr(fx - 32, 100, 64, 12, 6, 'rgba(255,255,255,.25)'); D.rr(fx - 32, 100, 64 * gs.n / 100, 12, 6, gs.n > 70 ? '#ff7a3d' : '#7ee081');
        });
        // fremdrift
        D.rr(900, 30, 280, 26, 13, 'rgba(18,23,54,.85)'); D.rr(904, 34, 272 * Math.min(1, s / this.len), 18, 9, '#ffcf2e');
        D.text('🐴', 904 + 272 * Math.min(1, s / this.len), 43, 26);
      }
      // fort-knapp
      if (this.state === 'drive' || this.state === 'go') {
        const b = this.gasBtn(); D.circ(b.x, b.y + 6, b.r, '#3e9a41'); D.circ(b.x, b.y + (this.gas ? 4 : 0), b.r, this.gas ? '#5ccf60' : '#7ee081'); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(b.x - b.r * .2, b.y - b.r * .45 + (this.gas ? 4 : 0), b.r * .55, b.r * .25, 0, 0, 7); g.fill(); D.text('FORT', b.x, b.y + (this.gas ? 4 : 0), 30, '#0d3310');
      }
      if (this.state === 'go') D.label('KLAR... KJØR!', 600, 300, 54, '#121736', '#ffcf2e');
      if (this.flash) D.label(this.flash.txt, 600, 250, 50, '#e0457b');
      D.vignette(.25);
    }
  };
})();
