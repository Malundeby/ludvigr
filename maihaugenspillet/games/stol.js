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
      api.dialog('<div class="row2 sayrow"><h3>LAG EN STOL 🛠️</h3></div><p>DRA SAGA FRAM OG TILBAKE FOR Å SAGE FIRE BEIN.<br>SÅ REGNER DU, MALER STOLEN MED FINGEREN OG SELGER DEN.<br>MAL STOLEN I FARGEN KUNDEN BESTILTE, SÅ FÅR DU 3 KR EKSTRA!</p>',
        [['START', 1]], { sayText: 'Lag en stol. Dra saga fram og tilbake for å sage fire bein. Så skal du regne, male og selge stolen. Mal stolen i fargen kunden bestilte, så får du tre kroner ekstra.' })
        .then(() => { this.state = 'saw'; this.api.say(`Kunden vil ha en ${PAINT[this.order][1].toLowerCase()} stol. Dra saga fram og tilbake!`); });
    },
    // hver kunde bestiller en farge. Riktig farge gir 3 kr ekstra.
    reset() { this.legs = 0; this.work = 0; this.color = null; this.spiler = 0; this.coat = 0; this.brush = null; this.order = MG.ri(0, PAINT.length - 1); this.who = MG.pick(['👩', '👨', '👵', '👴', '🧑']); },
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
      this.state = 'busy'; this.api.sfx('win');
      if (this.color === PAINT[this.order][0]) { this.coins += 3; this.api.sfx('coin'); this.api.say('Akkurat den fargen kunden ville ha! Tre kroner ekstra.'); this.flash = { txt: 'RIKTIG FARGE! +3 KR ✨', t: 1.4 }; }
      else { this.api.say(`Fin stol! Men kunden ville ha en ${PAINT[this.order][1].toLowerCase()} stol.`); this.flash = { txt: `KUNDEN VILLE HA ${PAINT[this.order][1]}`, t: 1.4 }; }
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
      this.reset(); this.state = 'saw'; a.say(`Ny kunde! Hun vil ha en ${PAINT[this.order][1].toLowerCase()} stol.`);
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
      const pole = (px, py, w, h) => { const pg = g.createLinearGradient(px, 0, px + w, 0); pg.addColorStop(0, D.shadeCol(c, 0.25)); pg.addColorStop(.5, c); pg.addColorStop(1, D.shadeCol(c, -0.3)); g.fillStyle = pg; g.fillRect(px, py, w, h); g.strokeStyle = st; g.lineWidth = 3; g.strokeRect(px, py, w, h); };
      if (legs >= 4 && s > 1) { g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(4, 112, 100, 12, 0, 0, 7); g.fill(); }
      for (let i = 0; i < legs; i++) { pole(legPos[i][0] - 8, legPos[i][1], 16, 110); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(legPos[i][0] - 8, legPos[i][1] + 60, 16, 4); }
      if (legs >= 4) { pole(-70, 66, 140, 8); }
      const sg = g.createLinearGradient(0, -30, 0, 4); sg.addColorStop(0, D.shadeCol(c, 0.3)); sg.addColorStop(1, D.shadeCol(c, -0.2));
      D.rr(-90, -30, 180, 34, 6, sg, st, 3); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-84, -27, 168, 4);
      if (spiler) {
        pole(-80, -190, 14, 160); pole(66, -190, 14, 160);
        for (let i = 0; i < 4; i++) pole(-46 + i * 26, -175, 10, 145);
        const tg = g.createLinearGradient(0, -200, 0, -174); tg.addColorStop(0, D.shadeCol(c, 0.3)); tg.addColorStop(1, D.shadeCol(c, -0.2));
        D.rr(-86, -200, 172, 26, 6, tg, st, 3); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-80, -197, 160, 3);
        if (color) { MG.emo(g, '❀', 0, -187, 18); }
      }
      g.restore();
    },
    draw(g) {
      const D = this.api.D;
      D.img(D.tex('snekker', 1200, 800, (c, W, H, R) => {
        for (let x = 0; x < W; x += 60) { c.fillStyle = x % 120 ? '#cfb98f' : '#d8c39c'; c.fillRect(x, 0, 60, 480); c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(x + 57, 0, 3, 480); c.strokeStyle = 'rgba(120,90,50,.18)'; c.lineWidth = 1; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(x + 8 + k * 12, 0); c.bezierCurveTo(x + 4 + k * 12, 160, x + 12 + k * 12, 320, x + 8 + k * 12, 480); c.stroke(); } }
        const lg = c.createRadialGradient(600, 60, 30, 600, 200, 560); lg.addColorStop(0, 'rgba(255,240,190,.5)'); lg.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = lg; c.fillRect(0, 0, W, 480);
        // verktøytavle med omriss
        c.fillStyle = '#b08a58'; c.fillRect(70, 60, 300, 130); c.strokeStyle = '#6b4a2a'; c.lineWidth = 5; c.strokeRect(70, 60, 300, 130);
        c.fillStyle = 'rgba(90,60,30,.3)'; for (let i = 0; i < 40; i++) { c.beginPath(); c.arc(84 + (i % 10) * 30, 74 + Math.floor(i / 10) * 30, 2.5, 0, 7); c.fill(); }
        // gulv med flis og spon
        for (let x = 0; x < W; x += 75) { c.fillStyle = D.shadeCol('#8a5a34', ((x * 3) % 12) / 100 - .06); c.fillRect(x, 480, 73, 320); }
        c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(0, 480, W, 14);
        for (let i = 0; i < 28; i++) { c.fillStyle = R() < .5 ? '#e0bd84' : '#f0d4a0'; c.save(); c.translate(R() * W, 520 + R() * 270); c.rotate(R() * 3); c.beginPath(); c.ellipse(0, 0, 8, 3, 0, 0, 7); c.fill(); c.restore(); }
        // lampe
        c.strokeStyle = '#333'; c.lineWidth = 2; c.beginPath(); c.moveTo(600, 0); c.lineTo(600, 40); c.stroke(); c.fillStyle = '#3a5c48'; c.beginPath(); c.moveTo(570, 60); c.lineTo(630, 60); c.lineTo(615, 40); c.lineTo(585, 40); c.closePath(); c.fill(); c.fillStyle = '#fff6c8'; c.beginPath(); c.ellipse(600, 60, 26, 6, 0, 0, 7); c.fill();
      }), 0, 0, 1200, 800);
      // høvelbenk
      D.shadow(600, 632, 280, 14, .25);
      D.wood(330, 440, 540, 40, '#a77a4a', 'h', 20); g.strokeStyle = '#5a3a20'; g.lineWidth = 4; g.strokeRect(330, 440, 540, 40);
      g.fillStyle = '#5a3a20'; g.fillRect(360, 480, 26, 150); g.fillRect(814, 480, 26, 150); g.fillRect(360, 580, 480, 14);
      D.rr(840, 446, 40, 28, 4, '#6b4a2a', '#3e2c1c', 2); g.fillStyle = '#9aa3ad'; g.fillRect(868, 452, 26, 6);
      // verktøy på veggen
      MG.emo(g, '🔨', 120, 120, 60); MG.emo(g, '🔧', 220, 120, 60); MG.emo(g, '📏', 320, 120, 50);
      if (this.state === 'saw' || this.state === 'intro') {
        // planken og saga
        D.wood(400, 395, 400, 45, '#e0bd84', 'h', 45); g.strokeStyle = '#7a5a34'; g.lineWidth = 3; g.strokeRect(400, 395, 400, 45);
        const p = this.work / LEG_WORK;
        g.fillStyle = '#7a5a34'; g.fillRect(596, 395, 8, 45 * p);
        const sx = 600 + this.sawX;
        g.save(); g.translate(sx, 340);
        g.fillStyle = '#c9ccd6'; g.strokeStyle = '#4b5361'; g.lineWidth = 3;
        const bg = g.createLinearGradient(0, 0, 0, 40); bg.addColorStop(0, '#eef1f6'); bg.addColorStop(1, '#9aa3ad'); g.fillStyle = bg;
        g.beginPath(); g.moveTo(-200, 40); g.lineTo(140, 40); g.lineTo(140, 0); g.lineTo(-170, 20); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#4b5361'; for (let k = -196; k < 138; k += 9) { g.beginPath(); g.moveTo(k, 40); g.lineTo(k + 4.5, 47); g.lineTo(k + 9, 40); g.fill(); }
        g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(-150, 24, 260, 3); D.circ(120, 20, 4, '#c9ccd6', '#4b5361', 2);
        const hg = g.createLinearGradient(140, -20, 220, 40); hg.addColorStop(0, '#d06a50'); hg.addColorStop(1, '#8a3a28');
        D.rr(140, -20, 80, 60, 14, hg, '#6b2f22', 3); D.rr(160, -4, 40, 28, 10, '#6b2f22'); if (Math.abs(this.sawX) > 10 && Math.random() < .3) this.api.fx.burst(600, 440, { kind: 'chip', n: 2, speed: 160, up: 120, colors: ['#f0d4a0', '#e0bd84'], size: .6 });
        g.restore();
        D.rr(400, 470, 400, 18, 9, 'rgba(18,23,54,.6)'); D.rr(403, 473, 394 * p, 12, 6, '#7ee081');
        D.label(`BEIN ${Math.min(4, this.legs + 1)} AV 4`, 600, 520, 24);
      }
      for (const c of this.chips) { g.fillStyle = '#e0bd84'; g.save(); g.translate(c.x, c.y); g.rotate(c.t * 12); g.fillRect(-4, -2, 8, 4); g.restore(); }
      // stolen som lages
      if (this.state === 'paint' || (this.state === 'busy' && this.coat >= 1)) {
        const top = 620 - 510 * this.coat;
        this.drawChair(g, 600, 430, 1.5, 4, null, 1);
        if (this.color) { g.save(); g.beginPath(); g.rect(400, top, 400, 700); g.clip(); this.drawChair(g, 600, 430, 1.5, 4, this.color, 1); g.restore(); }
        if (this.state === 'paint') {
          for (let i = 0; i < PAINT.length; i++) { const y = 190 + i * 140, sel = this.color === PAINT[i][0]; D.shadow(1064, y + 54, 64, 8, .3); const cg = g.createLinearGradient(1000, 0, 1120, 0); cg.addColorStop(0, '#c9ccd6'); cg.addColorStop(.4, '#f4f6fa'); cg.addColorStop(1, '#8a929c'); D.rr(1000, y - 50, 120, 100, 14, cg, sel ? '#fff' : '#121736', sel ? 8 : 4); D.rr(1010, y - 22, 100, 50, 8, PAINT[i][0]); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(1016, y - 18, 30, 6); g.fillStyle = PAINT[i][0]; g.beginPath(); g.moveTo(1010, y - 52); g.quadraticCurveTo(1030, y - 30, 1040, y - 50); g.fill(); D.rr(996, y - 60, 128, 18, 8, '#9aa3ad', '#4b5361', 3); }
          D.rr(80, 300, 40, 300, 20, 'rgba(18,23,54,.6)'); D.rr(84, 596 - 292 * this.coat, 32, 292 * this.coat, 16, this.color || '#7ee081');
          if (this.brush) { g.save(); g.translate(this.bx, this.by); g.rotate(-0.5); D.rr(-8, -110, 16, 70, 6, '#c08a50', '#6b4422', 2); D.rr(-14, -46, 28, 16, 3, '#c0c6cc', '#4b5361', 2); g.fillStyle = this.color; g.beginPath(); g.moveTo(-14, -30); g.quadraticCurveTo(-16, 0, 0, 10); g.quadraticCurveTo(16, 0, 14, -30); g.fill(); g.strokeStyle = '#121736'; g.lineWidth = 2; g.stroke(); g.restore(); if (Math.random() < .3) this.api.fx.burst(this.bx, this.by, { kind: 'crumb', n: 1, speed: 60, colors: [this.color], size: .8 }); }
        }
      } else this.drawChair(g, 1010, 380, 0.9, this.legs, this.color, this.spiler);
      D.rr(20, 20, 280, 50, 25, 'rgba(18,23,54,.85)'); D.text(`🛠️ STOL ${Math.min(CHAIRS, this.chair + 1)} AV ${CHAIRS}`, 160, 46, 24, '#fff');
      if (this.state === 'paint') D.label(this.color ? 'MAL STOLEN MED FINGEREN!' : 'VELG EN FARGE TIL HØYRE!', 600, 760, 28, '#e0457b');
      D.vignette(.2);
      if (this.state !== 'intro' && this.state !== 'done') { const o = PAINT[this.order]; D.rr(20, 690, 330, 90, 24, 'rgba(18,23,54,.85)'); MG.emo(g, this.who, 70, 735, 60); D.text('BESTILLING:', 200, 715, 20, '#fff'); D.rr(120, 735, 180, 34, 17, o[0], '#fff', 3); D.text(`${o[1]} STOL`, 210, 753, 20, o[0] === '#ffcf2e' ? '#121736' : '#fff'); }
      if (this.flash) D.label(this.flash.txt, 600, 260, 38, '#3e9a41');
      else if (this.state === 'saw') D.label('DRA SAGA FRAM OG TILBAKE!', 600, 760, 26);
    }
  };
})();
