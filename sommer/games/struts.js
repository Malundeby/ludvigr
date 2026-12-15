// Strutsegården på Setrene: mat strutsene (samme spill som i julespillet, i sommerdrakt). Gutten holder en matbit. Trykk på strutsen som ønsker seg den, før den dukker ned igjen.
(() => {
  const K = '#1b1b2f', TIME = 60, FOOD = ['🍎', '🥕', '🍞', '🥬', '🌽'];
  const HOLE = [[190, 500], [430, 470], [670, 490], [910, 465], [310, 660], [560, 672], [800, 655], [1030, 640]];
  MG.games.struts = {
    title: 'Mat strutsene', noAutoFx: true,
    init(api) {
      this.t = 0; this.left = TIME; this.state = 'intro'; this.n = 0; this.pts = 0; this.streak = 0; this.birds = []; this.food = FOOD[0]; this.sp = .3; this.fly = []; this.hop = 0; this.miss = 0;
      api.dialog('<div class="row2 sayrow"><h3>MAT STRUTSENE 🥕</h3></div><p>GUTTEN HOLDER MAT I HÅNDA.<br>TRYKK PÅ STRUTSEN SOM ØNSKER SEG DEN MATEN!<br>GULLSTRUTSEN SPISER ALT OG GIR 3 POENG!</p>', [['START', 1]], { sayText: 'Mat strutsene! Gutten holder mat i hånda. Trykk på strutsen som ønsker seg den maten, før den dukker ned. Gullstrutsen spiser alt og gir tre poeng.' }).then(() => { this.state = 'spill'; });
    },
    kinds() { return Math.min(FOOD.length, 2 + Math.floor(this.n / 5)); },
    spawn(want) {
      const free = HOLE.map((_, i) => i).filter(i => !this.birds.some(b => b.i === i)); if (!free.length) return;
      const gold = !want && Math.random() < .12 && !this.birds.some(b => b.gold); this.birds.push({ i: MG.pick(free), want: want || FOOD[MG.ri(0, this.kinds() - 1)], gold, t: 0, life: Math.max(2.1, 4.4 - this.n * .05), up: 0, s: 0, col: MG.pick(['#4a4452', '#5d4a3e', '#3f4a5c']) });
    },
    nextFood() { const up = this.birds.filter(b => !b.s && !b.gold && b.life - b.t > 1.2); this.food = up.length && Math.random() < .75 ? MG.pick(up).want : FOOD[MG.ri(0, this.kinds() - 1)]; if (!up.some(b => b.want === this.food)) this.need = .25; },
    down(x, y) {
      if (this.state !== 'spill') return; const a = this.api; let best = null, bd = 120;
      for (const b of this.birds) { if (b.s || b.up < .35) continue; const [hx, hy] = HOLE[b.i]; const d = Math.min(Math.hypot(x - hx, y - (hy - 170)), Math.hypot(x - hx, y - (hy - 80)), Math.hypot(x - hx - 70, y - hy + 240)); if (d < bd) { bd = d; best = b; } }
      if (!best) { this.hop = .5; return; }
      const ok = best.gold || best.want === this.food, [hx, hy] = HOLE[best.i]; this.fly.push({ em: this.food, x: 600, y: 770, tx: hx, ty: hy - 165, t: 0, b: best, ok }); best.s = 1; best.st = 0; this.hop = 1; a.sfx('whoosh');
    },
    update(dt) {
      this.t += dt; const a = this.api; if (this.state !== 'spill') return; this.hop = Math.max(0, this.hop - dt * 2);
      for (const q of this.fly) { q.t += dt * 4; if (q.t >= 1 && !q.d) { q.d = 1; const b = q.b; if (q.ok) { b.s = 2; b.st = 0; const p = b.gold ? 3 : 1; this.n++; this.pts += p; this.streak++; a.sfx(b.gold ? 'fanfare' : 'good'); a.fx.burst(q.tx, q.ty, { kind: b.gold ? 'star' : 'crumb', n: b.gold ? 22 : 10, speed: 260 }); a.fx.float(q.tx, q.ty - 70, b.gold ? '+3' : MG.pick(['NAM!', 'MMM!', 'GLUP!', 'NAM NAM!']), '#7ee081'); if (this.streak % 5 === 0) { if ((this.ex = (this.ex || 0) + 1) < 6) { this.left += 3; a.fx.float(1050, 110, '+3 SEK', '#8fd3ff'); } } this.nextFood(); } else { b.s = 3; b.st = 0; this.streak = 0; a.sfx('bad'); a.fx.burst(q.tx + 30, q.ty, { kind: 'splash', n: 10, speed: 240 }); a.fx.float(q.tx, q.ty - 70, MG.pick(['ÆSJ!', 'PFFT!', 'NEI TAKK!']), '#ff9a8a'); } } }
      this.fly = this.fly.filter(q => q.t < 1);
      for (const b of this.birds) { b.t += dt; if (b.s >= 2) b.st += dt; const down = (b.s === 2 && b.st > .9) || (b.s === 3 && b.st > .8) || (!b.s && b.t > b.life); b.up += ((down ? 0 : 1) - b.up) * Math.min(1, dt * 9); if (down && b.up < .06) b.dead = 1; }
      this.birds = this.birds.filter(b => !b.dead);
      this.sp -= dt; const max = Math.min(6, 3 + Math.floor(this.n / 7)); if (this.sp <= 0 && this.birds.length < max) { this.sp = Math.max(.35, .9 - this.n * .015); this.spawn(); a.sfx('pop'); }
      if (!this.birds.some(b => !b.s && (b.gold || b.want === this.food))) { this.need = (this.need || .3) - dt; if (this.need <= 0) { this.need = .6; this.spawn(this.food); } }
      const was = this.left; this.left -= dt; if (this.left < 10 && Math.ceil(was) !== Math.ceil(this.left)) a.sfx('tick');
      if (this.left <= 0) { this.state = 'ferdig'; const n = this.pts, coins = Math.round(n * .5); a.finish({ stars: n >= 22 ? 3 : n >= 11 ? 2 : 1, coins, score: n, text: `STRUTSENE FIKK ${this.n} MATBITER!<br>DU FIKK ${n} POENG OG TJENTE ${coins} KR.`, sayText: `Du fikk ${n} poeng!` }); }
    },
    bird(g, b) {
      const D = this.api.D, t = this.t, [hx, hy] = HOLE[b.i], s = hy > 560 ? 1.08 : .92, H = 190 * b.up, sw = b.s === 3 ? Math.sin(b.st * 40) * 14 : Math.sin(t * 3 + b.i) * 7;
      g.save(); g.beginPath(); g.rect(hx - 170, 0, 340, hy + 6); g.clip(); g.translate(hx, hy); g.scale(s, s); g.lineCap = g.lineJoin = 'round';
      const hY = 30 - H, nk = b.gold ? '#f2c230' : '#f0b7a0', bd = b.gold ? '#d69a1e' : b.col;
      g.fillStyle = bd; g.strokeStyle = K; g.lineWidth = 5; g.beginPath(); g.ellipse(0, 46 - H * .2, 70, 50, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#fff'; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(d * 58, 30 - H * .2, 20, 13, d * .5, 0, 7); g.fill(); g.stroke(); }
      g.strokeStyle = K; g.lineWidth = 34; g.beginPath(); g.moveTo(0, 40); g.quadraticCurveTo(-sw * 2, hY + 90, sw, hY + 10); g.stroke(); g.strokeStyle = nk; g.lineWidth = 25; g.stroke();
      if (b.s === 2) { const k = Math.min(1, b.st * 1.5); D.circ(sw * (1 - k), hY + 34 + (H - 40) * k, 19, nk, K, 4); }
      g.translate(sw, hY); if (b.s === 3) g.rotate(Math.sin(b.st * 40) * .12);
      g.strokeStyle = K; g.lineWidth = 4; for (const d of [-.5, 0, .5]) { g.beginPath(); g.moveTo(0, -30); g.quadraticCurveTo(d * 16, -50, d * 40, -58 + Math.sin(t * 6 + d * 4) * 3); g.stroke(); }
      D.circ(0, 0, 34, nk, K, 5); const open = !b.s ? .25 + .25 * Math.abs(Math.sin(t * 5 + b.i)) : b.s === 2 ? Math.abs(Math.sin(b.st * 20)) * .4 : b.s === 1 ? .6 : .1;
      g.fillStyle = '#ff9a3a'; g.beginPath(); g.moveTo(-26, 8); g.quadraticCurveTo(0, -4, 26, 8); g.quadraticCurveTo(0, 24, -26, 8); g.fill(); g.stroke(); g.fillStyle = '#e07a1e'; g.beginPath(); g.moveTo(-22, 14 + open * 16); g.quadraticCurveTo(0, 40 + open * 20, 22, 14 + open * 16); g.quadraticCurveTo(0, 20 + open * 14, -22, 14 + open * 16); g.fill(); g.stroke();
      for (const d of [-1, 1]) { D.circ(d * 20, -20, 17, '#fff', K, 4); if (b.s === 2) { g.lineWidth = 4; g.beginPath(); g.arc(d * 20, -16, 8, Math.PI, 0); g.stroke(); } else { D.circ(d * 20 + 2, -18, 7, K); D.circ(d * 20 + 4, -21, 2.5, '#fff'); } g.lineWidth = 3; for (const l of [-.6, 0, .6]) { g.beginPath(); g.moveTo(d * 20 + l * 14, -36); g.lineTo(d * 20 + l * 22, -44); g.stroke(); } }
      g.restore();
      if (!b.s && b.up > .7) { const bx = hx + 76, by = hy - 226 * s + Math.sin(t * 4 + b.i) * 4; D.circ(bx - 34, by + 46, 8, '#fff', K, 3); D.rr(bx - 46, by - 46, 92, 92, 34, b.gold ? '#fff1a8' : '#fff', K, 5); MG.emo(g, b.gold ? '⭐' : b.want, bx, by, 64); const k = 1 - b.t / b.life; g.strokeStyle = k < .3 ? '#e0453a' : '#7ee081'; g.lineWidth = 7; g.beginPath(); g.arc(bx, by, 54, -1.57, -1.57 + 6.283 * Math.max(0, k)); g.stroke(); }
    },
    draw(g) {
      const D = this.api.D, t = this.t; D.sky(0, 0, 1200, 340, { top: '#6fa8e6', bottom: '#e9f3ff' }); D.mountains(120, 230, null, 4); D.grass(0, 320, 1200, 480);
      // låven og gjerdet
      D.img(D.tex('laave', 300, 230, (c, W, H) => { c.lineJoin = 'round'; c.fillStyle = '#a8322a'; c.strokeStyle = K; c.lineWidth = 5; c.fillRect(30, 100, 240, 126); c.strokeRect(30, 100, 240, 126); c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 2; for (let x = 44; x < 270; x += 14) { c.beginPath(); c.moveTo(x, 102); c.lineTo(x, 224); c.stroke(); } c.strokeStyle = K; c.lineWidth = 5; c.fillStyle = '#fff'; c.fillStyle = '#4b5361'; c.beginPath(); c.moveTo(10, 108); c.lineTo(70, 40); c.lineTo(230, 40); c.lineTo(290, 108); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#7a241c'; c.fillRect(110, 140, 80, 86); c.strokeStyle = '#fff'; c.lineWidth = 6; c.strokeRect(110, 140, 80, 86); c.beginPath(); c.moveTo(110, 140); c.lineTo(190, 226); c.moveTo(190, 140); c.lineTo(110, 226); c.stroke(); }), 60, 130, 300, 230);
      D.img(D.tex('gjerde', 1200, 100, (c, W) => { c.strokeStyle = K; c.lineWidth = 3; for (const y of [30, 60]) { c.fillStyle = '#a77a4a'; c.fillRect(0, y, W, 14); c.strokeRect(-4, y, W + 8, 14);  } for (let x = 30; x < W; x += 110) { c.fillStyle = '#8a5a2a'; c.fillRect(x, 8, 18, 86); c.strokeRect(x, 8, 18, 86);  } }), 0, 280, 1200, 100);
      for (const row of [0, 1]) HOLE.forEach(([x, y], i) => { if ((y > 560) !== !!row) return; const s = row ? 1.08 : .92; g.fillStyle = '#5f8f3e'; g.beginPath(); g.ellipse(x, y + 8, 112 * s, 34 * s, 0, 0, 7); g.fill(); g.fillStyle = '#4a3322'; g.beginPath(); g.ellipse(x, y, 92 * s, 24 * s, 0, 0, 7); g.fill(); const b = this.birds.find(q => q.i === i); if (b) this.bird(g, b); g.fillStyle = '#b98a56'; g.strokeStyle = '#6b4a2a'; g.lineWidth = 4; g.beginPath(); g.moveTo(x - 112 * s, y + 4); g.quadraticCurveTo(x - 60 * s, y + 30 * s, x, y + 22 * s); g.quadraticCurveTo(x + 60 * s, y + 30 * s, x + 112 * s, y + 4); g.quadraticCurveTo(x + 90 * s, y + 52 * s, x, y + 52 * s); g.quadraticCurveTo(x - 90 * s, y + 52 * s, x - 112 * s, y + 4); g.fill(); g.stroke(); });
      for (const q of this.fly) { const k = Math.min(1, q.t); g.save(); g.translate(q.x + (q.tx - q.x) * k, q.y + (q.ty - q.y) * k - Math.sin(k * 3.14) * 70); g.rotate(k * 8); MG.emo(g, q.em, 0, 0, 62); g.restore(); }
      const hy = 880 - Math.sin(this.hop * 3.14) * 24; D.rr(84, hy - 190, 132, 190, 46, this.api.shirt, K, 5); g.lineCap = 'round'; g.strokeStyle = K; g.lineWidth = 34; g.beginPath(); g.moveTo(190, hy - 150); g.lineTo(240, hy - 130); g.stroke(); g.strokeStyle = this.api.shirt; g.lineWidth = 25; g.stroke(); MG.emo(g, '👦', 150, hy - 236, 128); const p = 1 + Math.sin(t * 5) * .06; D.circ(262, hy - 168, 56 * p, '#fff6d6', '#ffcf2e', 7); MG.emo(g, this.food, 262, hy - 168, 80 * p);
      D.label(`${this.pts} POENG`, 130, 44, 34, '#121736', '#ffcf2e'); D.label(`⏰ ${Math.max(0, Math.ceil(this.left))}`, 1090, 44, 36, this.left < 10 ? '#e0453a' : '#121736', '#fff'); if (this.streak > 2) D.label(`🔥 ${this.streak} PÅ RAD`, 600, 100, 28, '#e0457b'); this.api.bestBadge(600, 44, this.pts); D.vignette(.18);
    }
  };
})();
