// Hest og kjerre fra Bjørnstad: kjør gjestene rundt gården. Kjører du ustøtt, blir de kvalme og vil ha pengene tilbake.
(() => {
  const CART_Y = 560, ROAD_W = 250;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const COLS = ['#e0453a', '#2f6fd6', '#ffcf2e', '#8e4fd6', '#ff8a1e', '#3e9a41'];
  const HAIR = ['#7a4a1e', '#f2d16b', '#2b1a10', '#b5523b', '#9a9a9a'];

  MG.games.kjerre = {
    title: 'Hest og kjerre',
    pauseOnDialog: true,
    init(api) {
      this.t = 0; this.state = 'intro'; this.s = 0; this.x = 600; this.vx = 0; this.speed = 0; this.gas = false; this.steerX = null; this.keys = {};
      this.flash = null; this.shake = 0; this.trees = [];
      for (let i = 0; i < 160; i++) this.trees.push({ s: i * 70 + rnd(0, 60), side: Math.random() < 0.5 ? -1 : 1, d: rnd(170, 520), r: rnd(18, 34), k: Math.random() < 0.3 ? 'busk' : 'tre' });
      this.choose();
    },
    async choose() {
      const a = this.api, n = 2 + Math.floor(Math.random() * 3);
      const v = await a.dialog(`<div class="row2 sayrow"><h3>${n} GJESTER VENTER!</h3></div><p>${'🧑'.repeat(n)}</p><p>KJØR FORSIKTIG I SVINGENE OG UNNGÅ STEINER OG SØLEPYTTER.<br>STYR MED FINGEREN. HOLD «FORT» FOR Å KJØRE FORTERE.</p>`,
        [['KORT TUR · 10 KR', 1], ['LANG TUR · 20 KR', 2, 'alt']],
        { sayText: `${n} gjester venter. Kort tur koster 10 kroner, lang tur koster 20 kroner. Kjør forsiktig i svingene, og unngå steiner og sølepytter. Styr med fingeren, og hold fort for å kjøre fortere.` });
      this.fare = v === 2 ? 20 : 10; this.len = v === 2 ? 7200 : 4200; this.amp = v === 2 ? 1 : 0.7;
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
          o.hit = true; this.shake = 0.35;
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
      const net = (n - sick) * F, stars = sick === 0 ? 3 : sick === 1 ? 2 : 1;
      a.finish({ stars, coins: net + bonus, text: (sick ? `${sick} AV ${n} GJESTER BLE KVALME.` : 'INGEN BLE KVALME. FLOTT KJØRT!') + `<br>DU TJENTE ${net} KR.` + (bonus ? '<br>+2 KR FOR RIKTIG REGNING!' : '') });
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
      g.fillStyle = '#86c45e'; g.fillRect(-10, -10, 1220, 820);
      g.fillStyle = '#93cc69'; for (let i = 0; i < 30; i++) { const ys = ((i * 137 - s) % 900 + 900) % 900 - 50; g.beginPath(); g.ellipse((i * 311) % 1200, 800 - ys, 60, 30, 0, 0, 7); g.fill(); }
      // veien
      const pts = [];
      for (let y = -20; y <= 820; y += 10) pts.push([this.cx(s + (CART_Y - y)), y]);
      g.fillStyle = '#d9b77a'; g.beginPath();
      pts.forEach(([x, y], i) => i ? g.lineTo(x - ROAD_W / 2, y) : g.moveTo(x - ROAD_W / 2, y));
      for (let i = pts.length - 1; i >= 0; i--) g.lineTo(pts[i][0] + ROAD_W / 2, pts[i][1]);
      g.closePath(); g.fill(); g.strokeStyle = '#b8955a'; g.lineWidth = 5; g.stroke();
      g.strokeStyle = 'rgba(150,110,60,.35)'; g.lineWidth = 6;
      for (const o of [-45, 45]) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x + o, y) : g.moveTo(x + o, y)); g.stroke(); }
      // mål
      if (this.len) { const fy = CART_Y - (this.len - s); if (fy > -40 && fy < 840) { const fx = this.cx(this.len); for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? '#fff' : '#121736'; g.fillRect(fx - ROAD_W / 2 + i * ROAD_W / 10, fy - 10, ROAD_W / 10, 20); } D.label('BJØRNSTAD', fx, fy - 40, 26, '#3e9a41'); } }
      // hindringer
      for (const o of this.obs || []) {
        const y = CART_Y - (o.s - s); if (y < -40 || y > 840) continue; const x = this.cx(o.s) + o.off;
        if (o.type === 'stein') { D.circ(x, y, 24, '#9aa0a6', '#5c6268', 3); D.circ(x - 7, y - 7, 7, '#b8bdc2'); }
        else if (o.type === 'pytt') { g.fillStyle = '#6a9ec4'; g.beginPath(); g.ellipse(x, y, 48, 24, 0, 0, 7); g.fill(); g.strokeStyle = '#4a7ea4'; g.lineWidth = 3; g.stroke(); }
        else { g.fillStyle = '#b8955a'; g.beginPath(); g.ellipse(x, y, 50, 12, 0, 0, 7); g.fill(); g.strokeStyle = '#8a6a3a'; g.lineWidth = 3; g.stroke(); }
      }
      // trær og busker
      for (const t of this.trees) {
        const y = CART_Y - (t.s - s); if (y < -50 || y > 850) continue; const x = this.cx(t.s) + t.side * t.d;
        if (t.k === 'tre') { D.circ(x + 6, y + 6, t.r, 'rgba(0,0,0,.18)'); D.circ(x, y, t.r, '#3f8a3a'); D.circ(x - t.r * .3, y - t.r * .3, t.r * .5, '#56a24c'); }
        else D.circ(x, y, t.r * 0.7, '#5f9b3c');
      }
      // hest og kjerre
      const x = this.x, lean = this.vx / 340 * 0.12, step = Math.sin(this.t * (this.speed / 18));
      g.save(); g.translate(x, CART_Y); g.rotate(lean);
      // hest
      g.fillStyle = '#7a4a2a';
      for (const [lx, ly, ph] of [[-12, -96, 1], [12, -96, -1], [-12, -40, -1], [12, -40, 1]]) { g.beginPath(); g.ellipse(lx, ly + step * 6 * ph, 6, 9, 0, 0, 7); g.fill(); }
      g.beginPath(); g.ellipse(0, -70, 22, 44, 0, 0, 7); g.fillStyle = '#9a5f34'; g.fill(); g.strokeStyle = '#4d2d18'; g.lineWidth = 3; g.stroke();
      g.beginPath(); g.ellipse(0, -122, 13, 22, 0, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#3a2214'; g.fillRect(-4, -110, 8, 52);
      D.circ(-8, -138, 5, '#9a5f34', '#4d2d18', 2); D.circ(8, -138, 5, '#9a5f34', '#4d2d18', 2);
      g.strokeStyle = '#5a3414'; g.lineWidth = 4; g.beginPath(); g.moveTo(-20, -40); g.lineTo(-40, 10); g.moveTo(20, -40); g.lineTo(40, 10); g.stroke();
      // kjerre
      D.rr(-62, 0, 124, 150, 10, '#b5824a', '#6b4a2a', 4);
      D.circ(-70, 40, 14, '#4d2d18'); D.circ(70, 40, 14, '#4d2d18'); D.circ(-70, 115, 14, '#4d2d18'); D.circ(70, 115, 14, '#4d2d18');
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
        const b = this.gasBtn(); D.circ(b.x, b.y + 6, b.r, '#3e9a41'); D.circ(b.x, b.y + (this.gas ? 4 : 0), b.r, this.gas ? '#5ccf60' : '#7ee081'); D.text('FORT', b.x, b.y + (this.gas ? 4 : 0), 30, '#0d3310');
      }
      if (this.state === 'go') D.label('KLAR... KJØR!', 600, 300, 54, '#121736', '#ffcf2e');
      if (this.flash) D.label(this.flash.txt, 600, 250, 50, '#e0457b');
    }
  };
})();
