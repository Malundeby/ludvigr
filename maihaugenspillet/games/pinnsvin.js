// Øygardssetra: pinnsvinet med trillebåra fanger epler som faller fra treet.
// Først ett og ett eple, så to og tre samtidig, og fortere og fortere. Man kan miste fem epler.
// Gulleple gir 5 kr. Råttent eple skal man ikke ta (det koster et liv), men det gjør ikke noe om det faller i bakken.
(() => {
  const LIVES = 5, GROUND = 712, CATCH_Y = 600, HALF = 78, MINX = 110, MAXX = 1090;

  MG.games.pinnsvin = {
    title: 'Pinnsvinet og eplene',
    init(api) {
      this.t = 0; this.state = 'intro'; this.x = 600; this.tx = 600; this.lives = LIVES; this.caught = 0; this.gold = 0;
      this.apples = []; this.splats = []; this.pops = []; this.nextIn = 1; this.drag = null; this.keys = {}; this.walk = 0; this.face = 1;
      api.dialog('<div class="row2 sayrow"><h3>PINNSVINET OG EPLENE 🦔</h3></div><p>DRA MED FINGEREN FOR Å STYRE PINNSVINET.<br>FANG EPLENE I TRILLEBÅRA!<br>⭐ GULLEPLE GIR 5 KR. IKKE TA DE RÅTNE! 🤢<br>DU KAN MISTE FEM EPLER.</p>',
        [['START', 1]], { sayText: 'Pinnsvinet og eplene. Dra med fingeren for å styre pinnsvinet, og fang eplene i trillebåra. Gulleple gir fem kroner. Ikke ta de råtne eplene! Du kan miste fem epler.' })
        .then(() => { this.state = 'play'; });
    },
    // hvor mange epler kan være i lufta samtidig, og hvor fort faller de
    level() { const c = this.caught; return { max: c < 8 ? 1 : c < 20 ? 2 : c < 40 ? 3 : 4, v: Math.min(560, 210 + c * 7) }; },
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
      if (this.keys.ArrowLeft) this.tx = Math.max(MINX, this.tx - 900 * dt);
      if (this.keys.ArrowRight) this.tx = Math.min(MAXX, this.tx + 900 * dt);
      const dx = this.tx - this.x, step = Math.sign(dx) * Math.min(Math.abs(dx), 1300 * dt);
      this.x += step; if (Math.abs(step) > 0.5) { this.walk += Math.abs(step) * 0.05; this.face = step > 0 ? 1 : -1; }
      // nye epler
      const L = this.level(), falling = this.apples.length;
      this.nextIn -= dt;
      if (falling < L.max && this.nextIn <= 0) { this.spawn(); this.nextIn = falling ? MG.rnd(0.5, 1.1) : MG.rnd(0.2, 0.6); }
      for (const a of this.apples) {
        if (a.hang > 0) { a.hang -= dt; a.wob += dt * 25; continue; }   // eplet rister litt før det slipper
        a.v = Math.min(L.v, a.v + 900 * dt); a.y += a.v * dt;
        if (!a.done && a.y >= CATCH_Y - 20 && a.y <= CATCH_Y + 25 && Math.abs(a.x - this.x) < HALF) this.catchIt(a);
        else if (!a.done && a.y >= GROUND - 10) this.missIt(a);
      }
      this.apples = this.apples.filter(a => !a.done);
    },
    catchIt(a) {
      const api = this.api; a.done = true;
      if (a.kind === 'rot') {
        this.lives--; api.sfx('bad'); this.pops.push({ x: a.x, y: CATCH_Y - 40, txt: '🤢 RÅTTENT!', c: '#8a6a2a', t: 0 });
        api.say(this.lives > 0 ? 'Æsj, et råttent eple!' : 'Æsj!');
      } else {
        this.caught++; api.sfx(a.kind === 'gold' ? 'win' : 'coin');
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
      D.circ(0, 4, 24, col, st, 3);
      g.fillStyle = 'rgba(255,255,255,.45)'; g.beginPath(); g.ellipse(-8, -4, 6, 9, -0.5, 0, 7); g.fill();
      g.strokeStyle = '#5a3a20'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, -18); g.lineTo(3, -30); g.stroke();
      g.fillStyle = '#3e9a41'; g.beginPath(); g.ellipse(12, -26, 10, 5, -0.4, 0, 7); g.fill();
      if (kind === 'rot') { D.circ(-7, 8, 5, '#4d3a14'); D.circ(8, -2, 4, '#4d3a14'); D.circ(4, 14, 3, '#4d3a14'); }
      if (kind === 'gold') { g.fillStyle = '#fff'; g.font = '900 18px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('★', 0, 6); }
      g.restore();
    },
    hedgehog(g) {
      const D = this.api.D, x = this.x, y = 650, f = this.face, bob = Math.abs(Math.sin(this.walk)) * 4;
      g.save(); g.translate(x, y - bob);
      // trillebåra foran pinnsvinet
      g.save(); g.scale(f, 1);
      g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(0, 62 + bob, 130, 14, 0, 0, 7); g.fill();
      D.circ(70, 46, 18, '#3a3a44', '#121736', 3); D.circ(70, 46, 6, '#9aa3ad');
      g.strokeStyle = '#7a5a34'; g.lineWidth = 7; g.beginPath(); g.moveTo(-60, 4); g.lineTo(-95, 30); g.stroke();
      g.fillStyle = '#e0453a'; g.strokeStyle = '#121736'; g.lineWidth = 4;
      g.beginPath(); g.moveTo(-70, -40); g.lineTo(80, -40); g.lineTo(62, 22); g.lineTo(-52, 22); g.closePath(); g.fill(); g.stroke();
      // eplene i båra
      const n = Math.min(14, this.caught);
      for (let i = 0; i < n; i++) { const row = Math.floor(i / 5), col = i % 5; this.apple(g, -48 + col * 24 + row * 12, -44 - row * 14, 'red', 0.5); }
      // pinnsvinet bak båra
      const hx = -120;
      g.fillStyle = '#6b4a2a';
      for (let i = 0; i < 9; i++) { const a = Math.PI + i * Math.PI / 8; g.beginPath(); g.moveTo(hx + Math.cos(a) * 30, 12 + Math.sin(a) * 30); g.lineTo(hx + Math.cos(a) * 54, 12 + Math.sin(a) * 54); g.lineTo(hx + Math.cos(a + 0.2) * 30, 12 + Math.sin(a + 0.2) * 30); g.fill(); }
      g.fillStyle = '#8a5a34'; g.beginPath(); g.ellipse(hx, 14, 42, 30, 0, Math.PI, 0); g.fill();
      g.fillStyle = '#e8c9a0'; g.beginPath(); g.ellipse(hx + 34, 14, 22, 16, 0.2, 0, 7); g.fill();
      D.circ(hx + 54, 10, 6, '#121736'); D.circ(hx + 36, 4, 4, '#121736'); D.circ(hx + 37, 3, 1.5, '#fff');
      g.fillStyle = '#4a2e1d'; g.fillRect(hx - 20, 36, 12, 14); g.fillRect(hx + 10, 36, 12, 14);
      g.restore(); g.restore();
    },
    draw(g) {
      const D = this.api.D;
      g.fillStyle = '#a8dcff'; g.fillRect(0, 0, 1200, 800);
      g.fillStyle = '#d9eefc'; g.beginPath(); g.arc(1050, 90, 40, 0, 7); g.arc(1100, 80, 50, 0, 7); g.fill();
      // treet
      g.fillStyle = '#7a5a34'; g.fillRect(560, 230, 80, 480);
      g.fillStyle = '#3e8a3a';
      for (const [x, y, r] of [[600, 150, 190], [330, 200, 150], [870, 200, 150], [170, 250, 110], [1030, 250, 110], [470, 110, 120], [730, 110, 120]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
      g.fillStyle = '#4fa44a'; for (const [x, y, r] of [[560, 110, 70], [800, 170, 60], [300, 170, 60]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
      // bakken
      g.fillStyle = '#86c45e'; g.fillRect(0, GROUND, 1200, 100); g.fillStyle = '#6fb04a'; g.fillRect(0, GROUND, 1200, 8);
      for (const s of this.splats) {
        g.globalAlpha = 1 - s.t / 1.2;
        g.fillStyle = s.kind === 'gold' ? '#ffcf2e' : s.kind === 'rot' ? '#6b5020' : '#e0453a';
        g.beginPath(); g.ellipse(s.x, GROUND + 6, 30, 9, 0, 0, 7); g.fill();
        for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(s.x + Math.cos(i * 1.3) * 30 * (0.5 + s.t), GROUND - 4 - Math.abs(Math.sin(i * 1.3)) * 20 * s.t, 5, 0, 7); g.fill(); }
        g.globalAlpha = 1;
      }
      for (const a of this.apples) this.apple(g, a.x + (a.hang > 0 ? Math.sin(a.wob) * 3 : 0), a.y, a.kind, 1, a.hang > 0 ? 0 : a.wob + this.t * 4);
      this.hedgehog(g);
      for (const p of this.pops) { g.globalAlpha = 1 - p.t / 0.9; D.text(p.txt, p.x, p.y - p.t * 70, 34, p.c); g.globalAlpha = 1; }
      // liv og telling
      D.rr(20, 20, 330, 60, 30, 'rgba(18,23,54,.85)');
      for (let i = 0; i < LIVES; i++) { g.globalAlpha = i < this.lives ? 1 : 0.25; this.apple(g, 60 + i * 60, 50, 'red', 0.8); g.globalAlpha = 1; }
      D.rr(900, 20, 280, 60, 30, '#ffcf2e'); D.text(`🍎 ${this.caught}`, 1040, 51, 32, '#121736');
      if (this.state === 'play' && this.t < 6) D.label('DRA MED FINGEREN!', 600, 780, 24);
    }
  };
})();
