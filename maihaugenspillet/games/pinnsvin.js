// Øygardssetra: pinnsvinet med trillebåra fanger epler som faller fra treet.
// Først ett og ett eple, så to og tre samtidig, og fortere og fortere. Man kan miste fem epler.
// Trillebåra rommer fem epler. Da må pinnsvinet kjøre til bøtta til venstre og tømme den.
// Gulleple gir 5 kr. Råttent eple skal man ikke ta (det koster et liv), men det gjør ikke noe om det faller i bakken.
(() => {
  const LIVES = 5, GROUND = 712, CATCH_Y = 600, HALF = 78, MINX = 110, MAXX = 1090, CAP = 5, BUCKET_X = 58, BUCKET_CAP = 15, PIE_X = 1115, BOOST = 10;

  MG.games.pinnsvin = {
    snow: true, title: 'Pinnsvinet og eplene',
    init(api) {
      this.t = 0; this.state = 'intro'; this.x = 600; this.tx = 600; this.lives = LIVES; this.caught = 0; this.gold = 0; this.load = 0; this.banked = 0; this.flying = []; this.fullT = 0; this.bucket = 0; this.baker = null; this.pie = null; this.boost = 0; this.pies = 0;
      this.apples = []; this.splats = []; this.pops = []; this.nextIn = 1; this.drag = null; this.keys = {}; this.walk = 0; this.face = 1;
      api.dialog('<div class="row2 sayrow"><h3>PINNSVINET OG EPLENE 🦔</h3></div><p>DRA MED FINGEREN FOR Å STYRE PINNSVINET.<br>FANG EPLENE I TRILLEBÅRA!<br>🪣 TRILLEBÅRA ROMMER 5 EPLER. KJØR HELT TIL VENSTRE OG TØM DEN I BØTTA.<br>🥧 FULL BØTTE BLIR TIL EPLEPAI. SPIS PAIEN FOR EKSTRA FART!<br>⭐ GULLEPLE GIR 5 KR. IKKE TA DE RÅTNE! 🤢<br>DU KAN MISTE FEM EPLER.</p>',
        [['START', 1]], { sayText: 'Pinnsvinet og eplene. Dra med fingeren for å styre pinnsvinet, og fang eplene i trillebåra. Trillebåra rommer fem epler. Da må du kjøre helt til venstre og tømme den i bøtta. Når bøtta er full, kommer bakeren og lager eplepai. Spis paien, så får du ekstra fart! Gulleple gir fem kroner. Ikke ta de råtne eplene! Du kan miste fem epler.' })
        .then(() => { this.state = 'play'; });
    },
    // hvor mange epler kan være i lufta samtidig, og hvor fort faller de
    level() { const c = this.caught; return { max: c < 8 ? 1 : c < 20 ? 2 : c < 40 ? 3 : 4, v: Math.min(580, 210 + this.api.level() * 25 + c * 7) }; },
    spawn() {
      const r = Math.random(), kind = this.caught >= 5 && r < 0.07 ? 'gold' : this.caught >= 3 && r < 0.22 ? 'rot' : 'red';
      let x, tries = 0;
      do { x = MG.rnd(MINX + 20, MAXX - 20); tries++; } while (tries < 8 && this.apples.some(a => Math.abs(a.x - x) < 140 && a.y < 300));
      this.apples.push({ x, y: MG.rnd(170, 250), kind, v: 0, wob: MG.rnd(0, 6), hang: MG.rnd(0.4, 0.9) });
    },
    down(x) { if (this.state === 'play') { this.drag = true; this.tx = Math.max(MINX, Math.min(MAXX, x)); } },
    move(x) { if (this.drag) this.tx = Math.max(MINX, Math.min(MAXX, x)); },
    up() { this.drag = false; },
    key(k, d) { if (k === 'ArrowLeft' || k === 'ArrowRight') this.keys[k] = d; },
    update(dt) {
      this.t += dt;
      this.splats = this.splats.filter(s => (s.t += dt) < 1.2);
      this.pops = this.pops.filter(p => (p.t += dt) < 0.9);
      if (this.state !== 'play') return;
      // styring: følg fingeren, eller piltastene
      const fast = this.boost > 0 ? 2.1 : 1; if (this.boost > 0) this.boost -= dt;
      if (this.keys.ArrowLeft) this.tx = Math.max(MINX, this.tx - 700 * fast * dt);
      if (this.keys.ArrowRight) this.tx = Math.min(MAXX, this.tx + 700 * fast * dt);
      const dx = this.tx - this.x, step = Math.sign(dx) * Math.min(Math.abs(dx), 900 * fast * dt);
      if (this.boost > 0 && Math.abs(step) > 1 && Math.random() < .5) this.api.fx.burst(this.x - this.face * 120, 640, { kind: 'spark', n: 1, speed: 40 });
      this.x += step; if (Math.abs(step) > 0.5) { this.walk += Math.abs(step) * 0.05; this.face = step > 0 ? 1 : -1; }
      // nye epler
      const L = this.level(), falling = this.apples.length;
      this.nextIn -= dt;
      if (falling < L.max && this.nextIn <= 0) { this.spawn(); this.nextIn = falling ? MG.rnd(0.5, 1.1) : MG.rnd(0.2, 0.6); }
      for (const a of this.apples) {
        if (a.hang > 0) { a.hang -= dt; a.wob += dt * 25; continue; }   // eplet rister litt før det slipper
        if (a.bounce) { a.v += 1400 * dt; a.y += a.v * dt; a.x += a.vx * dt; a.wob += dt * 10; }
        else { a.v = Math.min(L.v, a.v + 900 * dt); a.y += a.v * dt; }
        const over = !a.done && !a.bounce && a.y >= CATCH_Y - 20 && a.y <= CATCH_Y + 25 && Math.abs(a.x - this.x) < HALF;
        if (over && a.kind !== 'rot' && this.load >= CAP) {
          // full trillebår: eplet spretter av og havner i bakken
          a.bounce = true; a.v = -380; a.vx = (a.x < this.x ? -1 : 1) * 220; this.api.sfx('tick');
          this.pops.push({ x: a.x, y: CATCH_Y - 40, txt: 'FULL!', c: '#e0457b', t: 0 }); this.fullT = 2.5;
        } else if (over) this.catchIt(a);
        else if (!a.done && a.y >= GROUND - 10) this.missIt(a);
      }
      // tøm trillebåra i bøtta når pinnsvinet er helt til venstre
      if (this.load > 0 && this.x <= MINX + 30) {
        for (let i = 0; i < this.load; i++) this.flying.push({ t: -i * 0.08, x0: this.x - 60, y0: CATCH_Y - 30 - (i % 2) * 14 });
        this.banked += this.load; this.bucket += this.load; this.load = 0; this.fullT = 0; this.api.sfx('good');
        this.pops.push({ x: BUCKET_X + 40, y: GROUND - 140, txt: '🪣 TØMT!', c: '#3e9a41', t: 0 });
        if (this.banked % 10 < 5) this.api.say('Tømt!');
      }
      this.flying = this.flying.filter(f => { f.t += dt / 0.45; if (f.t >= 1 && !f.fx) { f.fx = 1; this.api.fx.burst(BUCKET_X, GROUND - 80, { kind: 'spark', n: 3, speed: 90 }); } return f.t < 1; });
      if (this.fullT > 0) this.fullT -= dt;
      // full bøtte: bakeren henter den, baker eplepai og setter paien på høyre side
      if (!this.baker && this.bucket >= BUCKET_CAP) { this.baker = { phase: 'in', x: -80, ph: 0 }; this.api.say('Bøtta er full! Bakeren kommer og henter eplene.'); }
      const bk = this.baker;
      if (bk) {
        const sp = 240 * dt; bk.ph += dt * 10;
        if (bk.phase === 'in') { bk.x += sp; if (bk.x >= BUCKET_X + 40) { this.bucket -= BUCKET_CAP; bk.phase = 'out'; this.api.sfx('pop'); } }
        else if (bk.phase === 'out') { bk.x -= sp; if (bk.x < -100) { bk.phase = 'bake'; bk.t = 5; } }
        else if (bk.phase === 'bake') { bk.t -= dt; if (bk.t <= 0) { bk.phase = 'in2'; bk.x = 1300; } }
        else if (bk.phase === 'in2') { bk.x -= sp; if (bk.x <= PIE_X + 70) { if (!this.pie) this.pie = { t: 0 }; bk.phase = 'out2'; this.api.sfx('good'); this.api.say('Eplepaien er ferdig! Spis den for ekstra fart.'); this.api.fx.burst(PIE_X, GROUND - 30, { kind: 'star', n: 8, speed: 120 }); } }
        else if (bk.phase === 'out2') { bk.x += sp; if (bk.x > 1320) this.baker = null; }
      }
      if (this.pie) { this.pie.t += dt; if (this.x >= MAXX - 40) { this.pie = null; this.pies++; this.boost = BOOST; this.api.sfx('win'); this.api.say('Nam! Ekstra fart!'); this.api.fx.burst(this.x, 600, { kind: 'star', n: 16, speed: 260 }); this.pops.push({ x: Math.min(this.x, 960), y: CATCH_Y - 60, txt: '⚡ EKSTRA FART!', c: '#e0457b', t: 0 }); } }
      this.apples = this.apples.filter(a => !a.done);
    },
    catchIt(a) {
      const api = this.api; a.done = true;
      if (a.kind === 'rot') {
        this.lives--; api.sfx('bad'); this.pops.push({ x: a.x, y: CATCH_Y - 40, txt: '🤢 RÅTTENT!', c: '#8a6a2a', t: 0 });
        api.say(this.lives > 0 ? 'Æsj, et råttent eple!' : 'Æsj!');
      } else {
        this.caught++; this.load++; api.sfx('schmukk'); if (a.kind === 'gold') api.sfx('win');
        if (this.load >= CAP) { this.fullT = 3; api.say('Trillebåra er full! Kjør til bøtta.'); } api.fx.burst(a.x, CATCH_Y, { kind: a.kind === 'gold' ? 'star' : 'spark', n: a.kind === 'gold' ? 14 : 5, speed: 160 });
        if (a.kind === 'gold') { this.gold++; this.pops.push({ x: a.x, y: CATCH_Y - 40, txt: '⭐ +5 KR', c: '#d29b00', t: 0 }); api.say('Gulleple!'); }
        else this.pops.push({ x: a.x, y: CATCH_Y - 40, txt: '+1', c: '#3e9a41', t: 0 });
        if (this.caught % 10 === 0) api.say(`${this.caught} epler!`);
      }
      if (this.lives <= 0) this.end();
    },
    missIt(a) {
      a.done = true;
      this.splats.push({ x: a.x, kind: a.kind, t: 0 });
      if (a.kind === 'rot') return;           // råtne epler kan gjerne falle i bakken
      this.lives--; this.api.sfx('splash');
      if (this.lives > 0) this.api.say(`Oi! ${this.lives} igjen.`);
      if (this.lives <= 0) this.end();
    },
    end() {
      if (this.state === 'done') return;
      this.state = 'done'; this.drag = false;
      const c = this.caught, coins = Math.floor(c / 2) + this.gold * 5;
      this.api.finish({ stars: c >= 40 ? 3 : c >= 20 ? 2 : 1, coins, score: c,
        text: `PINNSVINET FANGET ${c} EPLER${this.gold ? ` OG ${this.gold} GULLEPLER` : ''}!<br>DU FÅR ${coins} KR.`,
        sayText: `Pinnsvinet fanget ${c} epler! Du får ${coins} kroner.` });
    },
    apple(g, x, y, kind, s, wob) {
      const D = this.api.D;
      g.save(); g.translate(x, y); g.rotate(Math.sin(wob || 0) * 0.15); g.scale(s || 1, s || 1);
      const col = kind === 'gold' ? '#ffcf2e' : kind === 'rot' ? '#8a6a2a' : '#e0453a', st = kind === 'gold' ? '#a07c1c' : kind === 'rot' ? '#4d3a14' : '#8e1f17';
      const ag = g.createRadialGradient(-8, -4, 2, 0, 4, 28); ag.addColorStop(0, D.shadeCol(col, 0.45)); ag.addColorStop(.6, col); ag.addColorStop(1, D.shadeCol(col, -0.3));
      g.fillStyle = ag; g.strokeStyle = st; g.lineWidth = 3; g.beginPath(); g.moveTo(0, -16); g.bezierCurveTo(14, -24, 28, -12, 24, 8); g.bezierCurveTo(20, 26, 8, 30, 0, 26); g.bezierCurveTo(-8, 30, -20, 26, -24, 8); g.bezierCurveTo(-28, -12, -14, -24, 0, -16); g.fill(); g.stroke();
      if (kind === 'red') { g.strokeStyle = 'rgba(255,220,120,.35)'; g.lineWidth = 2; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(k * 6, -12); g.quadraticCurveTo(k * 9, 6, k * 5, 22); g.stroke(); } }
      g.fillStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.ellipse(-9, -5, 5, 9, -0.5, 0, 7); g.fill();
      g.strokeStyle = '#5a3a20'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -18); g.lineTo(3, -30); g.stroke();
      g.fillStyle = '#3e9a41'; g.beginPath(); g.ellipse(12, -26, 11, 5, -0.4, 0, 7); g.fill(); g.strokeStyle = '#2a6a2d'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(3, -23); g.lineTo(21, -29); g.stroke();
      if (kind === 'rot') { D.circ(-7, 8, 5, '#4d3a14'); D.circ(8, -2, 4, '#4d3a14'); D.circ(4, 14, 3, '#4d3a14'); }
      if (kind === 'gold') { g.fillStyle = '#fff'; g.font = '900 18px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('★', 0, 6); }
      g.restore();
    },
    hedgehog(g) {
      const D = this.api.D, x = this.x, y = 650, f = this.face, bob = Math.abs(Math.sin(this.walk)) * 4;
      g.save(); g.translate(x, y - bob);
      // trillebåra foran pinnsvinet (rister litt når den er full)
      const full = this.load >= CAP, sh = full && this.fullT > 0 ? Math.sin(this.t * 40) * 3 * Math.min(1, this.fullT) : 0;
      g.save(); g.translate(sh, 0); g.scale(f, 1);
      g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(0, 62 + bob, 130, 14, 0, 0, 7); g.fill();
      D.circ(70, 46, 18, '#3a3a44', '#121736', 3); g.strokeStyle = '#9aa3ad'; g.lineWidth = 2; for (let k = 0; k < 4; k++) { const an = this.x / 18 + k * .785; g.beginPath(); g.moveTo(70 - Math.cos(an) * 13, 46 - Math.sin(an) * 13); g.lineTo(70 + Math.cos(an) * 13, 46 + Math.sin(an) * 13); g.stroke(); } D.circ(70, 46, 5, '#c0c6cc', '#121736', 1.5);
      g.strokeStyle = '#7a5a34'; g.lineWidth = 7; g.beginPath(); g.moveTo(-60, 4); g.lineTo(-95, 30); g.stroke();
      g.fillStyle = '#e0453a'; g.strokeStyle = '#121736'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(-70, -40); g.lineTo(80, -40); g.lineTo(62, 22); g.lineTo(-52, 22); g.closePath(); g.fill(); g.stroke();
      // eplene i båra
      const n = Math.min(CAP, this.load);
      for (let i = 0; i < n; i++) { const col = [1, 3, 0, 2, 4][i]; this.apple(g, -48 + col * 24, -44 - (i % 2) * 12, 'red', 0.55); }
      // full: en haug med epler renner over, og et rødt FULL-skilt
      if (full) {
        for (const [ax, ay, w] of [[-36, -66, .2], [-8, -74, -.3], [20, -66, .4], [44, -58, .1], [6, -92, 0], [-58, -48, .5], [70, -34, -.4]]) this.apple(g, ax, ay, 'red', 0.5, w + Math.sin(this.t * 3) * .2);
        g.save(); g.scale(f, 1); D.rr(-38, -6, 76, 30, 8, '#e0453a', '#fff', 3); D.text('FULL', 0, 10, 20, '#fff'); g.restore();
      }
      // pinnsvinet bak båra
      const hx = -120;
      for (let layer = 0; layer < 2; layer++) {
        g.fillStyle = layer ? '#8a6a48' : '#4a3018';
        for (let i = 0; i < 15; i++) { const a = Math.PI + 0.05 + i * Math.PI / 14 + layer * .1, len = 52 - layer * 8 + (i % 2) * 6; g.beginPath(); g.moveTo(hx + Math.cos(a - .08) * 28, 12 + Math.sin(a - .08) * 26); g.lineTo(hx + Math.cos(a) * len, 12 + Math.sin(a) * len * .85); g.lineTo(hx + Math.cos(a + .14) * 28, 12 + Math.sin(a + .14) * 26); g.fill(); }
      }
      g.fillStyle = 'rgba(255,240,210,.6)'; for (let i = 0; i < 7; i++) { const a = Math.PI + .3 + i * .38; g.beginPath(); g.arc(hx + Math.cos(a) * 46, 12 + Math.sin(a) * 40, 2, 0, 7); g.fill(); }
      const bg = g.createRadialGradient(hx - 8, -6, 4, hx, 14, 44); bg.addColorStop(0, '#a67448'); bg.addColorStop(1, '#6b4422');
      g.fillStyle = bg; g.beginPath(); g.ellipse(hx, 14, 42, 30, 0, Math.PI, 0); g.fill();
      const fg = g.createRadialGradient(hx + 30, 6, 3, hx + 34, 14, 24); fg.addColorStop(0, '#f6dfbe'); fg.addColorStop(1, '#cfa678');
      g.fillStyle = fg; g.beginPath(); g.ellipse(hx + 34, 14, 22, 16, 0.2, 0, 7); g.fill(); g.strokeStyle = '#8a5a34'; g.lineWidth = 2; g.stroke();
      D.circ(hx + 28, -2, 5, '#cfa678', '#8a5a34', 1.5);
      D.circ(hx + 54, 10, 6, '#121736'); D.circ(hx + 52, 8, 1.8, '#fff');
      D.circ(hx + 36, 4, 4.5, '#121736'); D.circ(hx + 37.5, 2.5, 1.6, '#fff');
      g.fillStyle = 'rgba(240,120,120,.4)'; g.beginPath(); g.arc(hx + 38, 16, 4, 0, 7); g.fill();
      g.strokeStyle = '#121736'; g.lineWidth = 2; g.beginPath(); g.arc(hx + 46, 16, 5, .3, 1.8); g.stroke();
      g.fillStyle = '#4a2e1d'; g.fillRect(hx - 20, 36, 12, 14); g.fillRect(hx + 10, 36, 12, 14);
      g.restore(); g.restore();
    },
    draw(g) {
      const D = this.api.D;
      D.sky(0, 0, 1200, GROUND, { n: 3 });
      D.mountains(380, GROUND - 380 + 10, ['#a9c0d8', '#8fb880'], 5);
      // gjerde langt bak
      g.fillStyle = 'rgba(120,90,50,.6)'; for (let x = 0; x < 1200; x += 46) g.fillRect(x, GROUND - 70, 8, 70); g.fillRect(0, GROUND - 56, 1200, 6); g.fillRect(0, GROUND - 30, 1200, 6);
      // treet med bark og løv i lag
      const tg = g.createLinearGradient(560, 0, 640, 0); tg.addColorStop(0, '#5a3e22'); tg.addColorStop(.4, '#8a6238'); tg.addColorStop(1, '#4a321a');
      g.fillStyle = tg; g.beginPath(); g.moveTo(548, GROUND + 4); g.quadraticCurveTo(570, 500, 566, 230); g.lineTo(634, 230); g.quadraticCurveTo(630, 500, 652, GROUND + 4); g.fill();
      g.strokeStyle = 'rgba(50,30,15,.5)'; g.lineWidth = 2; for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(575 + k * 9, 260 + (k % 3) * 40); g.bezierCurveTo(572 + k * 9, 380, 580 + k * 9, 500, 574 + k * 9, 690); g.stroke(); }
      g.strokeStyle = '#6b4a2a'; g.lineWidth = 22; g.lineCap = 'round'; g.beginPath(); g.moveTo(590, 320); g.quadraticCurveTo(470, 260, 360, 230); g.moveTo(612, 300); g.quadraticCurveTo(730, 250, 860, 230); g.stroke();
      const blobs = [[600, 150, 190], [330, 200, 150], [870, 200, 150], [170, 250, 110], [1030, 250, 110], [470, 110, 120], [730, 110, 120]];
      g.fillStyle = '#2f6f30'; for (const [x, y, r] of blobs) { g.beginPath(); g.arc(x + 6, y + 14, r, 0, 7); g.fill(); }
      g.fillStyle = '#3e8a3a'; for (const [x, y, r] of blobs) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
      g.fillStyle = '#4fa44a'; for (const [x, y, r] of blobs) { g.beginPath(); g.arc(x - r * .2, y - r * .25, r * .62, 0, 7); g.fill(); }
      g.fillStyle = '#66b85a'; for (const [x, y, r] of blobs) { g.beginPath(); g.arc(x - r * .35, y - r * .4, r * .3, 0, 7); g.fill(); }
      D.img(D.tex('lov', 1200, 450, (c, W, H, R) => { for (let i = 0; i < 500; i++) { const [bx, by, br] = blobs[i % blobs.length], an = R() * 6.28, d = R() * br * .95; c.fillStyle = R() < .5 ? 'rgba(20,60,20,.35)' : 'rgba(190,240,150,.35)'; c.beginPath(); c.ellipse(bx + Math.cos(an) * d, by + Math.sin(an) * d, 6, 3.5, an, 0, 7); c.fill(); } }), 0, 0, 1200, 450);
      // bakken
      D.grass(0, GROUND, 1200, 100, '#86c45e');
      g.fillStyle = '#6fb04a'; g.fillRect(0, GROUND, 1200, 6);
      g.strokeStyle = '#5f9b3c'; g.lineWidth = 3; g.lineCap = 'round'; for (let x = 0; x < 1200; x += 9) { g.beginPath(); g.moveTo(x, GROUND + 4); g.lineTo(x + Math.sin(this.t * 2 + x) * 2, GROUND - 6 - (x * 7) % 8); g.stroke(); }
      for (const s of this.splats) {
        g.globalAlpha = 1 - s.t / 1.2;
        g.fillStyle = s.kind === 'gold' ? '#ffcf2e' : s.kind === 'rot' ? '#6b5020' : '#e0453a';
        g.beginPath(); g.ellipse(s.x, GROUND + 6, 30, 9, 0, 0, 7); g.fill();
        for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(s.x + Math.cos(i * 1.3) * 30 * (0.5 + s.t), GROUND - 4 - Math.abs(Math.sin(i * 1.3)) * 20 * s.t, 5, 0, 7); g.fill(); }
        g.globalAlpha = 1;
      }
      for (const a of this.apples) this.apple(g, a.x + (a.hang > 0 ? Math.sin(a.wob) * 3 : 0), a.y, a.kind, 1, a.hang > 0 ? 0 : a.wob + this.t * 4);
      this.hedgehog(g);
      // bøtta til venstre
      const bx = BUCKET_X, by = GROUND;
      D.shadow(bx + 6, by + 4, 54, 10, .3);
      const bg = g.createLinearGradient(bx - 46, 0, bx + 46, 0); bg.addColorStop(0, '#6b4422'); bg.addColorStop(.4, '#b07a45'); bg.addColorStop(1, '#5a3418');
      g.fillStyle = bg; g.strokeStyle = '#3e2c1c'; g.lineWidth = 4; g.beginPath(); g.moveTo(bx - 50, by - 110); g.lineTo(bx + 50, by - 110); g.lineTo(bx + 40, by); g.lineTo(bx - 40, by); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(40,25,10,.45)'; g.lineWidth = 2; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(bx + k * 20, by - 108); g.lineTo(bx + k * 16, by - 2); g.stroke(); }
      for (const yy of [by - 92, by - 26]) { const w = 80 + 20 * (by - yy) / 110; g.fillStyle = '#8a929c'; g.fillRect(bx - w / 2, yy, w, 8); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(bx - w / 2, yy, w, 2); }
      const heap = Math.min(9, Math.ceil(this.bucket * 9 / BUCKET_CAP));
      for (let i = 0; i < heap; i++) this.apple(g, bx - 30 + (i % 4) * 20 + (Math.floor(i / 4) % 2) * 10, by - 116 - Math.floor(i / 4) * 12, 'red', 0.5);
      D.rr(bx - 34, by - 66, 68, 32, 16, '#fff', '#121736', 3); D.text(`${Math.min(this.bucket, BUCKET_CAP)}/${BUCKET_CAP}`, bx, by - 49, 18, '#121736');
      for (const f of this.flying) { if (f.t < 0) continue; const k = f.t, x = f.x0 + (bx - f.x0) * k, y = f.y0 + (by - 120 - f.y0) * k - Math.sin(k * Math.PI) * 90; this.apple(g, x, y, 'red', 0.55, k * 8); }
      // eplepaien på høyre side
      if (this.pie) {
        const px = PIE_X, py = GROUND - 8, bob = Math.sin(this.pie.t * 4) * 2;
        D.rr(px - 60, py - 34, 120, 34, 6, '#8a5a30', '#4d2d18', 3); g.fillStyle = '#6b4422'; g.fillRect(px - 52, py, 10, 10); g.fillRect(px + 42, py, 10, 10);
        D.shadow(px, py - 32, 56, 8, .3);
        g.fillStyle = '#d8d8d8'; g.beginPath(); g.ellipse(px, py - 44 + bob, 58, 16, 0, 0, 7); g.fill(); g.strokeStyle = '#8a8a8a'; g.lineWidth = 2; g.stroke();
        const pg = g.createRadialGradient(px - 14, py - 58 + bob, 4, px, py - 50 + bob, 56); pg.addColorStop(0, '#f2c27a'); pg.addColorStop(1, '#b8742e');
        g.fillStyle = pg; g.beginPath(); g.ellipse(px, py - 52 + bob, 50, 16, 0, 0, 7); g.fill(); g.strokeStyle = '#7a4a1a'; g.lineWidth = 3; g.stroke();
        g.save(); g.beginPath(); g.ellipse(px, py - 52 + bob, 46, 13, 0, 0, 7); g.clip(); g.strokeStyle = '#e8b064'; g.lineWidth = 5; for (let k = -4; k <= 4; k++) { g.beginPath(); g.moveTo(px + k * 12 - 14, py - 68 + bob); g.lineTo(px + k * 12 + 14, py - 36 + bob); g.moveTo(px + k * 12 + 14, py - 68 + bob); g.lineTo(px + k * 12 - 14, py - 36 + bob); g.stroke(); } g.restore();
        for (let k = 0; k < 3; k++) { const st = (this.pie.t * 0.6 + k / 3) % 1; g.strokeStyle = `rgba(255,255,255,${0.6 * (1 - st)})`; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(px - 20 + k * 20, py - 66 - st * 50); g.quadraticCurveTo(px - 10 + k * 20, py - 76 - st * 50, px - 20 + k * 20, py - 86 - st * 50); g.stroke(); }
        if (this.state === 'play') { const ax = PIE_X - 110 - Math.sin(this.t * 6) * 10; g.save(); g.translate(ax, GROUND - 190); g.scale(-1, 1); g.fillStyle = '#ffcf2e'; g.strokeStyle = '#121736'; g.lineWidth = 4; g.beginPath(); g.moveTo(-50, 0); g.lineTo(-16, -28); g.lineTo(-16, -12); g.lineTo(40, -12); g.lineTo(40, 12); g.lineTo(-16, 12); g.lineTo(-16, 28); g.closePath(); g.fill(); g.stroke(); g.restore(); D.label('🥧 SPIS PAIEN!', PIE_X - 40, GROUND - 250, 22, '#e0457b'); }
      }
      // bakeren som henter bøtta og kommer med pai
      const bk = this.baker;
      if (bk && bk.phase !== 'bake') {
        const x = bk.x, y = GROUND, sw = Math.sin(bk.ph) * 8, dir = bk.phase === 'in' || bk.phase === 'out2' ? 1 : -1;
        D.shadow(x, y + 2, 34, 8, .3);
        g.save(); g.translate(x, y); g.scale(dir, 1);
        g.strokeStyle = '#3a3f5c'; g.lineWidth = 12; g.lineCap = 'round'; g.beginPath(); g.moveTo(-6, -60); g.lineTo(-6 + sw, -6); g.moveTo(6, -60); g.lineTo(6 - sw, -6); g.stroke();
        g.fillStyle = '#2a1d12'; g.beginPath(); g.ellipse(-2 + sw, -4, 11, 6, 0, 0, 7); g.ellipse(10 - sw, -4, 11, 6, 0, 0, 7); g.fill();
        D.rr(-24, -130, 48, 76, 16, '#ffffff', '#121736', 3); D.rr(-18, -104, 36, 50, 6, '#f4efe2', '#c9ccd6', 2);
        g.strokeStyle = '#f2c29b'; g.lineWidth = 9; g.beginPath(); g.moveTo(14, -118); g.lineTo(34, -92); g.stroke();
        D.circ(0, -152, 22, '#f2c29b', '#121736', 3); D.circ(8, -156, 2.5, '#121736'); g.fillStyle = 'rgba(230,120,120,.45)'; g.beginPath(); g.arc(12, -146, 4, 0, 7); g.fill();
        g.strokeStyle = '#121736'; g.lineWidth = 2; g.beginPath(); g.arc(6, -146, 7, .3, 2); g.stroke();
        g.fillStyle = '#7a4a1e'; g.beginPath(); g.ellipse(4, -142, 9, 4, 0, 0, Math.PI); g.fill();
        // kokkelue
        g.fillStyle = '#fff'; g.strokeStyle = '#c9ccd6'; g.lineWidth = 2; g.fillRect(-18, -178, 36, 12); g.strokeRect(-18, -178, 36, 12);
        for (const [cx, cy, rr] of [[-12, -186, 11], [0, -192, 13], [12, -186, 11]]) { g.beginPath(); g.arc(cx, cy, rr, 0, 7); g.fill(); g.stroke(); }
        g.restore();
        // det bakeren bærer
        const hx = x + dir * 34, hy = y - 92;
        if (bk.phase === 'out') { D.rr(hx - 24, hy, 48, 40, 6, '#a0703f', '#3e2c1c', 3); for (let k = 0; k < 4; k++) this.apple(g, hx - 15 + k * 10, hy - 4, 'red', 0.4); }
        if (bk.phase === 'in2') { g.fillStyle = '#d8d8d8'; g.beginPath(); g.ellipse(hx, hy + 4, 34, 9, 0, 0, 7); g.fill(); g.fillStyle = '#c88a3e'; g.beginPath(); g.ellipse(hx, hy, 30, 9, 0, 0, 7); g.fill(); g.strokeStyle = '#7a4a1a'; g.lineWidth = 2; g.stroke(); }
      }
      if (bk && bk.phase === 'bake') { D.label(`🥧 BAKEREN LAGER EPLEPAI ... ${Math.ceil(bk.t)}`, 600, 790 - 60, 22, '#8a5a30'); }
      if (this.boost > 0) { D.rr(this.x - 60, 520, 120, 14, 7, 'rgba(18,23,54,.7)'); D.rr(this.x - 58, 522, 116 * this.boost / BOOST, 10, 5, '#ffcf2e'); D.text('⚡', this.x - 74, 527, 22); }
      // telleren over trillebåra viser alltid hvor mange epler som er i den
      if (this.state === 'play' || this.state === 'intro') { const full = this.load >= CAP; D.label(`🍎 ${Math.min(CAP, this.load)}/${CAP}`, this.x, 470, 26, full ? '#e0453a' : 'rgba(18,23,54,.85)', '#fff'); }
      // full trillebår: pil til bøtta
      if (this.state === 'play' && this.load >= CAP) {
        const pulse = 1 + Math.sin(this.t * 8) * 0.08, ax = bx + 30 + Math.sin(this.t * 6) * 10;
        g.save(); g.translate(ax + 70, by - 190); g.scale(pulse, pulse); g.fillStyle = '#e0457b'; g.strokeStyle = '#fff'; g.lineWidth = 4;
        g.beginPath(); g.moveTo(-60, 0); g.lineTo(-20, -34); g.lineTo(-20, -14); g.lineTo(50, -14); g.lineTo(50, 14); g.lineTo(-20, 14); g.lineTo(-20, 34); g.closePath(); g.fill(); g.stroke(); g.restore();
        D.label('TRILLEBÅRA ER FULL! TØM DEN I BØTTA ⬅', 600, 150, 30, '#e0457b');
      }
      for (const p of this.pops) { g.globalAlpha = 1 - p.t / 0.9; D.text(p.txt, p.x, p.y - p.t * 70, 34, p.c); g.globalAlpha = 1; }
      // liv og telling
      D.rr(20, 20, 330, 60, 30, 'rgba(18,23,54,.85)');
      for (let i = 0; i < LIVES; i++) { g.globalAlpha = i < this.lives ? 1 : 0.25; this.apple(g, 60 + i * 60, 50, 'red', 0.8); g.globalAlpha = 1; }
      D.rr(900, 20, 280, 60, 30, '#ffcf2e'); D.text(`🍎 ${this.caught}`, 1040, 51, 32, '#121736'); if (this.state === 'play') this.api.bestBadge(600, 50, this.caught);
      D.vignette(.2);
      if (this.state === 'play' && this.t < 6) D.label('DRA MED FINGEREN!', 600, 780, 24);
    }
  };
})();
