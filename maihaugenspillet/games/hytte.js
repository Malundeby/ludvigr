// Hyttegrenda: bygg en hytte. Trykk for å slippe stokken på veggen. Halvveis: hvor mange stokker mangler?
(() => {
  const BASE = 700, LH = 42, LW = 380, OK = 95;

  MG.games.hytte = {
    snow: true, title: 'Bygg en hytte',
    init(api) {
      this.t = 0; this.state = 'intro'; this.stack = []; this.rolled = 0; this.qmiss = 0; this.correct = 0;
      this.sx = 600; this.dir = 1; this.speed = 260; this.drop = null; this.rolls = []; this.flash = null; this.cam = 0; this.roof = 0; this.asked = false; this.perfect = 0; this.shakeT = 0; this.spark = []; this.smoke = [];
      const lvl = api.math(); this.n = lvl <= 1 ? 8 : lvl <= 2 ? 10 : lvl <= 3 ? 12 : 14;
      api.dialog(`<div class="row2 sayrow"><h3>BYGG EN HYTTE 🏡</h3></div><p>STOKKEN GLIR FRAM OG TILBAKE.<br>TRYKK FOR Å SLIPPE DEN RETT PÅ VEGGEN.<br>RETT PÅ MIDTEN GIR PERFEKT OG 1 KR EKSTRA.<br>HYTTA TRENGER ${this.n} STOKKER.</p>`,
        [['START', 1]], { sayText: `Bygg en hytte. Stokken glir fram og tilbake. Trykk for å slippe den rett på veggen. Hytta trenger ${this.n} stokker.` })
        .then(() => { this.state = 'play'; });
    },
    down() { this.press(); }, key(k, d) { if (d && (k === ' ' || k === 'Enter')) this.press(); },
    press() {
      if (this.state !== 'play' || this.drop) return;
      this.drop = { x: this.sx, y: 150 - this.cam, vy: 0 }; this.api.sfx('pop');
    },
    topY() { return BASE - this.stack.length * LH; },
    update(dt) {
      this.t += dt;
      if (this.flash) { this.flash.t -= dt; if (this.flash.t <= 0) this.flash = null; }
      this.rolls = this.rolls.filter(r => { r.t += dt; r.x += r.vx * dt; r.y += r.vy * dt; r.vy += 1500 * dt; r.a += r.vx * dt / 40; return r.t < 1.5; });
      if (this.shakeT > 0) this.shakeT -= dt;
      this.spark = this.spark.filter(p => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 600 * dt; return p.t < 0.9; });
      if (this.roof >= 1 && Math.random() < dt * 4) this.smoke.push({ x: 690, y: this.topY() + LH / 2 - 125, t: 0 });
      this.smoke = this.smoke.filter(p => { p.t += dt; p.y -= 40 * dt; p.x += 15 * dt; return p.t < 2.5; });
      const want = Math.max(0, this.stack.length * LH - 380); this.cam += (want - this.cam) * Math.min(1, dt * 4);
      if (this.state === 'roof') { this.roof = Math.min(1, this.roof + dt * 0.8); return; }
      if (this.state !== 'play') return;
      if (!this.drop) {
        this.sx += this.dir * this.speed * dt;
        if (this.sx > 960) { this.sx = 960; this.dir = -1; } if (this.sx < 240) { this.sx = 240; this.dir = 1; }
      } else {
        const d = this.drop; d.vy += 2200 * dt; d.y += d.vy * dt;
        const land = this.topY() - LH / 2;
        if (d.y >= land) {
          const off = d.x - 600;
          if (Math.abs(off) <= OK) {
            this.stack.push(off * 0.35); this.api.sfx('chop'); for (const ex of [-1, 1]) this.api.fx.burst(d.x + ex * LW / 2, land + LH / 2 + this.cam, { kind: 'puff', n: 4, speed: 80, colors: ['#e6dccb', '#fff'] }); this.api.fx.burst(d.x, land + this.cam, { kind: 'chip', n: 6, speed: 220, up: 150 });
            this.speed = Math.min(520, this.speed + 22);
            this.shakeT = 0.15;
            if (Math.abs(off) < 25) { this.perfect++; this.flash = { txt: 'PERFEKT! +1 KR', t: 0.9 }; this.api.sfx('coin'); for (let k = 0; k < 10; k++) this.spark.push({ x: 600 + MG.rnd(-180, 180), y: this.topY() + LH, vx: MG.rnd(-80, 80), vy: MG.rnd(-300, -120), t: 0 }); }
            this.drop = null; this.after();
          } else {
            this.rolled++; this.api.sfx('bad'); this.api.fx.burst(d.x, land + this.cam, { kind: 'chip', n: 8, speed: 260, up: 200 }); this.flash = { txt: 'DEN RULLET AV!', t: 1 };
            this.rolls.push({ x: d.x, y: land, vx: off > 0 ? 420 : -420, vy: -200, a: 0, t: 0 }); this.drop = null;
          }
        }
      }
    },
    after() {
      const c = this.stack.length;
      if (c >= this.n) { this.state = 'busy'; setTimeout(() => { if (!this.dead) this.finishRoof(); }, 500); return; }
      if (!this.asked && c >= Math.floor(this.n / 2)) { this.asked = true; this.state = 'busy'; setTimeout(() => { if (!this.dead) this.askMissing(); }, 500); }
    },
    async askMissing() {
      const a = this.api, c = this.stack.length;
      const ok = await a.ask(`HYTTA TRENGER ${this.n} STOKKER.<br>DU HAR ${c}. HVOR MANGE MANGLER?`, this.n - c,
        `Hytta trenger ${this.n} stokker. Du har ${c}. Hvor mange mangler?`, `<span>${this.n}</span><span class="op">−</span><span>${c}</span><span class="op">=</span><span class="q">?</span>`);
      a.mathResult(ok); if (!ok || !a.firstTry()) this.qmiss++; if (ok) this.correct++;
      this.state = 'play';
    },
    async finishRoof() {
      const a = this.api; this.state = 'roof'; a.say('Veggen er ferdig! Nå kommer taket.');
      await new Promise(r => setTimeout(r, 1500)); if (this.dead) return;
      const t = MG.task(a.math());
      const q = t.op === '+' ? `PÅ TAKET LEGGER DU ${t.a} TORV PÅ DEN ENE SIDEN<br>OG ${t.b} PÅ DEN ANDRE. HVOR MANGE TIL SAMMEN?` : `DU HADDE ${t.a} TORV OG LA ${t.b} PÅ TAKET.<br>HVOR MANGE HAR DU IGJEN?`;
      const sp = t.op === '+' ? `På taket legger du ${t.a} torv på den ene siden og ${t.b} på den andre. Hvor mange blir det til sammen?` : `Du hadde ${t.a} torv og la ${t.b} på taket. Hvor mange har du igjen?`;
      const ok = await a.ask(q, t.ans, sp, `<span>${t.a}</span><span class="op">${t.op}</span><span>${t.b}</span><span class="op">=</span><span class="q">?</span>`);
      a.mathResult(ok); if (!ok || !a.firstTry()) this.qmiss++; if (ok) this.correct++;
      // velg farge på døra. Hytta blir stående i hyttegrenda til neste gang.
      const cols = { '#e0453a': 'RØD', '#2f6fd6': 'BLÅ', '#3e9a41': 'GRØNN', '#ffcf2e': 'GUL' };
      const col = await a.dialog('<div class="row2 sayrow"><h3>HVILKEN FARGE SKAL DØRA HA? 🚪</h3></div><p>HYTTA BLIR STÅENDE I HYTTEGRENDA.</p>', Object.keys(cols).map(c => [cols[c], c]), { sayText: 'Hvilken farge skal døra ha? Hytta blir stående i hyttegrenda.' });
      if (this.dead) return;
      this.doorCol = col || '#6b4a2a'; a.sfx('good');
      const d = a.opts.data || {}; d.cabins = (d.cabins || []).concat([this.doorCol]).slice(-6);
      await new Promise(r => setTimeout(r, 900)); if (this.dead) return;
      const coins = this.stack.length * 2 + this.correct * 3 + this.perfect;
      a.finish({ stars: MG.starsFor(this.qmiss + Math.floor(this.rolled / 2)), coins, text: `HYTTA ER FERDIG! 🏡<br>${this.perfect ? `${this.perfect} PERFEKTE STOKKER! ` : ''}${this.rolled ? `${this.rolled} RULLET AV. ` : ''}DU TJENTE ${coins} KR.` });
    },
    log(g, x, y, w, a) {
      const D = this.api.D;
      g.save(); g.translate(x, y); if (a) g.rotate(a);
      const lg = g.createLinearGradient(0, -LH / 2, 0, LH / 2); lg.addColorStop(0, '#c48a52'); lg.addColorStop(.35, '#a0703f'); lg.addColorStop(1, '#6b4422');
      D.rr(-w / 2, -LH / 2, w, LH, LH / 2, lg, '#4a2e18', 3);
      // bark og årer
      g.strokeStyle = 'rgba(70,40,20,.45)'; g.lineWidth = 2;
      for (let k = 0; k < 4; k++) { const yy = -LH / 2 + 8 + k * 8; g.beginPath(); g.moveTo(-w / 2 + 26 + k * 13, yy); g.bezierCurveTo(-w / 6, yy + 2, w / 6, yy - 3, w / 2 - 26 - k * 9, yy + 1); g.stroke(); }
      g.fillStyle = 'rgba(70,40,20,.5)'; g.beginPath(); g.ellipse(-w / 5, 2, 6, 4, 0, 0, 7); g.ellipse(w / 4, -4, 5, 3, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,240,200,.25)'; g.fillRect(-w / 2 + 20, -LH / 2 + 4, w - 40, 4);
      // endeved med årringer
      for (const ex of [-w / 2 + 8, w / 2 - 8]) {
        g.fillStyle = '#e8c890'; g.beginPath(); g.ellipse(ex, 0, 11, LH / 2 - 3, 0, 0, 7); g.fill(); g.strokeStyle = '#8a5a30'; g.lineWidth = 2; g.stroke();
        g.strokeStyle = 'rgba(138,90,48,.6)'; g.lineWidth = 1.2; for (let r = 1; r < 4; r++) { g.beginPath(); g.ellipse(ex, 0, r * 2.6, r * 4.6, 0, 0, 7); g.stroke(); }
      }
      g.restore();
    },
    draw(g) {
      const D = this.api.D;
      D.sky(0, 0, 1200, 800, { n: 5 });
      g.save(); g.translate(this.shakeT > 0 ? Math.sin(this.t * 90) * 4 : 0, this.cam);
      D.mountains(300, 430, ['#a9c0d8', '#7aa76f', '#5f8f4a'], 11);
      D.grass(0, BASE + LH / 2, 1200, 400, '#86c45e');
      // hyttene du har bygget før står i lia
      (this.api.opts.data && this.api.opts.data.cabins || []).forEach((c, i) => {
        const hx = [90, 1110, 270, 940, 180, 1030][i], hy = 445 + (i % 2) * 20 + (i > 3 ? 40 : 0), k = 0.32;
        g.save(); g.translate(hx, hy); g.scale(k * 2.6, k * 2.6);
        g.fillStyle = '#8a5a30'; g.fillRect(-30, -24, 60, 24); g.strokeStyle = '#4a2e18'; g.lineWidth = 1.5; for (let r = 0; r < 4; r++) { g.beginPath(); g.moveTo(-30, -24 + r * 6); g.lineTo(30, -24 + r * 6); g.stroke(); }
        g.fillStyle = '#5a7a3a'; g.beginPath(); g.moveTo(-36, -22); g.lineTo(0, -44); g.lineTo(36, -22); g.closePath(); g.fill();
        g.fillStyle = c; g.fillRect(-22, -16, 10, 16); g.fillStyle = '#d8f1ff'; g.fillRect(6, -18, 12, 9);
        g.restore();
      });
      D.tree(120, BASE + LH / 2 + 10, 1.2, 'gran'); D.tree(240, BASE + LH / 2 + 4, .9, 'gran'); D.tree(1040, BASE + LH / 2 + 10, 1.1); D.tree(1140, BASE + LH / 2 + 2, .8, 'gran');
      // stabel med tømmer ved siden av
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4 - r; c++) { const lx = 900 + c * 34 + r * 17, ly = BASE + 6 - r * 28; D.circ(lx, ly, 15, '#e8c890', '#8a5a30', 2); D.circ(lx, ly, 6, null, 'rgba(138,90,48,.6)', 1.2); }
      // grunnmur
      D.rr(390, BASE + LH / 2 - 6, 420, 26, 6, '#9aa3ad', '#4b5361', 3);
      for (let k = 0; k < 9; k++) { g.fillStyle = k % 2 ? '#b4bcc4' : '#8a929c'; g.beginPath(); g.roundRect(396 + k * 46, BASE + LH / 2 - 3, 42, 20, 6); g.fill(); }
      // veggen
      this.stack.forEach((o, i) => this.log(g, 600 + o, BASE - i * LH, LW, 0));
      // dør og vindu når veggen er høy nok
      if (this.stack.length >= 4) { D.wood(470, BASE - 3 * LH - 20, 70, 3 * LH + 40, this.doorCol || '#6b4a2a', 'v', 23); g.strokeStyle = '#3e2c1c'; g.lineWidth = 4; g.strokeRect(470, BASE - 3 * LH - 20, 70, 3 * LH + 40); D.circ(526, BASE - LH, 5, '#ffcf2e', '#7a5a14', 2); }
      if (this.stack.length >= 6) { const wy = BASE - 5 * LH; D.rr(632, wy - 8, 106, 86, 6, '#f4efe2', '#6b4a2a', 3); const wg = g.createLinearGradient(640, wy, 730, wy + 70); wg.addColorStop(0, '#d8f1ff'); wg.addColorStop(1, '#7cc0e8'); D.rr(640, wy, 90, 70, 4, wg); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.moveTo(648, wy + 6); g.lineTo(672, wy + 6); g.lineTo(650, wy + 40); g.closePath(); g.fill(); g.strokeStyle = '#f4efe2'; g.lineWidth = 6; g.beginPath(); g.moveTo(685, wy); g.lineTo(685, wy + 70); g.moveTo(640, wy + 35); g.lineTo(730, wy + 35); g.stroke(); MG.emo(g, '🌺', 646, wy + 82, 22); MG.emo(g, '🌼', 722, wy + 82, 22); }
      // tak
      if (this.roof > 0) {
        const top = this.topY() + LH / 2, h = 160 * this.roof;
        g.fillStyle = '#7a5a34'; g.beginPath(); g.moveTo(360, top + 6); g.lineTo(600, top - h - 6); g.lineTo(840, top + 6); g.closePath(); g.fill();
        g.fillStyle = '#5a7a3a'; g.strokeStyle = '#3e5a28'; g.lineWidth = 4;
        g.beginPath(); g.moveTo(370, top); g.lineTo(600, top - h); g.lineTo(830, top); g.closePath(); g.fill();
        g.save(); g.clip(); for (let i = 0; i < 70; i++) { g.fillStyle = i % 3 ? '#6f9a45' : '#4f7a30'; g.beginPath(); g.arc(370 + (i * 53) % 460, top - (i * 29) % Math.max(1, h), 9 + (i % 4) * 3, 0, 7); g.fill(); } g.restore();
        g.beginPath(); g.moveTo(370, top); g.lineTo(600, top - h); g.lineTo(830, top); g.closePath(); g.stroke();
        g.strokeStyle = '#6f9a45'; g.lineWidth = 2; for (let i = 0; i < 30; i++) { const fx = 380 + i * 15, fy = top - Math.max(0, (1 - Math.abs(fx - 600) / 230)) * h; g.beginPath(); g.moveTo(fx, fy + 2); g.lineTo(fx + Math.sin(this.t * 2 + i) * 3, fy - 8); g.stroke(); }
        if (this.roof >= 1) {
          MG.emo(g, '🌼', 520, top - 40, 34); MG.emo(g, '🌼', 620, top - 70, 34);
          D.rr(675, top - 120, 30, 70, 4, '#9aa3ad', '#4b5361', 3);
          g.fillStyle = '#7a5a34'; g.fillRect(598, top - h - 60, 5, 60); g.fillStyle = '#e0453a'; g.fillRect(603, top - h - 60, 40, 26); g.fillStyle = '#fff'; g.fillRect(614, top - h - 60, 8, 26); g.fillRect(603, top - h - 51, 40, 8); g.fillStyle = '#2f6fd6'; g.fillRect(616, top - h - 60, 4, 26); g.fillRect(603, top - h - 49, 40, 4);
        }
      }
      for (const p of this.smoke) { const k = p.t / 2.5; g.fillStyle = `rgba(${230 - k * 60},${230 - k * 60},${235 - k * 50},${0.75 * (1 - k)})`; g.beginPath(); g.arc(p.x + Math.sin(p.t * 3) * 6, p.y, 14 + p.t * 12, 0, 7); g.fill(); g.fillStyle = `rgba(255,255,255,${0.4 * (1 - k)})`; g.beginPath(); g.arc(p.x - 4 + Math.sin(p.t * 3) * 6, p.y - 5, 7 + p.t * 6, 0, 7); g.fill(); }
      for (const p of this.spark) { g.globalAlpha = 1 - p.t / 0.9; MG.emo(g, '✨', p.x, p.y, 26); g.globalAlpha = 1; }
      for (const r of this.rolls) this.log(g, r.x, r.y, LW, r.a);
      if (this.drop) this.log(g, this.drop.x, this.drop.y, LW, 0);
      g.restore();
      // stokken som glir
      if (this.state === 'play' && !this.drop) {
        this.log(g, this.sx, 150, LW, 0);
        g.strokeStyle = 'rgba(18,23,54,.25)'; g.setLineDash([8, 10]); g.lineWidth = 3; g.beginPath(); g.moveTo(600, 180); g.lineTo(600, 330); g.stroke(); g.setLineDash([]);
      }
      D.rr(20, 20, 300, 56, 28, 'rgba(18,23,54,.85)'); D.text(`STOKKER ${this.stack.length} / ${this.n}`, 170, 49, 28, '#fff');
      if (this.flash) D.label(this.flash.txt, 600, 250, 40, this.flash.txt.indexOf('PERFEKT') === 0 ? '#3e9a41' : '#e0457b');
      else if (this.state === 'play') D.label('TRYKK FOR Å SLIPPE STOKKEN!', 600, 770, 26);
      D.vignette(.2);
    }
  };
})();
