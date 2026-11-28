// Postmuseet: sorter brevene. Trykk på postkassen som passer husnummeret på brevet.
(() => {
  const N = 12, BOX_Y = 560, BOX_X = [270, 600, 930];
  const COLS = ['#e0453a', '#2f6fd6', '#3e9a41'];

  MG.games.post = {
    title: 'Sorter brevene',
    init(api) {
      this.t = 0; this.state = 'intro'; this.done = 0; this.misses = 0; this.first = 0; this.counts = [0, 0, 0];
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
      api.dialog(`<div class="row2 sayrow"><h3>SORTER BREVENE ✉️</h3></div><p>SE PÅ HUSNUMMERET PÅ BREVET.<br>${rules}<br>DRA BREVET TIL RIKTIG POSTKASSE!<br>PAKKER GIR 4 KR, OG 3 PÅ RAD GIR BONUS!</p>`,
        [['START', 1]], { sayText: 'Sorter brevene. Se på husnummeret på brevet, og dra det til postkassen der det skal. Pakker gir fire kroner, og tre riktige på rad gir bonus. ' + (this.ranges ? 'Hver postkasse tar imot et område med husnummer.' : 'Hver postkasse har sitt eget husnummer.') })
        .then(() => { this.state = 'play'; this.newLetter(); });
    },
    label(i) { const [a, b] = this.boxes[i]; return a === b ? String(a) : `${a}–${b}`; },
    newLetter() {
      if (this.done >= N) return this.end();
      const i = MG.ri(0, 2), [a, b] = this.boxes[i];
      const pk = this.done % 4 === 3;
      this.letter = { n: MG.ri(a, b), box: i, x: 600, y: -120, ty: 230, wrong: false, pk };
      this.api.say(pk ? `En pakke! Husnummer ${this.letter.n}.` : `Husnummer ${this.letter.n}.`);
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
          this.first++; this.money += L.pk ? 4 : 2; this.streak++;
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
      const [x, y, z] = this.counts;
      const ok = await a.ask(`I KASSENE LIGGER ${x}, ${y} OG ${z} BREV.<br>HVOR MANGE BREV ER DET TIL SAMMEN?`, x + y + z,
        `I postkassene ligger det ${x}, ${y} og ${z} brev. Hvor mange brev er det til sammen?`, `<span>${x}</span><span class="op">+</span><span>${y}</span><span class="op">+</span><span>${z}</span><span class="op">=</span><span class="q">?</span>`);
      a.mathResult(ok); if (!ok || !a.firstTry()) this.misses++;
      const coins = this.money + (ok ? 2 : 0);
      a.finish({ stars: MG.starsFor(this.misses), coins, text: `${this.first} AV ${N} BREV OG PAKKER HAVNET RIKTIG MED EN GANG.<br>POSTMESTEREN BETALER ${coins} KR.` });
    },
    draw(g) {
      const D = this.api.D;
      g.fillStyle = '#f3e3c3'; g.fillRect(0, 0, 1200, 800);
      g.fillStyle = '#c9a36b'; g.fillRect(0, 0, 1200, 60);
      for (let x = 0; x < 1200; x += 80) { g.fillStyle = x % 160 ? '#e8d4ac' : '#efdcb8'; g.fillRect(x, 60, 80, 400); }
      g.fillStyle = '#8a5a34'; g.fillRect(0, 440, 1200, 30); g.fillStyle = '#a77a4a'; g.fillRect(0, 470, 1200, 330);
      D.label('POSTMUSEET', 600, 30, 26, '#7a4a2a');
      // postkasser
      for (let i = 0; i < 3; i++) {
        const x = BOX_X[i], y = BOX_Y;
        D.rr(x - 110, y - 120, 220, 260, 26, COLS[i], '#121736', 4);
        D.rr(x - 75, y - 70, 150, 22, 11, '#121736');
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
          D.rr(-150, -95, 300, 190, 10, '#c79a5a', '#6b4a2a', 4);
          g.fillStyle = '#e0453a'; g.fillRect(-12, -95, 24, 190); g.fillRect(-150, -12, 300, 24);
          D.rr(-110, 20, 220, 70, 10, '#fff', '#6b4a2a', 3);
          D.text('PAKKE · 4 KR', 0, -60, 20, '#fff');
        } else {
          D.rr(-150, -90, 300, 180, 12, '#fff', '#121736', 4);
          g.strokeStyle = '#c9ccd6'; g.lineWidth = 3; g.beginPath(); g.moveTo(-150, -90); g.lineTo(0, 10); g.lineTo(150, -90); g.stroke();
          D.rr(80, -75, 50, 60, 6, '#e0457b');
        }
        D.text('HUSNUMMER', 0, 30, 20, '#6b6f80');
        D.text(String(L.n), 0, 68, 50, '#121736');
        g.restore();
      }
      for (const s of this.stars) { g.globalAlpha = 1 - s.t / 0.9; MG.emo(g, '⭐', s.x, s.y, 28); g.globalAlpha = 1; }
      D.rr(20, 75, 250, 50, 25, 'rgba(18,23,54,.85)'); D.text(`✉ ${this.done} / ${N}`, 145, 101, 26, '#fff');
      D.rr(930, 75, 250, 50, 25, '#ffcf2e'); D.text(`${this.money} KR`, 1055, 101, 26, '#121736');
      if (this.streak >= 2 && !this.flash) D.text('🔥'.repeat(Math.min(5, this.streak)), 1055, 145, 24);
      if (this.flash) D.label(this.flash.txt, 600, 410, 34, this.flash.good ? '#3e9a41' : '#e0457b');
      else if (this.state === 'play') D.label('DRA BREVET TIL RIKTIG POSTKASSE!', 600, 410, 26);
    }
  };
})();
