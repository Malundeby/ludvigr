// Øygarden: fang så mange høner du rekker på 40 sekunder og få dem inn i hønsehuset. Nye høner løper hele tida ut. Så teller du eggene og selger dem.
(() => {
  const HOUSE = { x: 1040, y: 330 }, TIME = 40;

  MG.games.honer = {
    title: 'Fang hønene',
    init(api) {
      this.t = 0; this.state = 'intro'; this.misses = 0; this.correct = 0; this.caught = 0; this.flash = null; this.left = TIME; this.bonus = 0; this.feathers = [];
      const lvl = api.math(); this.n = lvl <= 1 ? 5 : lvl <= 3 ? 6 : 8;
      this.hens = Array.from({ length: this.n }, () => this.newHen());
      this.hens[0].rooster = true; this.hens[0].gold = false; this.roosterT = 0; this.spawnT = 0;
      api.dialog(`<div class="row2 sayrow"><h3>FANG HØNENE 🐔</h3></div><p>HØNENE HAR LØPT UT AV HØNSEHUSET!<br>TRYKK PÅ HØNENE FOR Å FANGE DEM.<br>⏱ DU HAR ${TIME} SEKUNDER. FANG SÅ MANGE DU RAKKER!<br>HANEN ER RASKEST, MEN GIR 3 KR EKSTRA 🐓</p>`,
        [['START', 1]], { sayText: `Fang hønene. Hønene har løpt ut av hønsehuset! Trykk på hønene for å fange dem. Du har ${TIME} sekunder, så fang så mange du rekker. Hanen er raskest, men gir tre kroner ekstra.` })
        .then(() => { this.state = 'play'; });
    },
    newHen(door) { if (door) {
        // nye høner kommer fra et tilfeldig sted: døra, gjerdet, venstre kant, nederst eller midt i gården
        const w = Math.random() < 0.5, spot = MG.ri(0, 4), q = { turn: 0.8, ph: MG.rnd(0, 6), fly: null, white: w, gold: Math.random() < 0.08, pop: 0.4 };
        if (spot === 0) return Object.assign(q, { x: 860, y: MG.rnd(500, 560), vx: -220, vy: MG.rnd(-60, 120) });
        if (spot === 1) return Object.assign(q, { x: MG.rnd(120, 820), y: 275, vx: MG.rnd(-80, 80), vy: 220 });
        if (spot === 2) return Object.assign(q, { x: 75, y: MG.rnd(320, 720), vx: 220, vy: MG.rnd(-80, 80) });
        if (spot === 3) return Object.assign(q, { x: MG.rnd(120, 820), y: 735, vx: MG.rnd(-80, 80), vy: -220 });
        const a = MG.rnd(0, 6.28); return Object.assign(q, { x: MG.rnd(200, 760), y: MG.rnd(340, 680), vx: Math.cos(a) * 200, vy: Math.sin(a) * 200 });
      } return { x: MG.rnd(120, 820), y: MG.rnd(300, 720), vx: 0, vy: 0, turn: 0, ph: MG.rnd(0, 6), fly: null, white: Math.random() < 0.5, gold: Math.random() < 0.12 }; },
    down(x, y) {
      if (this.state !== 'play') return;
      let best = null, bd = 70;
      for (const h of this.hens) if (!h.fly && !h.home) { const d = Math.hypot(x - h.x, y - h.y); if (d < bd) { bd = d; best = h; } }
      if (best) {
        best.fly = { t: 0, x0: best.x, y0: best.y }; this.api.sfx('good'); this.caught++;
        for (let i = 0; i < 6; i++) this.feathers.push({ x: best.x, y: best.y, vx: MG.rnd(-150, 150), vy: MG.rnd(-200, -50), t: 0 });
        if (best.rooster) { this.bonus += 3; this.flash = { txt: 'DU FANGET HANEN! +3 KR 🐓', t: 1.6, good: true }; this.api.sfx('coin'); this.api.say('Kykeliky! Du fanget hanen!'); }
        else if (best.gold) { this.bonus = (this.bonus || 0) + 5; this.flash = { txt: 'GULLHØNA! +5 KR ✨', t: 1.6, good: true }; this.api.sfx('coin'); this.api.say('Wow! Du fanget gullhøna!'); this.api.fx.burst(best.x, best.y, { kind: 'star', n: 14, speed: 260, colors: ['#ffcf2e', '#fff'] }); }
        else this.api.say(MG.pick(['Tok den!', 'Fanget!', 'Inn i hønsehuset!']));
        return;
      }
      // hønene i nærheten blir skremt og løper vekk
      for (const h of this.hens) if (!h.fly && !h.home) { const dx = h.x - x, dy = h.y - y, d = Math.hypot(dx, dy); if (d < 200) { h.vx = dx / d * 320; h.vy = dy / d * 320; h.turn = 0.6; } }
      this.api.sfx('tick');
    },
    update(dt) {
      this.t += dt;
      if (this.flash) { this.flash.t -= dt; if (this.flash.t <= 0) this.flash = null; }
      this.feathers = this.feathers.filter(f => { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 300 * dt; return f.t < 1; });
      if (this.state !== 'play' && this.state !== 'intro') return;
      if (this.state === 'play') {
        const before = Math.ceil(this.left); this.left -= dt;
        if (Math.ceil(this.left) !== before && this.left <= 10 && this.left > 0) { this.api.sfx('tick'); if (Math.ceil(this.left) === 10) this.flash = { txt: 'TI SEKUNDER IGJEN! HØNENE BLIR RASKERE!', t: 1.6, good: false }; }
        if (this.left <= 0) { this.left = 0; this.state = 'busy'; this.api.sfx('win'); this.api.say('Tida er ute!'); setTimeout(() => { if (!this.dead) this.eggs(); }, 900); return; }
        // nye høner løper ut av døra så det alltid er noen å fange
        const out = this.hens.filter(h => !h.home && !h.fly).length;
        this.spawnT -= dt;
        if (out < this.n && this.spawnT <= 0) { this.hens.push(this.newHen(true)); this.spawnT = 0.9; }
      }
      const sp0 = 70 + Math.min(this.caught, 14) * 9;
      this.roosterT -= dt;
      const r = this.hens[0]; if (this.state === 'play' && !r.home && !r.fly && this.roosterT <= 0 && Math.random() < dt * 0.15) { this.roosterT = 6; this.api.say('Kykeliky!'); r.crow = 0.8; }
      for (const h of this.hens) {
        h.ph += dt * 10;
        if (h.home) continue;
        if (h.fly) {
          h.fly.t += dt / 0.7; h.x = h.fly.x0 + (HOUSE.x - h.fly.x0) * h.fly.t; h.y = h.fly.y0 + (HOUSE.y + 80 - h.fly.y0) * h.fly.t - Math.sin(h.fly.t * Math.PI) * 120;
          if (h.fly.t >= 1) { h.home = true; h.fly = null; }
          continue;
        }
        h.turn -= dt;
        if (h.pop > 0) h.pop -= dt;
        const sp = (h.rooster ? sp0 * 1.5 : h.gold ? sp0 * 1.35 : sp0) * (1 + 0.12 * this.api.level()) * (this.left != null && this.left <= 10 ? 1.35 : 1); if (h.crow > 0) h.crow -= dt;
        if (h.turn <= 0) { const a = MG.rnd(0, 6.28), s = Math.random() < 0.3 ? 0 : sp; h.vx = Math.cos(a) * s; h.vy = Math.sin(a) * s; h.turn = MG.rnd(0.6, 1.8); }
        h.x += h.vx * dt; h.y += h.vy * dt;
        if (h.x < 70 || h.x > 880) { h.vx *= -1; h.x = Math.max(70, Math.min(880, h.x)); }
        if (h.y < 270 || h.y > 740) { h.vy *= -1; h.y = Math.max(270, Math.min(740, h.y)); }
      }
    },
    async eggs() {
      const a = this.api, lvl = a.math();
      await a.dialog(`<div class="row2 sayrow"><h3>TIDA ER UTE! ⏱</h3></div><p>DU FANGET ${this.caught} HØNER 🐔<br>NÅ SKAL VI TELLE EGGENE I REDENE.</p>`, [['VIDERE', 1]], { sayText: `Tida er ute! Du fanget ${this.caught} høner. Nå skal vi telle eggene i redene.` });
      const max = Math.min(MG.MAX[lvl], 30), nests = lvl <= 1 ? 2 : 3;
      const e = []; let rest = max;
      for (let i = 0; i < nests; i++) { const v = MG.ri(1, Math.max(1, Math.floor(rest / (nests - i)))); e.push(v); rest -= v; }
      const sum = e.reduce((s, v) => s + v, 0);
      const vis = e.map(v => `<span>${v}</span>`).join('<span class="op">+</span>') + '<span class="op">=</span><span class="q">?</span>';
      const ok = await a.ask(`I REDENE LIGGER ${e.join(', ').replace(/, (\d+)$/, ' OG $1')} EGG.<br>HVOR MANGE EGG ER DET TIL SAMMEN?`, sum,
        `I redene ligger det ${e.join(', ').replace(/, (\d+)$/, ' og $1')} egg. Hvor mange egg er det til sammen?`, vis);
      a.mathResult(ok); if (!ok || !a.firstTry()) this.misses++; if (ok) this.correct++;
      const sold = sum;
      if (lvl >= 3 && sum > 2) {
        const k = MG.ri(1, sum - 1);
        const ok2 = await a.ask(`KUNDEN KJØPER ${k} AV DE ${sum} EGGENE.<br>HVOR MANGE EGG HAR DU IGJEN?`, sum - k,
          `Kunden kjøper ${k} av de ${sum} eggene. Hvor mange egg har du igjen?`, `<span>${sum}</span><span class="op">−</span><span>${k}</span><span class="op">=</span><span class="q">?</span>`);
        a.mathResult(ok2); if (!ok2 || !a.firstTry()) this.misses++; if (ok2) this.correct++;
      }
      const coins = this.caught + this.bonus + sold + this.correct * 2;
      a.finish({ stars: Math.min(MG.starsFor(this.misses), this.caught >= 15 ? 3 : this.caught >= 8 ? 2 : 1), coins, score: this.caught, text: `DU FANGET ${this.caught} HØNER OG SOLGTE EGG.<br>DU TJENTE ${coins} KR.` });
    },
    hen(g, h) {
      const D = this.api.D, moving = h.vx || h.vy || h.fly, x = h.x, y = h.y - Math.abs(Math.sin(h.ph)) * (moving ? 6 : 1), dir = h.vx < 0 ? -1 : 1;
      const base = h.rooster ? '#c0453a' : h.gold ? '#ffcf2e' : h.white ? '#ffffff' : '#b5703a', dark = h.rooster ? '#7a2a22' : h.gold ? '#c48a10' : h.white ? '#d9d4c8' : '#7d4a22';
      if (h.gold && !h.fly && Math.random() < .3) this.api.fx.burst(x + MG.rnd(-30, 30), y + MG.rnd(-40, 20), { kind: 'star', n: 1, speed: 20, colors: ['#fff6b0'], life: .5 });
      // støv når den løper
      if (moving && Math.random() < .25) this.api.fx.burst(x - dir * 20, h.y + 34, { kind: 'puff', n: 1, speed: 30, colors: ['#e3d2a4'], life: .5 });
      g.save(); g.translate(x, y); g.scale(dir, 1);
      g.fillStyle = 'rgba(60,40,10,.2)'; g.beginPath(); g.ellipse(0, 36 + (y - h.y) * -0.3, 34, 9, 0, 0, 7); g.fill();
      // bein med tær
      const step = moving ? Math.sin(h.ph * 2) * 5 : 0;
      g.strokeStyle = '#e8941e'; g.lineWidth = 4; g.lineCap = 'round';
      for (const [lx, st] of [[-6, step], [8, -step]]) { g.beginPath(); g.moveTo(lx, 26); g.lineTo(lx + st, 40); g.lineTo(lx + st + 7, 42); g.moveTo(lx + st, 40); g.lineTo(lx + st - 4, 43); g.stroke(); }
      if (h.rooster) { for (const [c, a] of [['#1f6e73', -0.5], ['#2e7d32', -0.9], ['#123a5a', -0.2], ['#2b9aa0', -1.2]]) { g.save(); g.translate(-28, -2); g.rotate(a + Math.sin(this.t * 3) * .05); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-30, -18, -48, 4); g.quadraticCurveTo(-26, 2, 0, 8); g.fill(); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-2, 3); g.quadraticCurveTo(-26, -8, -44, 3); g.stroke(); g.restore(); } }
      g.strokeStyle = '#121736'; g.lineWidth = 3;
      // hale
      g.fillStyle = dark; g.beginPath(); g.moveTo(-28, -2); g.quadraticCurveTo(-46, -30, -52, -18); g.quadraticCurveTo(-48, -2, -38, 10); g.closePath(); g.fill(); g.stroke();
      // kropp
      const bg = g.createRadialGradient(-6, -8, 4, 0, 6, 40); bg.addColorStop(0, D.shadeCol(base, 0.35)); bg.addColorStop(.6, base); bg.addColorStop(1, dark);
      g.fillStyle = bg; g.beginPath(); g.ellipse(0, 6, 34, 26, 0, 0, 7); g.fill(); g.stroke();
      // fjærmønster og vinge
      g.strokeStyle = 'rgba(0,0,0,.18)'; g.lineWidth = 1.5; for (let k = 0; k < 9; k++) { const fx = -20 + (k % 3) * 12, fy = 2 + Math.floor(k / 3) * 9; g.beginPath(); g.arc(fx, fy, 5, 0.2, Math.PI - .2); g.stroke(); }
      const flap = moving ? Math.sin(h.ph * 3) * .25 : 0;
      g.save(); g.translate(-4, 2); g.rotate(-flap); g.fillStyle = dark; g.beginPath(); g.moveTo(-16, -4); g.quadraticCurveTo(6, -12, 18, 4); g.quadraticCurveTo(0, 20, -18, 10); g.closePath(); g.fill(); g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 1.5; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(-12 + k * 8, 12 - k * 2); g.lineTo(-6 + k * 9, 2); g.stroke(); } g.restore();
      // hode
      g.strokeStyle = '#121736'; g.lineWidth = 3;
      const hg = g.createRadialGradient(22, -24, 2, 26, -18, 18); hg.addColorStop(0, D.shadeCol(base, 0.3)); hg.addColorStop(1, base);
      g.fillStyle = hg; g.beginPath(); g.arc(26, -18, 16, 0, 7); g.fill(); g.stroke();
      // kam og haklapp
      g.fillStyle = '#e0453a'; g.strokeStyle = '#8a1f18'; g.lineWidth = 2;
      g.beginPath(); g.arc(18, -34, 6, 0, 7); g.arc(25, -38, 7, 0, 7); g.arc(32, -34, 6, 0, 7); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(40, -6, 4, 7, 0, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#ffb03d'; g.strokeStyle = '#a0600e'; g.beginPath(); g.moveTo(40, -21); g.quadraticCurveTo(50, -18, 53, -14); g.lineTo(40, -11); g.closePath(); g.fill(); g.stroke();
      D.circ(31, -21, 4.5, '#fff'); D.circ(32, -21, 2.8, '#121736'); D.circ(33, -22, 1, '#fff');
      g.restore();
      if (h.crow > 0) D.label('KYKELIKY!', x, y - 70, 20, '#e0453a');
    },
    draw(g) {
      const D = this.api.D, t = this.t;
      D.sky(0, 0, 1200, 230, { n: 3 });
      D.mountains(80, 150, ['#a9c0d8', '#7aa76f'], 3);
      D.dirt(0, 220, 1200, 580, '#c9b27a');
      // gresstuster langs gjerdet
      for (let i = 0; i < 30; i++) { const gx = (i * 41) % 1200, gy = 236 + (i % 4) * 6; g.strokeStyle = '#6a9a3a'; g.lineWidth = 3; g.lineCap = 'round'; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(gx, gy); g.lineTo(gx + k * 4 + Math.sin(t * 2 + i) * 2, gy - 14 + Math.abs(k) * 3); g.stroke(); } }
      // korn på bakken
      for (let i = 0; i < 50; i++) { g.fillStyle = '#e8c86a'; g.beginPath(); g.ellipse((i * 233) % 1200, 300 + (i * 151) % 480, 3, 2, i, 0, 7); g.fill(); }
      // stakittgjerde med skygge
      g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(0, 248, 1200, 8);
      for (let x = 10; x < 1200; x += 60) {
        const fg = g.createLinearGradient(x, 0, x + 14, 0); fg.addColorStop(0, '#9a7448'); fg.addColorStop(1, '#6b4a2a');
        g.fillStyle = fg; g.beginPath(); g.moveTo(x, 250); g.lineTo(x, 166); g.lineTo(x + 7, 156); g.lineTo(x + 14, 166); g.lineTo(x + 14, 250); g.fill();
        g.strokeStyle = '#4d3420'; g.lineWidth = 2; g.stroke();
      }
      D.wood(0, 178, 1200, 12, '#8a6038', 'h', 12); D.wood(0, 218, 1200, 12, '#8a6038', 'h', 12);
      // hønsehus med planker, takstein og vindu
      const H = HOUSE;
      g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.roundRect(H.x - 110, H.y - 50, 240, 200, 6); g.fill();
      D.wood(H.x - 120, H.y - 60, 240, 200, '#b5523b', 'v', 30);
      g.strokeStyle = '#6b2f22'; g.lineWidth = 4; g.strokeRect(H.x - 120, H.y - 60, 240, 200);
      g.fillStyle = '#4a3624'; g.beginPath(); g.moveTo(H.x - 150, H.y - 52); g.lineTo(H.x, H.y - 155); g.lineTo(H.x + 150, H.y - 52); g.closePath(); g.fill();
      g.save(); g.clip(); g.fillStyle = '#6d5136'; for (let r = 0; r < 7; r++) for (let c = -10; c < 10; c++) { g.beginPath(); g.arc(H.x + c * 24 + (r % 2) * 12, H.y - 145 + r * 15, 12, 0, Math.PI); g.fill(); } g.restore();
      g.strokeStyle = '#2e2116'; g.lineWidth = 4; g.beginPath(); g.moveTo(H.x - 150, H.y - 52); g.lineTo(H.x, H.y - 155); g.lineTo(H.x + 150, H.y - 52); g.stroke();
      D.rr(H.x + 54, H.y + 20, 44, 40, 4, '#bfe3f5', '#4d2d18', 4); g.strokeStyle = '#4d2d18'; g.lineWidth = 3; g.beginPath(); g.moveTo(H.x + 76, H.y + 20); g.lineTo(H.x + 76, H.y + 60); g.moveTo(H.x + 54, H.y + 40); g.lineTo(H.x + 98, H.y + 40); g.stroke();
      D.rr(H.x - 40, H.y + 40, 80, 100, 6, '#2a1d12'); g.fillStyle = 'rgba(255,220,140,.25)'; g.beginPath(); g.ellipse(H.x, H.y + 120, 26, 10, 0, 0, 7); g.fill();
      // halm i døra
      g.strokeStyle = '#e8c86a'; g.lineWidth = 2; for (let i = 0; i < 12; i++) { g.beginPath(); g.moveTo(H.x - 34 + i * 6, H.y + 140); g.lineTo(H.x - 30 + i * 6, H.y + 128); g.stroke(); }
      // rampe
      D.wood(H.x - 30, H.y + 140, 60, 80, '#e0bd84', 'h', 18);
      for (let i = 0; i < 4; i++) { g.fillStyle = '#6b2f22'; g.fillRect(H.x - 30, H.y + 150 + i * 18, 60, 4); }
      const home = this.hens.filter(h => h.home).length;
      D.rr(H.x - 70, H.y - 40, 140, 44, 20, '#fff', '#121736', 3); D.text(`🐔 ${this.caught}`, H.x, H.y - 17, 26, '#121736');
      D.rr(20, 20, 170, 50, 25, this.left <= 10 && this.state === 'play' ? '#e0457b' : 'rgba(18,23,54,.85)'); D.text(`⏱ ${Math.ceil(this.left)}`, 105, 46, 28, '#fff'); if (this.state === 'play') this.api.bestBadge(370, 46, this.caught);
      // de som er hjemme titter ut av vinduet
      for (let i = 0; i < Math.min(home, 2); i++) { const hx = H.x + 66 + i * 20; g.fillStyle = '#fff'; g.beginPath(); g.arc(hx, H.y + 50, 9, Math.PI, 0); g.fill(); D.circ(hx + 2, H.y + 46, 1.6, '#121736'); g.fillStyle = '#e0453a'; g.beginPath(); g.arc(hx, H.y + 40, 4, 0, 7); g.fill(); }
      const order = this.hens.filter(h => !h.home).sort((p, q) => p.y - q.y);
      for (const h of order) { if (h.pop > 0) { g.fillStyle = `rgba(255,250,230,${h.pop * 1.6})`; for (let i = 0; i < 6; i++) { const a = i * 1.05 + h.ph; g.beginPath(); g.arc(h.x + Math.cos(a) * (50 - h.pop * 60), h.y + 20 + Math.sin(a) * (24 - h.pop * 30), 14 * h.pop / 0.4 + 4, 0, 7); g.fill(); } } this.hen(g, h); }
      for (const f of this.feathers) { g.save(); g.translate(f.x, f.y); g.rotate(f.t * 5); g.fillStyle = `rgba(255,255,255,${1 - f.t})`; g.beginPath(); g.ellipse(0, 0, 10, 4, 0, 0, 7); g.fill(); g.strokeStyle = `rgba(150,140,120,${1 - f.t})`; g.lineWidth = 1; g.beginPath(); g.moveTo(-10, 0); g.lineTo(10, 0); g.stroke(); g.restore(); }
      if (this.flash) D.label(this.flash.txt, 520, 100, 34, this.flash.good ? '#3e9a41' : '#e0457b');
      else if (this.state === 'play') D.label('TRYKK PÅ HØNENE FOR Å FANGE DEM!', 520, 100, 26);
      D.vignette(.22);
    }
  };
})();
