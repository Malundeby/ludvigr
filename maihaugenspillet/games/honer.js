// Øygarden: fang hønene og få dem inn i hønsehuset. Så teller du eggene og selger dem.
(() => {
  const HOUSE = { x: 1040, y: 330 };

  MG.games.honer = {
    title: 'Fang hønene',
    init(api) {
      this.t = 0; this.state = 'intro'; this.misses = 0; this.correct = 0; this.caught = 0; this.flash = null; this.feathers = [];
      const lvl = api.math(); this.n = lvl <= 1 ? 5 : lvl <= 3 ? 6 : 8;
      this.hens = Array.from({ length: this.n }, () => this.newHen());
      this.hens[0].rooster = true; this.roosterT = 0;
      api.dialog(`<div class="row2 sayrow"><h3>FANG HØNENE 🐔</h3></div><p>${this.n} HØNER HAR LØPT UT AV HØNSEHUSET!<br>TRYKK PÅ HØNENE FOR Å FANGE DEM.<br>HANEN ER RASKEST, MEN GIR 3 KR EKSTRA 🐓</p>`,
        [['START', 1]], { sayText: `Fang hønene. ${this.n} høner har løpt ut av hønsehuset! Trykk på hønene for å fange dem. Hanen er raskest, men gir tre kroner ekstra.` })
        .then(() => { this.state = 'play'; });
    },
    newHen() { return { x: MG.rnd(120, 820), y: MG.rnd(300, 720), vx: 0, vy: 0, turn: 0, ph: MG.rnd(0, 6), fly: null, white: Math.random() < 0.5 }; },
    down(x, y) {
      if (this.state !== 'play') return;
      let best = null, bd = 70;
      for (const h of this.hens) if (!h.fly && !h.home) { const d = Math.hypot(x - h.x, y - h.y); if (d < bd) { bd = d; best = h; } }
      if (best) {
        best.fly = { t: 0, x0: best.x, y0: best.y }; this.api.sfx('good'); this.caught++;
        for (let i = 0; i < 6; i++) this.feathers.push({ x: best.x, y: best.y, vx: MG.rnd(-150, 150), vy: MG.rnd(-200, -50), t: 0 });
        if (best.rooster) { this.flash = { txt: 'DU FANGET HANEN! +3 KR 🐓', t: 1.6, good: true }; this.api.sfx('coin'); this.api.say('Kykeliky! Du fanget hanen!'); }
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
      const left = this.hens.filter(h => !h.home && !h.fly).length, sp0 = 70 + (this.n - left) * 18;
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
        const sp = h.rooster ? sp0 * 1.5 : sp0; if (h.crow > 0) h.crow -= dt;
        if (h.turn <= 0) { const a = MG.rnd(0, 6.28), s = Math.random() < 0.3 ? 0 : sp; h.vx = Math.cos(a) * s; h.vy = Math.sin(a) * s; h.turn = MG.rnd(0.6, 1.8); }
        h.x += h.vx * dt; h.y += h.vy * dt;
        if (h.x < 70 || h.x > 880) { h.vx *= -1; h.x = Math.max(70, Math.min(880, h.x)); }
        if (h.y < 270 || h.y > 740) { h.vy *= -1; h.y = Math.max(270, Math.min(740, h.y)); }
      }
      if (this.state === 'play' && this.hens.every(h => h.home)) { this.state = 'busy'; setTimeout(() => { if (!this.dead) this.eggs(); }, 600); }
    },
    async eggs() {
      const a = this.api, lvl = a.math();
      await a.dialog('<div class="row2 sayrow"><h3>ALLE HØNENE ER INNE! 🎉</h3></div><p>NÅ SKAL VI TELLE EGGENE I REDENE.</p>', [['VIDERE', 1]], { sayText: 'Alle hønene er inne! Nå skal vi telle eggene i redene.' });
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
      const coins = this.n + sold + this.correct * 2 + 3;
      a.finish({ stars: MG.starsFor(this.misses), coins, text: `DU FANGET ${this.n} HØNER OG SOLGTE EGG.<br>DU TJENTE ${coins} KR.` });
    },
    hen(g, h) {
      const D = this.api.D, x = h.x, y = h.y - Math.abs(Math.sin(h.ph)) * (h.vx || h.vy || h.fly ? 6 : 1), dir = h.vx < 0 ? -1 : 1;
      g.save(); g.translate(x, y); g.scale(dir, 1);
      g.fillStyle = 'rgba(0,0,0,.15)'; g.beginPath(); g.ellipse(0, 34, 34, 9, 0, 0, 7); g.fill();
      if (h.rooster) { for (const [c, a] of [['#2b9aa0', -0.5], ['#3e9a41', -0.9], ['#e0453a', -0.2]]) { g.save(); g.translate(-28, -2); g.rotate(a); g.fillStyle = c; g.beginPath(); g.ellipse(-22, 0, 26, 9, 0, 0, 7); g.fill(); g.restore(); } }
      g.fillStyle = h.rooster ? '#c0453a' : h.white ? '#fff' : '#b5703a'; g.strokeStyle = '#121736'; g.lineWidth = 3;
      g.beginPath(); g.ellipse(0, 6, 34, 26, 0, 0, 7); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-30, -4); g.lineTo(-48, -22); g.lineTo(-40, 6); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); g.arc(26, -18, 16, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#e0453a'; g.beginPath(); g.arc(24, -36, 7, 0, 7); g.arc(32, -33, 6, 0, 7); g.fill();
      g.fillStyle = '#ffb03d'; g.beginPath(); g.moveTo(40, -20); g.lineTo(52, -15); g.lineTo(40, -11); g.closePath(); g.fill();
      D.circ(30, -21, 3, '#121736');
      g.strokeStyle = '#ffb03d'; g.lineWidth = 4; g.beginPath(); g.moveTo(-6, 30); g.lineTo(-8, 40); g.moveTo(8, 30); g.lineTo(10, 40); g.stroke();
      g.restore();
      if (h.crow > 0) D.label('KYKELIKY!', x, y - 70, 20, '#e0453a');
    },
    draw(g) {
      const D = this.api.D;
      g.fillStyle = '#a8dcff'; g.fillRect(0, 0, 1200, 220);
      g.fillStyle = '#c9b27a'; g.fillRect(0, 220, 1200, 580);
      for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(90,60,20,.15)'; g.beginPath(); g.arc((i * 211) % 1200, 260 + (i * 97) % 520, 8, 0, 7); g.fill(); }
      // gjerde
      g.fillStyle = '#7a5a34'; for (let x = 10; x < 1200; x += 60) g.fillRect(x, 160, 14, 90); g.fillRect(0, 180, 1200, 10); g.fillRect(0, 220, 1200, 10);
      // hønsehus
      const H = HOUSE;
      D.rr(H.x - 120, H.y - 60, 240, 200, 6, '#b5523b', '#6b2f22', 4);
      g.fillStyle = '#6d5136'; g.beginPath(); g.moveTo(H.x - 145, H.y - 55); g.lineTo(H.x, H.y - 150); g.lineTo(H.x + 145, H.y - 55); g.closePath(); g.fill();
      D.rr(H.x - 40, H.y + 40, 80, 100, 6, '#3e2c1c'); g.fillStyle = '#e0bd84'; g.fillRect(H.x - 30, H.y + 140, 60, 80);
      for (let i = 0; i < 4; i++) { g.fillStyle = '#6b2f22'; g.fillRect(H.x - 30, H.y + 150 + i * 18, 60, 4); }
      const home = this.hens.filter(h => h.home).length;
      D.rr(H.x - 70, H.y - 40, 140, 44, 20, '#fff', '#121736', 3); D.text(`🐔 ${home} / ${this.n}`, H.x, H.y - 17, 26, '#121736');
      for (const h of this.hens) if (!h.home) this.hen(g, h);
      for (const f of this.feathers) { g.fillStyle = `rgba(255,255,255,${1 - f.t})`; g.beginPath(); g.ellipse(f.x, f.y, 8, 4, f.t * 5, 0, 7); g.fill(); }
      if (this.flash) D.label(this.flash.txt, 520, 100, 34, this.flash.good ? '#3e9a41' : '#e0457b');
      else if (this.state === 'play') D.label('TRYKK PÅ HØNENE FOR Å FANGE DEM!', 520, 100, 26);
    }
  };
})();
