// Julemarkedet: gavepakking. Dyrene kommer til boden med et ønske. Legg riktig leke i esken, velg riktig papir og knyt sløyfa.
(() => {
  const K = '#1b1b2f', TIME = 75;
  const TOYS = ['🧸', '⚽', '🚂', '🎨', '🦖', '🪁', '🚒', '🎺', '🤖', '📚'], KUND = ['🦊', '🐻', '🐰', '🐷', '🐧', '🦌', '🐸', '🐱', '🐨', '🦁'];
  const PAP = [['#e0453a', '#fff'], ['#2f6fd6', '#ffe36b'], ['#3e9a41', '#fff'], ['#8e4fd6', '#ffcf2e']];
  const BX = 600, BY = 470;
  MG.games.pakk = {
    title: 'Gavepakking', noAutoFx: true,
    init(api) {
      this.t = 0; this.left = TIME; this.state = 'intro'; this.n = 0; this.streak = 0; this.fly = []; this.out = null; this.hop = 0; this.no = 0; this.lastK = -1; this.newOrder();
      api.dialog('<div class="row2 sayrow"><h3>GAVEPAKKING 🎁</h3></div><p>SE PÅ ØNSKET TIL DYRET.<br>1. TRYKK PÅ RIKTIG LEKE<br>2. TRYKK PÅ RIKTIG PAPIR<br>3. KNYT SLØYFA!</p>', [['START', 1]], { sayText: 'Gavepakking! Se hva dyret ønsker seg. Trykk på riktig leke, så på riktig papir, og knyt sløyfa. Pakk så mange gaver du kan!' }).then(() => { this.state = 'spill'; });
    },
    newOrder() {
      const k = this.n < 3 ? 1 : this.n < 8 ? (Math.random() < .5 ? 1 : 2) : 2, pool = TOYS.slice().sort(() => Math.random() - .5); this.shelf = pool.slice(0, Math.min(8, 4 + Math.floor(this.n / 2)));
      let w; do w = MG.ri(0, KUND.length - 1); while (w === this.lastK); this.lastK = w;
      this.o = { kund: KUND[w], want: this.shelf.slice().sort(() => Math.random() - .5).slice(0, k), in: [], pap: MG.ri(0, 3), step: 0, wrap: 0, bow: 0, come: 0, t: 0 };
    },
    toys() { const n = this.shelf.length; return this.shelf.map((em, i) => ({ em, x: 600 + (i - (n - 1) / 2) * 132, y: 694 })); },
    paps() { return PAP.map((p, i) => ({ i, p, x: 330 + i * 180, y: 694 })); },
    down(x, y) {
      const o = this.o, a = this.api; if (this.state !== 'spill' || o.come < .9 || this.out) return;
      if (o.step === 0) for (const q of this.toys()) if (Math.abs(q.x - x) < 64 && Math.abs(q.y - y) < 72) {
        if (o.in.includes(q.em)) return;
        if (o.want.includes(q.em)) { o.in.push(q.em); a.sfx('pop'); this.fly.push({ em: q.em, x: q.x, y: q.y, tx: BX + (o.in.length - 1.5) * 50, ty: BY - 20, t: 0 }); if (o.in.length === o.want.length) { o.step = 1; o.t = 0; } } else { this.no = 1; this.streak = 0; a.sfx('bad'); }
        return;
      }
      if (o.step === 1 && o.t > .25) for (const q of this.paps()) if (Math.abs(q.x - x) < 84 && Math.abs(q.y - y) < 72) { if (q.i === o.pap) { o.step = 2; o.t = 0; a.sfx('whoosh'); a.fx.burst(BX, BY, { kind: 'confetti', n: 12, speed: 260, colors: q.p }); } else { this.no = 1; this.streak = 0; a.sfx('bad'); } return; }
      if (o.step === 2 && o.t > .35 && Math.hypot(x - BX, y - BY) < 230) { o.step = 3; o.t = 0; this.n++; this.streak++; this.hop = 1; a.sfx('win'); a.fx.burst(BX, BY - 50, { kind: 'star', n: 18, speed: 340 }); a.fx.float(BX, BY - 120, this.streak > 2 ? `${this.streak} PÅ RAD!` : 'FERDIG!', '#7ee081'); if (this.streak % 3 === 0) { if ((this.ex = (this.ex || 0) + 1) < 6) { this.left += 3; a.fx.float(1050, 130, '+3 SEK', '#8fd3ff'); } } this.out = { t: 0 }; }
    },
    update(dt) {
      this.t += dt; const o = this.o; if (this.state !== 'spill') return; o.t += dt; this.no = Math.max(0, this.no - dt * 2.2); this.hop = Math.max(0, this.hop - dt); o.come = Math.min(1, o.come + dt * 2.4);
      for (const q of this.fly) q.t += dt * 3.4; this.fly = this.fly.filter(q => q.t < 1); if (o.step >= 2) o.wrap = Math.min(1, o.wrap + dt * 4); if (o.step === 3) o.bow = Math.min(1, o.bow + dt * 5);
      if (this.out) { this.out.t += dt * 1.15; if (this.out.t > 1.15) { this.out = null; this.newOrder(); this.api.sfx('tick'); } }
      const was = this.left; this.left -= dt; if (this.left < 10 && Math.ceil(was) !== Math.ceil(this.left)) this.api.sfx('tick');
      if (this.left <= 0) { this.state = 'ferdig'; const n = this.n, coins = Math.round(n * 1.2); this.api.finish({ stars: n >= 9 ? 3 : n >= 5 ? 2 : 1, coins, score: n, text: `DU PAKKET ${n} ${n === 1 ? 'GAVE' : 'GAVER'}! 🎁<br>DU TJENTE ${coins} KR.`, sayText: `Du pakket ${n} gaver!` }); }
    },
    bow(g, x, y, s, c) { const D = this.api.D; g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = c; g.strokeStyle = K; g.lineWidth = 5; g.lineJoin = 'round'; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(d * 30, -56, d * 70, -34); g.quadraticCurveTo(d * 80, 10, 0, 0); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, 0); g.lineTo(d * 34, 46); g.lineTo(d * 14, 44); g.closePath(); g.fill(); g.stroke(); } D.circ(0, 0, 15, c, K, 5); g.restore(); },
    draw(g) {
      const D = this.api.D, t = this.t, o = this.o, U = JUL.ui;
      D.img(U.nightSky(D, 1200, 800, true), 0, -60, 1200, 800); D.img(U.village(D, 1200, 800, 3), 0, -190, 1200, 800);
      if (!this.sn) this.sn = U.makeSnow(U.LETT() ? 20 : 50); U.snowStep(this.sn, 1 / 60, t, 0); U.snowDraw(g, this.sn);
      // kunden kommer gående inn fra venstre og går glad ut igjen
      const gone = this.out ? Math.max(0, this.out.t - .45) / .7 : 0, kx = 210 - (1 - o.come) * 420 - gone * 420, ky = 440 - Math.abs(Math.sin(o.come < 1 || gone > 0 ? t * 12 : this.hop * 12)) * (o.come < 1 || gone > 0 || this.hop > 0 ? 26 : 0);
      D.shadow(kx, 560, 90, 18, .25); MG.emo(g, o.kund, kx + Math.sin(this.no * 20) * this.no * 18, ky, 210);
      if (gone > 0) { g.save(); g.translate(kx + 60, ky + 40); g.scale(.5, .5); this.box(g, o); g.restore(); }
      if (o.come > .9 && !gone) { // ønsket
        const w = 200 + o.want.length * 96, bx = 290, by = 96 + Math.sin(t * 2) * 4; D.rr(bx, by, w, 150, 34, '#fff', K, 5); g.fillStyle = '#fff'; g.strokeStyle = K; g.lineWidth = 5; g.beginPath(); g.moveTo(bx + 22, by + 138); g.lineTo(bx - 14, by + 192); g.lineTo(bx + 70, by + 147); g.fill(); g.stroke(); g.fillRect(bx + 24, by + 130, 50, 16);
        o.want.forEach((em, i) => { const ok = o.in.includes(em); MG.emo(g, em, bx + 66 + i * 96, by + 74, 84); if (ok) MG.emo(g, '✅', bx + 98 + i * 96, by + 108, 34); });
        const px = bx + w - 78; D.rr(px - 38, by + 34, 76, 80, 10, PAP[o.pap][0], K, 4); g.fillStyle = PAP[o.pap][1]; g.fillRect(px - 6, by + 36, 12, 76); g.fillRect(px - 36, by + 68, 72, 12);
      }
      if (this.no > 0) MG.emo(g, '🙅', 330, 330, 90);
      // boden
      D.wood(0, 590, 1200, 210, '#8a5530', 'v', 60); D.rr(-10, 572, 1220, 30, 8, '#c58f55', K, 4);
      for (let i = 0; i < 15; i++) { g.fillStyle = i % 2 ? '#fff' : '#d8322c'; g.beginPath(); g.moveTo(i * 80, -10); g.lineTo(i * 80 + 80, -10); g.lineTo(i * 80 + 80, 34); g.arc(i * 80 + 40, 34, 40, 0, Math.PI); g.closePath(); g.fill(); } g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(0, 0, 1200, 12);
      D.nils(1040, 590 - Math.sin(this.hop * Math.PI) * 40, .95, { coat: '#b3242a' }); D.rr(900, 566, 280, 32, 8, '#c58f55', K, 4);
      if (!gone) { g.save(); const k = this.out ? Math.min(1, this.out.t / .45) : 0; g.translate(BX + (270 - BX) * k, BY - Math.sin(k * Math.PI) * 120); g.scale(1 - k * .5, 1 - k * .5); this.box(g, o); g.restore(); }
      for (const q of this.fly) { const k = q.t; MG.emo(g, q.em, q.x + (q.tx - q.x) * k, q.y + (q.ty - q.y) * k - Math.sin(k * Math.PI) * 150, 92); }
      if (o.come > .9 && !this.out) {
        const pul = 1 + Math.sin(t * 6) * .03;
        if (o.step === 0) for (const q of this.toys()) { const inn = o.in.includes(q.em); D.rr(q.x - 60, q.y - 64, 120, 128, 20, inn ? 'rgba(255,255,255,.25)' : '#fff6d6', '#ffcf2e', 5); if (!inn) MG.emo(g, q.em, q.x, q.y, 88); }
        if (o.step === 1) for (const q of this.paps()) { D.rr(q.x - 80, q.y - 60, 160, 120, 20, q.p[0], K, 5); g.fillStyle = q.p[1]; for (let i = 0; i < 12; i++) { g.beginPath(); g.arc(q.x - 60 + (i % 4) * 40, q.y - 36 + Math.floor(i / 4) * 36, 7, 0, 7); g.fill(); } D.gloss(q.x - 80, q.y - 60, 160, 120, 20, .3); }
        if (o.step === 2) { g.save(); g.translate(BX, 694); g.scale(pul, pul); D.label('TRYKK PÅ GAVEN FOR Å KNYTE SLØYFA', 0, 0, 34, '#e0457b'); g.restore(); MG.emo(g, '👆', BX + 10, BY + 40 + Math.sin(t * 7) * 12, 84); }
      }
      D.label(`🎁 ${this.n}`, 110, 60, 40, '#121736', '#ffcf2e'); const lo = this.left < 10; D.label(`⏰ ${Math.max(0, Math.ceil(this.left))}`, 1080, 60, 40, lo ? '#e0453a' : '#121736', '#fff'); this.api.bestBadge(600, 64, this.n);
      D.vignette(.2);
    },
    box(g, o) {
      const D = this.api.D, [c, r] = PAP[o.pap], w = o.wrap;
      D.shadow(0, 100, 150, 18, .3);
      if (w < 1) { D.rr(-130, -70, 260, 170, 8, '#8a5a30', K, 5); g.fillStyle = '#5e3a1a'; g.fillRect(-120, -62, 240, 44); if (!this.fly.length || o.in.length > 1) o.in.forEach((em, i) => { if (i < o.in.length - this.fly.length) MG.emo(g, em, (i - (o.in.length - 1) / 2) * 96, -42, 92); }); D.rr(-130, -24, 260, 124, 8, '#c9965a', K, 5); g.fillStyle = 'rgba(255,255,255,.15)'; g.fillRect(-124, -18, 248, 10); g.fillStyle = '#b5824a'; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 130, -70); g.lineTo(d * 178, -104); g.lineTo(d * 170, -40); g.lineTo(d * 130, -22); g.closePath(); g.fill(); g.stroke(); } }
      if (w > 0) { g.save(); g.scale(w, w); D.rr(-130, -76, 260, 176, 10, c, K, 5); g.fillStyle = r; g.globalAlpha *= .5; for (let i = 0; i < 24; i++) { g.beginPath(); g.arc(-108 + (i % 6) * 43, -54 + Math.floor(i / 6) * 43, 7, 0, 7); g.fill(); } g.globalAlpha = 1; g.fillStyle = r; g.fillRect(-16, -74, 32, 172); g.fillRect(-128, -8, 256, 28); D.gloss(-130, -76, 260, 176, 10, .28); g.restore(); }
      if (o.bow > 0) this.bow(g, 0, -80, o.bow * (1 + Math.sin(o.bow * 3.14) * .4), r);
    }
  };
})();
