// Håndverkskvartalet: lag en stol. Sag fire bein, regn ut spilene, mal stolen og selg den.
(() => {
  const CHAIRS = 2, LEG_WORK = 1300;
  const PAINT = [['#e0453a', 'RØD'], ['#2f6fd6', 'BLÅ'], ['#3e9a41', 'GRØNN'], ['#ffcf2e', 'GUL']];
  const PRICE = [10, 10, 15, 25, 35, 45];

  MG.games.stol = {
    title: 'Lag en stol',
    init(api) {
      this.t = 0; this.state = 'intro'; this.chair = 0; this.misses = 0; this.coins = 0; this.sold = 0;
      this.flash = null; this.lastX = null; this.sawX = 0; this.chips = [];
      this.reset();
      api.dialog('<div class="row2 sayrow"><h3>LAG EN STOL 🛠️</h3></div><p>DRA SAGA FRAM OG TILBAKE FOR Å SAGE FIRE BEIN.<br>SÅ REGNER DU, MALER STOLEN MED FINGEREN OG SELGER DEN.</p>',
        [['START', 1]], { sayText: 'Lag en stol. Dra saga fram og tilbake for å sage fire bein. Så skal du regne, male og selge stolen.' })
        .then(() => { this.state = 'saw'; this.api.say('Dra saga fram og tilbake!'); });
    },
    reset() { this.legs = 0; this.work = 0; this.color = null; this.spiler = 0; this.coat = 0; this.brush = null; },
    down(x, y) {
      if (this.state === 'saw') this.lastX = x;
      if (this.state === 'paint') {
        for (let i = 0; i < PAINT.length; i++) if (Math.abs(x - 1060) < 80 && Math.abs(y - (190 + i * 140)) < 60) return this.pick(i);
        if (this.color) this.brush = [x, y];
      }
    },
    move(x, y) {
      if (this.state === 'paint' && this.brush && this.color) {
        if (x > 420 && x < 780 && y > 110 && y < 620) { this.coat = Math.min(1, this.coat + Math.hypot(x - this.brush[0], y - this.brush[1]) / 3800); if (Math.random() < 0.06) this.api.sfx('tick'); }
        this.brush = [x, y]; this.bx = x; this.by = y;
        if (this.coat >= 1) { this.brush = null; this.paint(); }
        return;
      }
      if (this.state !== 'saw' || this.lastX === null) return;
      this.addWork(Math.abs(x - this.lastX)); this.sawX = Math.max(-160, Math.min(160, this.sawX + (x - this.lastX))); this.lastX = x;
    },
    up() { this.lastX = null; this.brush = null; },
    key(k, d) {
      if (!d) return;
      if (this.state === 'saw' && (k === 'ArrowLeft' || k === 'ArrowRight')) { const dir = k === 'ArrowLeft' ? -1 : 1; if (dir !== this.kdir) { this.addWork(140); this.sawX = dir * 120; } this.kdir = dir; }
      if (this.state === 'paint' && /^[1-4]$/.test(k)) { this.pick(+k - 1); this.coat = Math.min(1, this.coat + 0.25); if (this.coat >= 1) this.paint(); }
    },
    addWork(d) {
      this.work += Math.min(d, 200);
      if (Math.random() < 0.3) this.chips.push({ x: 600 + MG.rnd(-10, 10), y: 420, vx: MG.rnd(-120, 120), vy: MG.rnd(-260, -80), t: 0 });
      if (Math.random() < 0.08) this.api.sfx('tick');
      if (this.work >= LEG_WORK) {
        this.work = 0; this.legs++; this.api.sfx('chop');
        if (this.legs >= 4) { this.state = 'busy'; this.lastX = null; this.flash = { txt: 'FIRE BEIN! ✅', t: 1.2 }; setTimeout(() => { if (!this.dead) this.spilerQ(); }, 900); }
        else this.flash = { txt: `BEIN ${this.legs} FERDIG!`, t: 0.9 };
      }
    },
    async spilerQ() {
      const a = this.api, t = MG.task(a.math());
      let q, sp;
      if (t.op === '+') { q = `RYGGEN TRENGER ${t.a} SPILER OG SETET TRENGER ${t.b}.<br>HVOR MANGE SPILER TIL SAMMEN?`; sp = `Ryggen trenger ${t.a} spiler og setet trenger ${t.b}. Hvor mange spiler blir det til sammen?`; }
      else { q = `DU HAR ${t.a} SPILER OG BRUKER ${t.b}.<br>HVOR MANGE HAR DU IGJEN?`; sp = `Du har ${t.a} spiler og bruker ${t.b}. Hvor mange har du igjen?`; }
      const ok = await a.ask(q, t.ans, sp, `<span>${t.a}</span><span class="op">${t.op}</span><span>${t.b}</span><span class="op">=</span><span class="q">?</span>`);
      a.mathResult(ok); if (!ok || !a.firstTry()) this.misses++; if (ok) this.coins += 2;
      this.spiler = 1; this.state = 'paint'; a.say('Velg en farge, og mal stolen med fingeren!');
    },
    pick(i) { this.color = PAINT[i][0]; this.api.sfx('pop'); this.api.say(PAINT[i][1].toLowerCase() + '. Mal stolen!'); },
    paint() {
      this.state = 'busy'; this.api.sfx('win'); this.api.say('Så fin stol!'); this.flash = { txt: 'FERDIG MALT! ✨', t: 1.2 };
      setTimeout(() => { if (!this.dead) this.sell(); }, 900);
    },
    async sell() {
      const a = this.api, lvl = a.math(), price = PRICE[lvl] + MG.ri(0, lvl >= 3 ? 9 : 4);
      let ok;
      if (lvl >= 3) {
        const pay = [20, 50, 100, 200].find(v => v > price);
        ok = await a.ask(`KUNDEN KJØPER STOLEN FOR ${price} KR<br>OG BETALER MED ${pay} KR. HVOR MYE SKAL HUN HA IGJEN?`, pay - price,
          `Kunden kjøper stolen for ${price} kroner og betaler med ${pay} kroner. Hvor mye skal hun ha igjen?`, `<span>${pay}</span><span class="op">−</span><span>${price}</span><span class="op">=</span><span class="q">?</span>`);
      } else {
        const x = MG.ri(1, price - 1);
        ok = await a.ask(`KUNDEN KJØPER STOLEN OG GIR DEG<br>${x} KR OG ${price - x} KR. HVOR MYE ER DET?`, price,
          `Kunden kjøper stolen og gir deg ${x} kroner og ${price - x} kroner. Hvor mye er det til sammen?`, a.coinsHtml(x) + '<span class="op">+</span>' + a.coinsHtml(price - x));
      }
      a.mathResult(ok); if (!ok || !a.firstTry()) this.misses++; if (ok) this.coins += 2;
      this.coins += price; this.sold++; a.sfx('coin');
      this.chair++;
      if (this.chair >= CHAIRS) return this.end();
      await a.dialog(`<div class="row2 sayrow"><h3>STOLEN ER SOLGT! 🎉</h3></div><p>NÅ LAGER VI STOL NUMMER ${this.chair + 1}.</p>`, [['VIDERE', 1]], { sayText: `Stolen er solgt! Nå lager vi stol nummer ${this.chair + 1}.` });
      this.reset(); this.state = 'saw';
    },
    end() {
      this.state = 'done';
      this.api.finish({ stars: MG.starsFor(this.misses), coins: this.coins, text: `DU LAGET OG SOLGTE ${this.sold} STOLER.<br>DU TJENTE ${this.coins} KR.` });
    },
    update(dt) {
      this.t += dt;
      if (this.flash) { this.flash.t -= dt; if (this.flash.t <= 0) this.flash = null; }
      this.chips = this.chips.filter(c => { c.t += dt; c.x += c.vx * dt; c.y += c.vy * dt; c.vy += 900 * dt; return c.t < 0.8; });
      if (this.lastX === null) this.sawX *= 0.9;
    },
    drawChair(g, x, y, s, legs, color, spiler) {
      const D = this.api.D, c = color || '#c79a5a', st = '#6b4a2a';
      g.save(); g.translate(x, y); g.scale(s, s);
      const legPos = [[-70, 0], [70, 0], [-45, -25], [45, -25]];
      for (let i = 0; i < legs; i++) { g.fillStyle = c; g.strokeStyle = st; g.lineWidth = 3; g.fillRect(legPos[i][0] - 8, legPos[i][1], 16, 110); g.strokeRect(legPos[i][0] - 8, legPos[i][1], 16, 110); }
      D.rr(-90, -30, 180, 34, 6, c, st, 3);
      if (spiler) {
        g.fillStyle = c; g.fillRect(-80, -190, 14, 160); g.fillRect(66, -190, 14, 160); g.strokeRect(-80, -190, 14, 160); g.strokeRect(66, -190, 14, 160);
        for (let i = 0; i < 4; i++) { g.fillRect(-46 + i * 26, -175, 10, 145); g.strokeRect(-46 + i * 26, -175, 10, 145); }
        D.rr(-86, -200, 172, 26, 6, c, st, 3);
      }
      g.restore();
    },
    draw(g) {
      const D = this.api.D;
      g.fillStyle = '#d8c39c'; g.fillRect(0, 0, 1200, 800);
      for (let x = 0; x < 1200; x += 60) { g.fillStyle = x % 120 ? '#cfb98f' : '#d8c39c'; g.fillRect(x, 0, 60, 480); }
      g.fillStyle = '#8a5a34'; g.fillRect(0, 480, 1200, 320);
      // høvelbenk
      D.rr(330, 440, 540, 40, 6, '#a77a4a', '#5a3a20', 4); g.fillStyle = '#5a3a20'; g.fillRect(360, 480, 26, 150); g.fillRect(814, 480, 26, 150);
      // verktøy på veggen
      MG.emo(g, '🔨', 120, 120, 60); MG.emo(g, '🔧', 220, 120, 60); MG.emo(g, '📏', 320, 120, 50);
      if (this.state === 'saw' || this.state === 'intro') {
        // planken og saga
        D.rr(400, 395, 400, 45, 4, '#e0bd84', '#7a5a34', 3);
        const p = this.work / LEG_WORK;
        g.fillStyle = '#7a5a34'; g.fillRect(596, 395, 8, 45 * p);
        const sx = 600 + this.sawX;
        g.save(); g.translate(sx, 340);
        g.fillStyle = '#c9ccd6'; g.strokeStyle = '#4b5361'; g.lineWidth = 3;
        g.beginPath(); g.moveTo(-200, 40); g.lineTo(140, 40); g.lineTo(140, 0); g.lineTo(-170, 20); g.closePath(); g.fill(); g.stroke();
        D.rr(140, -20, 80, 60, 14, '#b5523b', '#6b2f22', 3);
        g.restore();
        D.rr(400, 470, 400, 18, 9, 'rgba(18,23,54,.6)'); D.rr(403, 473, 394 * p, 12, 6, '#7ee081');
        D.label(`BEIN ${Math.min(4, this.legs + 1)} AV 4`, 600, 520, 24);
      }
      for (const c of this.chips) { g.fillStyle = '#e0bd84'; g.fillRect(c.x, c.y, 6, 4); }
      // stolen som lages
      if (this.state === 'paint' || (this.state === 'busy' && this.coat >= 1)) {
        const top = 620 - 510 * this.coat;
        this.drawChair(g, 600, 430, 1.5, 4, null, 1);
        if (this.color) { g.save(); g.beginPath(); g.rect(400, top, 400, 700); g.clip(); this.drawChair(g, 600, 430, 1.5, 4, this.color, 1); g.restore(); }
        if (this.state === 'paint') {
          for (let i = 0; i < PAINT.length; i++) { const y = 190 + i * 140; D.rr(1000, y - 50, 120, 100, 14, PAINT[i][0], this.color === PAINT[i][0] ? '#fff' : '#121736', this.color === PAINT[i][0] ? 8 : 4); D.rr(996, y - 60, 128, 18, 8, '#9aa3ad', '#4b5361', 3); }
          D.rr(80, 300, 40, 300, 20, 'rgba(18,23,54,.6)'); D.rr(84, 596 - 292 * this.coat, 32, 292 * this.coat, 16, this.color || '#7ee081');
          if (this.brush) { g.fillStyle = this.color; g.beginPath(); g.arc(this.bx, this.by, 26, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; g.stroke(); }
        }
      } else this.drawChair(g, 1010, 380, 0.9, this.legs, this.color, this.spiler);
      D.rr(20, 20, 280, 50, 25, 'rgba(18,23,54,.85)'); D.text(`🛠️ STOL ${Math.min(CHAIRS, this.chair + 1)} AV ${CHAIRS}`, 160, 46, 24, '#fff');
      if (this.state === 'paint') D.label(this.color ? 'MAL STOLEN MED FINGEREN!' : 'VELG EN FARGE TIL HØYRE!', 600, 760, 28, '#e0457b');
      if (this.flash) D.label(this.flash.txt, 600, 260, 38, '#3e9a41');
      else if (this.state === 'saw') D.label('DRA SAGA FRAM OG TILBAKE!', 600, 760, 26);
    }
  };
})();
