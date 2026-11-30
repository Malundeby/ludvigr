// Energisenteret: Vekta. En vektskål med lodd på den ene siden. Legg lodd på den andre siden til den står i vater,
// og trykk FERDIG. Hvert riktige svar gir 20 energi. Starter med små tall og blir vanskeligere.
(() => {
  const MAX_TASKS = 5, GAIN = 20;
  // nivå: [minste, største mål, loddene man kan bruke, antall lodd på venstre side]
  const LV = [null, [2, 5, [1], 1], [3, 9, [1, 2], 1], [5, 15, [1, 2, 5], 2], [8, 25, [1, 2, 5, 10], 2], [12, 40, [1, 2, 5, 10], 3], [20, 60, [1, 2, 5, 10, 20], 3]];
  const COL = { 1: '#9aa3ad', 2: '#8fd3ff', 5: '#7ee081', 10: '#ffcf2e', 20: '#e0457b' };
  const split = (n, parts) => { const out = []; let left = n; for (let i = parts; i > 1; i--) { const v = MG.ri(1, Math.max(1, left - (i - 1))); out.push(v); left -= v; } out.push(left); return out.filter(v => v > 0); };

  MG.games.vekt = {
    title: 'Vekta',
    init(api) {
      this.t = 0; this.asked = 0; this.okN = 0; this.gained = 0; this.flash = null; this.tilt = 0; this.shown = api.opts.energy();
      MG.sayButton(api, () => this.sayText());
      this.next();
      api.say('Vekta! Legg lodd på den høyre skåla til vekta står rett. Trykk ferdig når du er klar.');
    },
    sayText() { return `På venstre side er det ${this.left.join(' og ')}. Legg like mye på høyre side, og trykk ferdig.`; },
    next() {
      const a = this.api;
      if (this.asked >= MAX_TASKS || a.opts.energy() >= 100) return this.end();
      const L = LV[Math.max(1, Math.min(6, a.opts.level()))];
      this.lv = L; this.target = MG.ri(L[0], L[1]); this.left = split(this.target, Math.min(L[3], this.target)); this.right = []; this.tries = 0; this.state = 'play';
    },
    sum() { return this.right.reduce((s, v) => s + v, 0); },
    btns() { const ws = this.lv[2]; return ws.map((w, i) => ({ w, x: 600 + (i - (ws.length - 1) / 2) * 150, y: 690 })); },
    done() { return { x: 1060, y: 690, w: 200, h: 90 }; },
    pans() { const a = this.tilt; return { l: { x: 600 - Math.cos(a) * 300, y: 300 - Math.sin(a) * 300 }, r: { x: 600 + Math.cos(a) * 300, y: 300 + Math.sin(a) * 300 } }; },
    down(x, y) {
      if (this.state !== 'play') return;
      const a = this.api;
      for (const b of this.btns()) if (Math.hypot(x - b.x, y - b.y) < 62) { if (this.right.length >= 14) return; this.right.push(b.w); a.sfx('pop'); return; }
      const d = this.done(); if (Math.abs(x - d.x) < d.w / 2 && Math.abs(y - d.y) < d.h / 2) return this.check();
      // trykk på et lodd i høyre skål for å ta det bort
      const p = this.pans().r;
      if (Math.abs(x - p.x) < 140 && y > p.y - 200 && y < p.y + 40 && this.right.length) { this.right.pop(); a.sfx('tick'); }
    },
    check() {
      const a = this.api, s = this.sum();
      if (s === this.target) {
        this.asked++; this.okN++; this.gained += GAIN; a.opts.addEnergy(GAIN); a.opts.levelResult(true);
        a.sfx('win'); a.say('Riktig! Vekta står rett.'); this.flash = { txt: `+${GAIN} ⚡`, t: 1.3 }; this.state = 'wait';
        const p = this.pans().r; a.fx.burst(p.x, p.y - 60, { kind: 'star', n: 16, speed: 300 });
        setTimeout(() => { if (!this.dead) this.next(); }, 1400);
        return;
      }
      this.tries++; a.sfx('bad');
      if (this.tries >= 2) {
        this.asked++; a.opts.levelResult(false); this.state = 'wait';
        this.flash = { txt: `DET SKULLE VÆRE ${this.target}`, t: 2 }; a.say(`Nesten! Det skulle være ${this.target}.`);
        setTimeout(() => { if (!this.dead) this.next(); }, 2300);
      } else { this.flash = { txt: s < this.target ? 'FOR LETT! LEGG PÅ MER' : 'FOR TUNGT! TA BORT NOE', t: 1.6 }; a.say(s < this.target ? 'For lett! Legg på mer, og prøv igjen.' : 'For tungt! Ta bort noe, og prøv igjen.'); }
    },
    end() {
      if (this.state === 'done') return; this.state = 'done';
      const full = this.api.opts.energy() >= 100;
      this.api.finish({ stars: this.asked ? (this.okN / this.asked >= 0.9 ? 3 : this.okN / this.asked >= 0.6 ? 2 : 1) : 3, coins: 0,
        text: `DU FIKK +${this.gained} ENERGI ⚡` + (full ? '<br>BAREN ER FULL. NÅ KAN DU SPILLE!' : ''),
        sayText: `Du fikk ${this.gained} energi.` + (full ? ' Baren er full. Nå kan du spille!' : '') });
    },
    update(dt) {
      this.t += dt;
      if (this.flash) { this.flash.t -= dt; if (this.flash.t <= 0) this.flash = null; }
      if (this.left) { const diff = this.sum() - this.target, want = Math.max(-.32, Math.min(.32, diff * .06)); this.tilt += (want - this.tilt) * Math.min(1, dt * 5); }
      this.shown += (this.api.opts.energy() - this.shown) * Math.min(1, dt * 4);
    },
    weight(g, D, w, x, y) {
      const s = 26 + Math.min(4, Math.log2(w) * 6);
      D.shadow(x + 3, y + 2, s * .9, 5, .25);
      g.fillStyle = COL[w] || '#9aa3ad'; g.strokeStyle = '#121736'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(x - s * .8, y); g.lineTo(x - s * .55, y - s * 1.3); g.lineTo(x + s * .55, y - s * 1.3); g.lineTo(x + s * .8, y); g.closePath(); g.fill(); g.stroke();
      D.circ(x, y - s * 1.45, s * .3, null, '#121736', 4);
      D.text(String(w), x, y - s * .6, s * .8, '#121736');
      return s * 1.3;
    },
    pile(g, D, list, cx, by) {
      // loddene står i rader oppå skåla
      let x = cx - 90, y = by, rowH = 0;
      for (const w of list) { const h = this.weight(g, D, w, x, y); rowH = Math.max(rowH, h); x += 62; if (x > cx + 100) { x = cx - 90; y -= rowH + 8; rowH = 0; } }
    },
    draw(g) {
      const D = this.api.D, t = this.t;
      D.img(D.tex('vektrom', 1200, 800, (c, W, H, R) => {
        const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1f4a5a'); gr.addColorStop(1, '#2f6b7a'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
        for (let y = 0; y < H; y += 60) { c.fillStyle = 'rgba(255,255,255,.04)'; c.fillRect(0, y, W, 2); }
        c.fillStyle = '#4a2e1d'; c.fillRect(0, 600, W, 200); c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(0, 600, W, 6);
      }), 0, 0, 1200, 800);
      if (!this.left) return;
      const P = this.pans();
      // stativet
      D.rr(570, 300, 60, 300, 10, '#8a5a2a', '#121736', 5); D.rr(470, 580, 260, 30, 12, '#6b4a2a', '#121736', 5);
      // bjelken
      g.save(); g.translate(600, 300); g.rotate(this.tilt); D.rr(-320, -12, 640, 24, 12, '#c9a36b', '#121736', 5); g.restore();
      D.circ(600, 300, 20, '#ffcf2e', '#121736', 5);
      // nålen som viser om vekta står i vater
      g.save(); g.translate(600, 300); g.rotate(this.tilt); g.strokeStyle = '#e0453a'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -70); g.stroke(); g.restore();
      const level = Math.abs(this.tilt) < .01 && this.sum() === this.target;
      D.label(level ? 'I VATER! ✓' : this.sum() < this.target ? 'FOR LETT' : this.sum() > this.target ? 'FOR TUNGT' : '', 600, 200, 28, level ? '#3e9a41' : '#121736');
      for (const [side, p] of [['l', P.l], ['r', P.r]]) {
        g.strokeStyle = '#121736'; g.lineWidth = 4; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - 120, p.y + 150); g.moveTo(p.x, p.y); g.lineTo(p.x + 120, p.y + 150); g.stroke();
        g.fillStyle = '#d0d4dc'; g.beginPath(); g.ellipse(p.x, p.y + 158, 150, 26, 0, 0, 7); g.fill(); g.stroke();
        this.pile(g, D, side === 'l' ? this.left : this.right, p.x, p.y + 152);
      }
      D.label(`${this.target}`, P.l.x, P.l.y + 215, 34, '#121736', '#fff');
      D.label(`${this.sum()}`, P.r.x, P.r.y + 215, 34, this.sum() === this.target ? '#3e9a41' : '#121736', '#fff');
      // lodd å legge på
      for (const b of this.btns()) { D.circ(b.x, b.y, 62, '#fff', '#121736', 5); this.weight(g, D, b.w, b.x, b.y + 30); }
      const d = this.done(); D.rr(d.x - d.w / 2, d.y - d.h / 2, d.w, d.h, 24, '#7ee081', '#3e9a41', 5); D.text('FERDIG ✓', d.x, d.y + 2, 34, '#0d3310');
      D.text('TRYKK PÅ ET LODD I SKÅLA FOR Å TA DET BORT', 600, 772, 20, 'rgba(255,255,255,.75)');
      // energimåler
      const lvl = Math.max(0, Math.min(100, this.shown)) / 100;
      D.rr(40, 60, 70, 300, 20, '#2b3566', '#121736', 5);
      if (lvl > 0.02) D.rr(50, 70 + 280 * (1 - lvl), 50, 280 * lvl, 14, lvl < .4 ? '#ffb03d' : '#ffcf2e');
      D.text('⚡', 75, 210, 34, '#fff'); D.text(Math.round(this.shown), 75, 390, 28, '#fff');
      if (this.flash) D.label(this.flash.txt, 600, 120, 38, this.flash.txt[0] === '+' ? '#3e9a41' : '#e0457b');
      D.vignette(.2);
    }
  };
})();
