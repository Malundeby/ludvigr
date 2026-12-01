// Postmuseet: sorter brevene. Trykk på postkassen som passer husnummeret på brevet.
(() => {
  const TIME = 45, BOX_Y = 560, BOX_X = [270, 600, 930];
  const COLS = ['#e0453a', '#2f6fd6', '#3e9a41'];

  MG.games.post = {
    title: 'Sorter brevene',
    init(api) {
      this.t = 0; this.left = TIME; this.state = 'intro'; this.done = 0; this.misses = 0; this.first = 0; this.counts = [0, 0, 0];
      this.flash = null; this.fly = null; this.shake = 0; this.money = 0; this.streak = 0; this.drag = null; this.stars = [];
      const lvl = api.math();
      this.ranges = lvl >= 3;
      if (this.ranges) {
        const top = MG.MAX[lvl], step = Math.round(top / 3);
        this.boxes = [[1, step - 1], [step, 2 * step - 1], [2 * step, top]];
      } else {
        const max = lvl <= 1 ? 20 : 100, set = new Set();
        while (set.size < 3) set.add(MG.ri(1, max));
        this.boxes = [...set].sort((a, b) => a - b).map(n => [n, n]);
      }
      const rules = this.ranges ? 'HVER POSTKASSE TAR IMOT ET OMRÅDE MED HUSNUMMER.' : 'HVER POSTKASSE HAR SITT HUSNUMMER.';
      api.dialog(`<div class="row2 sayrow"><h3>SORTER BREVENE ✉️</h3></div><p>SE PÅ HUSNUMMERET PÅ BREVET.<br>${rules}<br>DRA BREVET TIL RIKTIG POSTKASSE!<br>⏱ DU HAR 45 SEKUNDER. SORTER SÅ MANGE DU RAKKER!<br>PAKKER GIR 4 KR, REGNEBREV 3 KR, OG 3 PÅ RAD GIR BONUS!</p>`,
        [['START', 1]], { sayText: 'Sorter brevene. Se på husnummeret på brevet, og dra det til postkassen der det skal. Du har 45 sekunder, så sorter så mange du rekker. Pakker gir fire kroner, regnebrev tre kroner, og tre riktige på rad gir bonus. ' + (this.ranges ? 'Hver postkasse tar imot et område med husnummer.' : 'Hver postkasse har sitt eget husnummer.') })
        .then(() => { this.state = 'play'; this.newLetter(); });
    },
    label(i) { const [a, b] = this.boxes[i]; return a === b ? String(a) : `${a}–${b}`; },
    newLetter() {
      if (this.state !== 'play') return;
      const i = MG.ri(0, 2), [a, b] = this.boxes[i];
      const pk = this.done % 4 === 3;
      this.letter = { n: MG.ri(a, b), box: i, x: 600, y: -120, ty: 230, wrong: false, pk };
      // etter hvert kommer brev der husnummeret er skrevet som et regnestykke (tidligere jo flere stjerner man har)
      const L = this.letter, from = 6 - this.api.level() * 2;
      if (!pk && this.done >= from && this.done % 3 === 1 && L.n >= 10) { const t = L.n >= 30 ? MG.ri(1, 4) * 10 : MG.ri(1, Math.floor(L.n / 2)); L.sum = [t, L.n - t]; }
      this.api.say(L.sum ? `Regnebrev! Husnummer ${L.sum[0]} pluss ${L.sum[1]}.` : pk ? `En pakke! Husnummer ${L.n}.` : `Husnummer ${L.n}.`);
    },
    boxAt(x, y) { for (let i = 0; i < 3; i++) if (Math.abs(x - BOX_X[i]) < 130 && y > BOX_Y - 170 && y < BOX_Y + 200) return i; return -1; },
    down(x, y) {
      const L = this.letter;
      if (this.state !== 'play' || !L || this.fly || L.y < L.ty - 5) return;
      // dra brevet, eller trykk rett på en postkasse
      if (Math.abs(x - L.x) < 160 && Math.abs(y - L.y) < 100) { this.drag = { dx: L.x - x, dy: L.y - y }; return; }
      const i = this.boxAt(x, y); if (i >= 0) this.choose(i);
    },
    move(x, y) { if (this.drag && this.letter) { this.letter.x = x + this.drag.dx; this.letter.y = y + this.drag.dy; } },
    up(x, y) {
      if (!this.drag) return; this.drag = null;
      const i = this.boxAt(x, y);
      if (i >= 0) this.choose(i); else this.home();
    },
    home() { const L = this.letter; if (L) { L.back = { x: L.x, y: L.y, t: 0 }; } },
    key(k, d) { if (d && /^[1-3]$/.test(k)) this.down(BOX_X[+k - 1], BOX_Y); },
    choose(i) {
      const a = this.api, L = this.letter;
      if (i === L.box) {
        a.sfx('coin');
        if (!L.wrong) {
          this.first++; this.money += L.pk ? 4 : L.sum ? 3 : 2; this.streak++;
          if (this.streak % 3 === 0) { this.money++; this.flash = { txt: `${this.streak} PÅ RAD! +1 KR ⭐`, t: 1.4, good: true }; a.sfx('win'); }
        } else this.streak = 0;
        for (let k = 0; k < 8; k++) this.stars.push({ x: BOX_X[i], y: BOX_Y - 100, vx: MG.rnd(-200, 200), vy: MG.rnd(-380, -150), t: 0 });
        this.fly = { i, t: 0, x0: L.x, y0: L.y }; this.counts[i]++;
      } else {
        a.sfx('bad'); this.misses++; L.wrong = true; this.shake = 0.4; this.streak = 0; this.home();
        this.flash = { txt: 'FEIL KASSE, PRØV IGJEN!', t: 1.4 };
        a.say(`Husnummer ${L.n} skal ikke dit. Prøv igjen!`);
      }
    },
    update(dt) {
      this.t += dt;
      if (this.flash) { this.flash.t -= dt; if (this.flash.t <= 0) this.flash = null; }
      if (this.shake > 0) this.shake -= dt;
      if (this.state === 'play') { const before = Math.ceil(this.left); this.left -= dt; if (Math.ceil(this.left) !== before && this.left <= 5 && this.left > 0) this.api.sfx('tick'); if (this.left <= 0) { this.left = 0; return this.end(); } }
      const L = this.letter;
      if (!L) return;
      this.stars = this.stars.filter(s => { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 900 * dt; return s.t < 0.9; });
      if (L.back && !this.drag) { L.back.t += dt / 0.25; const k = Math.min(1, L.back.t); L.x = L.back.x + (600 - L.back.x) * k; L.y = L.back.y + (L.ty - L.back.y) * k; if (k >= 1) L.back = null; }
      if (!this.fly && !this.drag && !L.back && L.y < L.ty) L.y = Math.min(L.ty, L.y + dt * 900);
      if (this.fly) {
        const f = this.fly; f.t += dt / 0.45;
        L.x = f.x0 + (BOX_X[f.i] - f.x0) * f.t; L.y = f.y0 + (BOX_Y - 40 - f.y0) * f.t;
        if (f.t >= 1) { this.fly = null; this.letter = null; this.done++; setTimeout(() => { if (!this.dead) this.newLetter(); }, 250); }
      }
    },
    async end() {
      this.state = 'done'; const a = this.api;
      this.letter = null; this.drag = null; this.fly = null;
      const [x, y, z] = this.counts;
      const ok = true || await a.ask(`I KASSENE LIGGER ${x}, ${y} OG ${z} BREV.<br>HVOR MANGE BREV ER DET TIL SAMMEN?`, x + y + z,
        `I postkassene ligger det ${x}, ${y} og ${z} brev. Hvor mange brev er det til sammen?`, `<span>${x}</span><span class="op">+</span><span>${y}</span><span class="op">+</span><span>${z}</span><span class="op">=</span><span class="q">?</span>`);
      a.mathResult(ok); if (!ok || !a.firstTry()) this.misses++;
      const coins = this.money + (ok ? 2 : 0);
      const n = x + y + z;
      a.finish({ stars: n >= 14 && this.misses <= 2 ? 3 : n >= 8 ? 2 : 1, coins: this.money, score: n, text: `DU SORTERTE ${n} BREV OG PAKKER PÅ 45 SEKUNDER.<br>POSTMESTEREN BETALER ${this.money} KR.`, sayText: `Du sorterte ${n} brev og pakker. Postmesteren betaler ${this.money} kroner.` });
    },
    draw(g) {
      const D = this.api.D;
      D.img(D.tex('postrom', 1200, 800, (c, W, H, R) => {
        // panelvegg med brystpanel, gulv og takbjelke
        for (let x = 0; x < W; x += 80) { c.fillStyle = x % 160 ? '#e8d4ac' : '#efdcb8'; c.fillRect(x, 60, 80, 400); c.fillStyle = 'rgba(0,0,0,.06)'; c.fillRect(x + 76, 60, 4, 400); c.fillStyle = 'rgba(255,255,255,.3)'; c.fillRect(x, 60, 3, 400); }
        const lg = c.createRadialGradient(600, 120, 40, 600, 220, 600); lg.addColorStop(0, 'rgba(255,240,190,.45)'); lg.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = lg; c.fillRect(0, 60, W, 400);
        // postsorteringshyller på veggen
        for (const hx of [40, 1000]) { c.fillStyle = '#7a4a2a'; c.fillRect(hx, 150, 160, 220); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = '#4d2d18'; c.fillRect(hx + 8 + i * 38, 158 + j * 52, 32, 44); if (R() < .6) { c.fillStyle = R() < .5 ? '#fff' : '#f4e6c8'; c.fillRect(hx + 12 + i * 38, 170 + j * 52, 24, 30); c.fillStyle = '#e0457b'; c.fillRect(hx + 28 + i * 38, 172 + j * 52, 6, 7); } } }
        // gammel klokke
        c.fillStyle = '#6b4422'; c.beginPath(); c.arc(600, 170, 46, 0, 7); c.fill(); c.fillStyle = '#fff6d6'; c.beginPath(); c.arc(600, 170, 38, 0, 7); c.fill(); c.strokeStyle = '#121736'; c.lineWidth = 2; for (let k = 0; k < 12; k++) { const an = k * .5236; c.beginPath(); c.moveTo(600 + Math.cos(an) * 30, 170 + Math.sin(an) * 30); c.lineTo(600 + Math.cos(an) * 35, 170 + Math.sin(an) * 35); c.stroke(); }
        c.lineWidth = 4; c.beginPath(); c.moveTo(600, 170); c.lineTo(600, 146); c.moveTo(600, 170); c.lineTo(618, 178); c.stroke();
        // takbjelke og list
        c.fillStyle = '#c9a36b'; c.fillRect(0, 0, W, 60); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(0, 56, W, 6);
        c.fillStyle = '#8a5a34'; c.fillRect(0, 440, W, 30); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(0, 440, W, 3);
      }), 0, 0, 1200, 800);
      D.wood(0, 470, 1200, 330, '#a77a4a', 'h', 40);
      g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(0, 470, 1200, 16);
      D.label('POSTMUSEET', 600, 30, 26, '#7a4a2a');
      // postkasser
      for (let i = 0; i < 3; i++) {
        const x = BOX_X[i], y = BOX_Y;
        D.shadow(x + 8, y + 150, 120, 14, .3);
        const bg = g.createLinearGradient(x - 110, 0, x + 110, 0); bg.addColorStop(0, D.shadeCol(COLS[i], 0.25)); bg.addColorStop(.35, COLS[i]); bg.addColorStop(1, D.shadeCol(COLS[i], -0.3));
        D.rr(x - 110, y - 120, 220, 260, 26, bg, '#121736', 4);
        D.rr(x - 118, y - 132, 236, 40, 20, D.shadeCol(COLS[i], -0.15), '#121736', 4); D.gloss(x - 114, y - 128, 228, 32, 16, .45);
        g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.roundRect(x - 98, y - 84, 14, 200, 7); g.fill();
        D.rr(x - 75, y - 70, 150, 22, 11, '#121736'); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x - 70, y - 50, 140, 2);
        MG.emo(g, '📯', x + 70, y - 20, 26);
        g.fillStyle = '#ffcf2e'; g.beginPath(); g.moveTo(x - 40, y + 40); g.lineTo(x + 40, y + 40); g.lineTo(x, y + 70); g.closePath(); g.fill();
        D.rr(x - 90, y + 90, 180, 40, 14, '#fff', '#121736', 3);
        D.text(this.label(i), x, y + 111, this.ranges ? 26 : 32, '#121736');
        if (this.counts[i]) D.text('✉ ' + this.counts[i], x, y - 92, 22, '#fff');
        D.text(String(i + 1), x + 85, y - 95, 18, 'rgba(255,255,255,.6)');
      }
      // brevet
      const L = this.letter;
      if (L) {
        const sx = this.shake > 0 ? Math.sin(this.t * 60) * 10 : 0, k = this.fly ? 1 - this.fly.t * 0.6 : 1;
        g.save(); g.translate(L.x + sx, L.y); g.scale(k, k);
        if (this.drag) g.scale(1.08, 1.08);
        if (L.pk) {
          g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.roundRect(-140, -82, 300, 190, 10); g.fill();
          const pg = g.createLinearGradient(0, -95, 0, 95); pg.addColorStop(0, '#d9ae6e'); pg.addColorStop(1, '#a87a40'); D.rr(-150, -95, 300, 190, 10, pg, '#6b4a2a', 4);
          g.strokeStyle = 'rgba(107,74,42,.3)'; g.lineWidth = 2; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(-140 + k * 50, -90); g.lineTo(-150 + k * 50, 90); g.stroke(); }
          g.fillStyle = '#e0453a'; g.fillRect(-12, -95, 24, 190); g.fillRect(-150, -12, 300, 24);
          g.fillStyle = '#e0453a'; g.beginPath(); g.ellipse(-22, -18, 20, 10, -0.5, 0, 7); g.ellipse(22, -18, 20, 10, 0.5, 0, 7); g.fill(); g.strokeStyle = '#8a1f17'; g.lineWidth = 2; g.stroke();
          D.rr(-110, 20, 220, 70, 10, '#fff', '#6b4a2a', 3);
          D.text('PAKKE · 4 KR', 0, -60, 20, '#fff');
        } else {
          g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.roundRect(-140, -78, 300, 180, 12); g.fill();
          const eg = g.createLinearGradient(0, -90, 0, 90); eg.addColorStop(0, '#fffdf6'); eg.addColorStop(1, '#efe6d2'); D.rr(-150, -90, 300, 180, 12, eg, '#121736', 4);
          g.fillStyle = 'rgba(0,0,0,.05)'; g.beginPath(); g.moveTo(-148, -88); g.lineTo(0, 10); g.lineTo(148, -88); g.fill();
          g.strokeStyle = '#c9ccd6'; g.lineWidth = 3; g.beginPath(); g.moveTo(-150, -90); g.lineTo(0, 10); g.lineTo(150, -90); g.stroke();
          D.circ(0, 4, 13, '#b5232a', '#7a1218', 2); g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.arc(-4, 0, 4, 0, 7); g.fill();
          // frimerke med takket kant
          g.fillStyle = '#fff'; g.fillRect(76, -79, 58, 68); for (let k = 0; k < 6; k++) { D.circ(76 + k * 11.6, -79, 3, '#efe6d2'); D.circ(76 + k * 11.6, -11, 3, '#efe6d2'); }
          D.rr(80, -75, 50, 60, 4, '#e0457b'); MG.emo(g, '🦌', 105, -45, 30);
          g.strokeStyle = 'rgba(18,23,54,.5)'; g.lineWidth = 2; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(40, -66 + k * 10); g.quadraticCurveTo(60, -72 + k * 10, 82, -66 + k * 10); g.stroke(); }
        }
        D.text('HUSNUMMER', 0, 30, 20, '#6b6f80');
        if (L.sum) { D.text(`${L.sum[0]} + ${L.sum[1]}`, 0, 68, 44, '#2f6fd6'); D.label('REGNEBREV +3 KR', 0, -60, 18, '#2f6fd6'); } else D.text(String(L.n), 0, 68, 50, '#121736');
        g.restore();
      }
      for (const s of this.stars) { if (!s.fx) { s.fx = 1; this.api.fx.burst(s.x, s.y, { kind: 'star', n: 3, speed: 140 }); } g.globalAlpha = 1 - s.t / 0.9; MG.emo(g, '⭐', s.x, s.y, 28); g.globalAlpha = 1; }
      D.rr(20, 75, 250, 50, 25, this.left <= 10 && this.state === 'play' ? '#e0457b' : 'rgba(18,23,54,.85)'); D.text(`⏱ ${Math.ceil(this.left)}   ✉ ${this.done}`, 145, 101, 26, '#fff'); if (this.state === 'play') this.api.bestBadge(600, 30, this.done);
      D.rr(930, 75, 250, 50, 25, '#ffcf2e'); D.text(`${this.money} KR`, 1055, 101, 26, '#121736');
      if (this.streak >= 2 && !this.flash) D.text('🔥'.repeat(Math.min(5, this.streak)), 1055, 145, 24);
      if (this.flash) D.label(this.flash.txt, 600, 410, 34, this.flash.good ? '#3e9a41' : '#e0457b');
      else if (this.state === 'play') D.label('DRA BREVET TIL RIKTIG POSTKASSE!', 600, 410, 26);
      D.vignette(.2);
    }
  };
})();
