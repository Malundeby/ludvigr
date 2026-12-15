// Prøveturen og den store flyturen med julenissens slede, og diplomet.
// Styring: hold fingeren der sleden skal fly (opp og ned). Flyr man lavt over en pipe, faller en gave ned i den av seg selv.
// Jo flere deler som sitter på sleden, jo høyere kan den fly. Med alle 24 når man stjernene øverst.
// opts: { G, plass: [id], finale: true/false, p: bokstaven til spilleren }
(() => {
  const K = '#1b1b2f', GY = 690, SX = 330, TOP = 110;
  const { sled, julenisse, reindeer, star } = JUL.draw, U = JUL.ui;
  const LETT = () => U.LETT();
  const HUS = [['#a8322a', 150, 112], ['#c98a3a', 180, 96], ['#4f7a5a', 140, 128], ['#5b7fb0', 170, 104], ['#8a5a3a', 200, 118]];
  // et snødekt hus sett fra siden, med pipe
  function hus(D, i) {
    const [col, w, h] = HUS[i % HUS.length];
    return { w, h, px: w * .72, img: D.tex('fhus' + i % HUS.length, w + 60, h + 130, (c, W, H) => {
      c.translate(30, 0); const y0 = H - h;
      c.fillStyle = '#8f8a86'; c.strokeStyle = K; c.lineWidth = 4; c.fillRect(w * .72 - 16, y0 - 74, 32, 60); c.strokeRect(w * .72 - 16, y0 - 74, 32, 60); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(w * .72 - 21, y0 - 84, 42, 15, 7); c.fill(); c.stroke();
      const gr = c.createLinearGradient(0, y0, 0, H); gr.addColorStop(0, D.shadeCol(col, .12)); gr.addColorStop(1, D.shadeCol(col, -.3)); c.fillStyle = gr; c.fillRect(0, y0, w, h); c.strokeRect(0, y0, w, h + 6);
      c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 2; for (let y = y0 + 14; y < H; y += 14) { c.beginPath(); c.moveTo(2, y); c.lineTo(w - 2, y); c.stroke(); }
      c.strokeStyle = K; c.lineWidth = 4; c.fillStyle = '#e9effb'; c.beginPath(); c.moveTo(-22, y0 + 10); c.quadraticCurveTo(w * .25, y0 - 20, w / 2, y0 - 56); c.quadraticCurveTo(w * .75, y0 - 20, w + 22, y0 + 10); c.quadraticCurveTo(w + 14, y0 + 22, w, y0 + 12); for (let k = 1; k <= 6; k++) c.quadraticCurveTo(w - (k - .5) * w / 6, y0 + (k % 2 ? 26 : 18), w - k * w / 6, y0 + 12); c.quadraticCurveTo(-14, y0 + 22, -22, y0 + 10); c.fill(); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.8)'; c.beginPath(); c.moveTo(0, y0 + 2); c.quadraticCurveTo(w * .3, y0 - 18, w / 2, y0 - 46); c.quadraticCurveTo(w * .4, y0 - 14, w * .3, y0 + 2); c.fill();
      c.fillStyle = '#4a2810'; c.fillRect(w / 2 - 14, H - 52, 28, 52); c.strokeRect(w / 2 - 14, H - 52, 28, 52); c.fillStyle = '#2e7d32'; c.beginPath(); c.arc(w / 2, H - 36, 8, 0, 7); c.fill(); c.fillStyle = '#e0453a'; c.beginPath(); c.arc(w / 2, H - 28, 3, 0, 7); c.fill();
    }), win: [[w * .2, h * .55], [w * .8, h * .55]] };
  }

  MG.games.flytur = {
    title: 'Prøvetur', snow: true, noAutoFx: true,
    init(api) {
      const o = this.o = api.opts; this.fin = !!o.finale; this.own = new Set(o.plass); this.n = this.own.size; this.full = this.n >= 24;
      this.t = 0; this.x = 0; this.y = GY - 34; this.vy = 0; this.ty = this.y; this.v = 0; this.held = false; this.stars = 0; this.gifts = 0; this.drops = []; this.hik = 4; this.bob = 0; this.ended = false; this.flash = null; this.trail = [];
      this.roof = GY - 130 - (GY - 130 - TOP) * Math.pow(this.n / 24, .85); // så høyt kan sleden fly
      this.len = this.fin ? 15500 : 10500; this.things = []; this.build();
      this.aur = 0; this.state = 'fly'; this.reins = this.own.has('tommer') || this.own.has('sele') || this.own.has('reinbjelle');
      api.sfx('bells');
      this.tip = this.fin ? 'JULENISSEN SKAL UT MED GAVENE! STYR MED FINGEREN!' : this.full ? 'HELE VEIEN OPP TIL STJERNENE!' : 'HOLD FINGEREN DER SLEDEN SKAL FLY!'; this.tipT = 5; api.say(this.tip);
    },
    build() {
      // hus og stjerner etter tur, så man må fly lavt og høyt
      let x = 900, i = 0;
      while (x < this.len - 900) {
        const h = i % HUS.length; this.things.push({ k: 'hus', x, h, done: false, lit: 0 });
        const hi = Math.min(GY - 190, this.roof + 10 + Math.random() * 120), pat = i % 3;
        for (let j = 0; j < 5; j++) this.things.push({ k: 'stj', x: x + 300 + j * 66, y: Math.max(TOP - 10, pat === 0 ? hi + Math.abs(j - 2) * 34 : pat === 1 ? hi + j * 20 : hi + Math.sin(j * 1.5) * 46), r: 20, i: j });
        // stjerner man først når når sleden har flere deler
        if (!this.full && i % 2) this.things.push({ k: 'stj', x: x + 430, y: Math.max(TOP - 20, this.roof - 100), r: 30, gull: 1, i: 0 });
        else if (this.full && i % 3 === 1) this.things.push({ k: 'stj', x: x + 430, y: TOP - 20, r: 32, gull: 1, i: 0 });
        if (i % 2 === 1) this.things.push({ k: 'sky', x: x + 640, y: Math.max(TOP + 40, this.roof + 80 + Math.random() * 90), hit: 0 });
        if (i % 4 === 2) this.things.push({ k: 'gjess', x: x + 900, y: Math.max(TOP + 60, this.roof + 70), hit: 0 });
        x += 820 + Math.random() * 120; i++;
      }
      this.houses = this.things.filter(q => q.k === 'hus').length;
    },
    down(x, y) { this.held = true; this.ty = y; if (this.state === 'slutt' && this.st > 2) this.next(); },
    move(x, y) { if (this.held) this.ty = y; },
    up() { this.held = false; },
    key(k, d) { const v = { ArrowUp: -1, ArrowDown: 1 }[k]; if (v) this.kv = d ? v : 0; if (d && this.state === 'slutt' && this.st > 2) this.next(); },
    update(dt) {
      const a = this.api; this.t += dt; this.tipT -= dt;
      if (this.state === 'slutt') { this.st += dt; if (Math.random() < dt * 2.4) { const x = 120 + Math.random() * 960, y = 90 + Math.random() * 220; a.fx.burst(x, y, { kind: 'star', n: LETT() ? 10 : 24, speed: 380, colors: [['#ffcf2e', '#fff'], ['#ff7ab0', '#fff'], ['#8fd3ff', '#fff'], ['#7ee081', '#fff']][Math.floor(Math.random() * 4)] }); if (Math.random() < .5) a.sfx('puff'); } return; }
      const land = this.x > this.len - 700;
      this.v += ((land ? Math.max(0, (this.len - this.x) * .55) : 300 + this.n * 4) - this.v) * Math.min(1, dt * 1.2); this.x += this.v * dt;
      if (this.kv) this.ty = Math.max(TOP, Math.min(GY, this.y + this.kv * 190));
      let want = land ? GY - 34 : Math.max(this.roof, Math.min(GY - 34, this.ty));
      // hikk: en slede som mangler deler, hoster litt
      if (!this.full && !land) { this.hik -= dt; if (this.hik < 0) { this.hik = 3.5 + Math.random() * 4; if (this.y < GY - 120) { this.vy += 240; this.bob = 1; a.sfx('hikk'); a.fx.burst(SX - 110, this.y, { kind: 'puff', n: 10, speed: 200, dir: Math.PI, colors: ['#b8bcc8', '#8f94a3'] }); a.fx.float(SX, this.y - 100, MG.pick(['HIKK!', 'PRUTT!', 'HOST!', 'KNIRK!']), '#fff'); } } }
      this.bob = Math.max(0, this.bob - dt * 1.5);
      this.vy += ((want - this.y) * 9 - this.vy * 4.6) * dt; this.y += this.vy * dt; if (this.y > GY - 34) { this.y = GY - 34; this.vy = Math.min(0, this.vy); }
      if (this.held && this.ty < this.roof - 50 && !this.full && this.tipT < -3) { this.tip = `HØYERE KOMMER VI MED FLERE DELER! (${this.n}/24)`; this.tipT = 2.4; a.say('Høyere kommer vi når sleden får flere deler!'); }
      if (this.own.has('stov') || this.fin) if (Math.random() < dt * 26) this.trail.push({ x: this.x - 100 + Math.random() * 30, y: this.y + Math.random() * 40 - 10, t: 0, r: 3 + Math.random() * 5 });
      for (const q of this.trail) q.t += dt; if (this.trail.length && this.trail[0].t > 1.6) this.trail = this.trail.filter(q => q.t < 1.6);
      for (const q of this.things) {
        const sx = q.x - this.x + SX; if (sx < -300 || sx > 1500) continue;
        if (q.k === 'stj' && !q.got && Math.abs(sx - SX - 20) < 125 + q.r && Math.abs(q.y - this.y + 10) < 62 + q.r) { q.got = 1; this.stars += q.gull ? 5 : 1; a.sfx(q.gull ? 'good' : 'ding', q.i); a.fx.burst(sx, q.y, { kind: 'star', n: q.gull ? 22 : 7, speed: q.gull ? 380 : 220 }); if (q.gull) a.fx.float(sx, q.y - 30, '+5', '#ffe36b'); }
        if (q.k === 'hus') {
          const [, w, h] = HUS[q.h], px = q.x + w * .72 - this.x + SX;
          if (!q.done && px < SX + 70 && px > SX - 150) { if (this.y > GY - h - 400) { q.done = true; this.drops.push({ q, x: SX - 40, y: this.y, tx: px, ty: GY - h - 78, t: 0, em: MG.pick(['🎁', '🧸', '🚂', '🎁', '🪁', '⚽']) }); a.sfx('whoosh'); } }
          if (q.lit) q.lit += dt;
        }
        if (q.k === 'sky' && q.hit <= 0 && Math.abs(sx - SX) < 150 && Math.abs(q.y - this.y) < 60) { q.hit = 1; this.vy = -300; this.bob = 1; a.sfx('boing'); a.fx.burst(sx, q.y, { kind: 'puff', n: 14, speed: 260 }); } if (q.hit > 0) q.hit -= dt * .8;
        if (q.k === 'gjess') { q.x -= 60 * dt; if (!q.hit && Math.abs(sx - SX) < 170 && Math.abs(q.y - this.y) < 80) { q.hit = .01; a.sfx('tut'); a.fx.float(sx, q.y - 50, 'KVAKK!', '#fff'); } if (q.hit) { q.hit += dt; q.y -= 160 * dt; } }
      }
      for (const d of this.drops) { d.t += dt * 1.5; if (d.t >= 1 && !d.ok) { d.ok = 1; d.q.lit = .01; this.gifts++; const sx = d.q.x + HUS[d.q.h][1] * .72 - this.x + SX; a.sfx('good'); a.fx.burst(sx, d.ty, { kind: 'star', n: 12, speed: 240 }); a.fx.float(sx, d.ty - 40, MG.pick(['TAKK!', 'JIPPI!', 'HURRA!', 'TUSEN TAKK!']), '#7ee081'); } }
      this.drops = this.drops.filter(d => d.t < 1);
      if (this.x > this.len - 60 && !this.ended) { this.ended = true; this.arrive(); }
    },
    arrive() {
      const a = this.api;
      if (this.fin) { this.state = 'slutt'; this.st = 0; a.sfx('fanfare'); setTimeout(() => { if (!this.dead) a.sfx('happy'); }, 900); this.nat = null; a.say('Du reddet jula! Tusen takk, Nissen Nils!'); return; }
      a.sfx('fanfare'); const first = this.o.day && this.o.G.prove !== this.o.day, coins = first ? 5 : 0; if (first) this.o.G.prove = this.o.day;
      a.finish({ stars: this.gifts >= this.houses * .7 ? 3 : this.gifts >= 3 ? 2 : 1, coins, score: null,
        text: `🎁 ${this.gifts} GAVER I PIPA<br>⭐ ${this.stars} STJERNER` + (this.full ? '' : `<br>MED FLERE DELER FLYR SLEDEN HØYERE! (${this.n}/24)`) + (first ? '<br>5 KR FOR DAGENS FØRSTE TUR!' : ''), sayText: `Du leverte ${this.gifts} gaver og tok ${this.stars} stjerner.` });
    },
    next() { if (this.gone) return; this.gone = true; this.api.close({ finale: true, gifts: this.gifts, starsN: this.stars }); },
    drawTeam(g, x, y, s) {
      const t = this.t, D = this.api.D, run = t * 11, tilt = Math.max(-.28, Math.min(.28, this.vy / 900)) + Math.sin(t * 30) * .05 * this.bob;
      g.save(); g.translate(x, y); g.rotate(tilt); g.scale(s, s);
      if (this.reins || this.fin) { reindeer(g, 450, -22 + Math.sin(t * 5) * 6, .95, run, false); reindeer(g, 335, -18 + Math.sin(t * 5 + 1) * 6, .95, run + 1.5, true); }
      g.save(); g.beginPath(); g.rect(-400, -700, 900, 655); g.clip();
      if (this.fin) { julenisse(g, -20, 34, .52, { mood: 'glad', t, wave: true, noShadow: true }); D.nils(72, 26, .42, { coat: '#b3242a' }); } else D.nils(-60, 12, .6, { coat: '#b3242a' });
      g.restore();
      sled(g, 0, 0, 1, id => this.own.has(id), { t, only: true, reinsX: 335, reinsY: -40 });
      g.restore();
    },
    draw(g) {
      const D = this.api.D, t = this.t; if (this.state === 'slutt') return this.drawEnd(g);
      D.img(U.nightSky(D, 1200, 800, true), 0, 0, 1200, 800);
      if (!LETT()) { // nordlys
        for (let b = 0; b < 2; b++) { const gr = g.createLinearGradient(0, 90 + b * 50, 0, 330 + b * 50); gr.addColorStop(0, 'rgba(80,255,180,0)'); gr.addColorStop(.6, b ? 'rgba(150,120,255,.16)' : 'rgba(80,255,180,.2)'); gr.addColorStop(1, 'rgba(80,255,180,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 110 + b * 60); for (let x = 0; x <= 1200; x += 60) g.lineTo(x, 130 + b * 60 + Math.sin(x * .006 + t * .5 + b * 2) * 44); for (let x = 1200; x >= 0; x -= 60) g.lineTo(x, 320 + b * 40 + Math.sin(x * .007 + t * .4 + b) * 34); g.fill(); }
      }
      // fjell og skog i lag
      const lay = (key, f, y, h, paint) => { const im = D.tex(key, 1200, h, paint), ox = -((this.x * f) % 1200); D.img(im, ox, y, 1201, h); D.img(im, ox + 1200, y, 1201, h); };
      lay('ffjell', .08, 330, 290, (c, W, H) => { for (const [a, col] of [[0, '#4a5c9a'], [50, '#39497f']]) { c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 10) c.lineTo(x, 66 + a + Math.sin(x / W * 6.283 * 3 + a) * 42 + Math.sin(x / W * 6.283 * 7) * 20); c.lineTo(W, H); c.fill(); } c.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 3; i++) { const x = W / 3 * (i + .75); c.beginPath(); c.moveTo(x - 60, 50); c.quadraticCurveTo(x, 8, x + 60, 52); c.lineTo(x + 26, 46); c.lineTo(x, 62); c.lineTo(x - 26, 44); c.fill(); } });
      lay('fskog', .3, 490, 180, (c, W, H, R) => { c.fillStyle = '#1d3350'; c.fillRect(0, 110, W, 70); for (let i = 0; i < 60; i++) { const x = 20 + i * 19.6, h = 70 + R() * 60; c.fillStyle = i % 2 ? '#1b3a44' : '#21474d'; c.beginPath(); c.moveTo(x, 124 - h); c.lineTo(x - 17, 130); c.lineTo(x + 17, 130); c.fill(); c.fillStyle = 'rgba(235,243,255,.75)'; c.beginPath(); c.moveTo(x, 124 - h); c.lineTo(x - 6, 124 - h * .62); c.lineTo(x + 6, 124 - h * .62); c.fill(); } });
      lay('fbakke', 1, 630, 170, (c, W, H, R) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#f4f8ff'); gr.addColorStop(1, '#a9bce0'); c.fillStyle = gr; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 10) c.lineTo(x, 26 + Math.sin(x / W * 6.283 * 2) * 12); c.lineTo(W, H); c.fill(); for (let i = 0; i < 30; i++) { c.fillStyle = 'rgba(130,155,205,.18)'; c.beginPath(); c.ellipse(60 + R() * (W - 120), 60 + R() * 100, 20 + R() * 40, 5 + R() * 6, 0, 0, 7); c.fill(); } });
      // høyden sleden klarer i dag
      if (!this.full) { g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 4; g.setLineDash([6, 18]); g.lineDashOffset = this.x % 24; g.beginPath(); g.moveTo(0, this.roof - 66); g.lineTo(1200, this.roof - 66); g.stroke(); g.setLineDash([]); }
      for (const q of this.trail) { const k = 1 - q.t / 1.6; g.globalAlpha = k; g.fillStyle = '#ffe98a'; star(g, q.x - this.x + SX, q.y + q.t * 30, q.r * (1 + q.t * .5)); } g.globalAlpha = 1;
      for (const q of this.things) {
        const x = q.x - this.x + SX; if (x < -280 || x > 1300) continue;
        if (q.k === 'hus') {
          const h = hus(D, q.h), y = GY - h.h; D.img(h.img, x - 30, GY - h.h - 130 + 4, h.w + 60, h.h + 130);
          for (const [wx, wy] of h.win) { const on = q.lit; D.rr(x + wx - 16, y + wy - 16, 32, 34, 4, on ? '#ffe36b' : '#4a4468', K, 4); if (on) { const gr = g.createRadialGradient(x + wx, y + wy, 4, x + wx, y + wy, 64); gr.addColorStop(0, 'rgba(255,226,110,.55)'); gr.addColorStop(1, 'rgba(255,226,110,0)'); g.fillStyle = gr; g.fillRect(x + wx - 64, y + wy - 64, 128, 128); } }
          if (q.lit) { const j = Math.abs(Math.sin(q.lit * 8)) * 16; MG.emo(g, ['👧', '👦', '🧒', '👶', '👵'][q.h], x + h.w * .2, y + h.h * .55 - j * .2, 30); MG.emo(g, '👋', x + h.w * .2 + 26, y + h.h * .5 - j, 24); }
          else { const b = Math.sin(t * 6) * 8; g.fillStyle = '#ffcf2e'; g.strokeStyle = K; g.lineWidth = 4; const ax = x + h.px, ay = y - 126 + b; g.beginPath(); g.moveTo(ax - 18, ay); g.lineTo(ax + 18, ay); g.lineTo(ax, ay + 24); g.closePath(); g.fill(); g.stroke(); }
          for (let i = 0; i < 3; i++) { const k = (t * .4 + i / 3) % 1; g.globalAlpha = (1 - k) * .5; D.circ(x + h.px + Math.sin(k * 5 + q.x) * 10, y - 88 - k * 80, 8 + k * 16, '#dfe6f5'); } g.globalAlpha = 1;
        } else if (q.k === 'stj' && !q.got) { const r = q.r * (1 + Math.sin(t * 5 + q.x) * .1); g.fillStyle = 'rgba(255,230,120,.25)'; g.beginPath(); g.arc(x, q.y, r * 1.8, 0, 7); g.fill(); g.fillStyle = q.gull ? '#ffcf2e' : '#ffe98a'; g.strokeStyle = '#a07c1c'; g.lineWidth = 3; star(g, x, q.y, r, true); }
        else if (q.k === 'sky') { const s = 1.2 + Math.max(0, q.hit) * .2 * Math.sin(q.hit * 20); D.img(D.tex('fsky', 200, 110, c => { for (const [dy, col] of [[6, '#a9bce0'], [0, '#fff']]) { c.fillStyle = col; for (const [a, b, r] of [[46, 62, 26], [88, 46, 36], [134, 54, 30], [160, 68, 20], [70, 70, 24], [112, 70, 24]]) { c.beginPath(); c.arc(a, b + dy, r, 0, 7); c.fill(); } } }), x - 100 * s, q.y - 58 * s, 200 * s, 110 * s); g.fillStyle = K; g.beginPath(); g.arc(x - 14, q.y, 4, 0, 7); g.arc(x + 14, q.y, 4, 0, 7); g.fill(); g.strokeStyle = K; g.lineWidth = 3; g.beginPath(); if (q.hit > 0) g.arc(x, q.y + 12, 6, 0, 7); else g.arc(x, q.y + 6, 9, .3, 2.8); g.stroke(); }
        else if (q.k === 'gjess') for (let i = 0; i < 3; i++) { const fx = x + i * 52, fy = q.y + Math.abs(i - 1) * 24, fl = Math.sin(t * 10 + i) * 18; g.fillStyle = '#dfe3ea'; g.strokeStyle = K; g.lineWidth = 3; g.beginPath(); g.ellipse(fx, fy, 22, 10, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(fx - 18, fy - 2); g.lineTo(fx - 38, fy - 10); g.stroke(); D.circ(fx - 40, fy - 12, 6, '#5b4a3a', K, 2); g.fillStyle = '#b9c0cc'; g.beginPath(); g.moveTo(fx - 8, fy - 4); g.lineTo(fx + 4, fy - 14 - fl); g.lineTo(fx + 12, fy - 4); g.closePath(); g.fill(); g.stroke(); }
      }
      for (const d of this.drops) { const k = Math.min(1, d.t), tx = d.q.x + HUS[d.q.h][1] * .72 - this.x + SX; g.save(); g.translate(d.x + (tx - d.x) * k, d.y + (d.ty + 30 - d.y) * k * k - Math.sin(k * 3.14) * 30); g.rotate(k * 5); MG.emo(g, d.em, 0, 0, 46 * (1 - k * .3)); g.restore(); }
      const hgt = Math.max(0, 1 - (GY - this.y) / 600); D.shadow(SX + 10, GY + 22, 130 * (.5 + hgt * .5), 14, .28 * hgt + .04);
      this.drawTeam(g, SX, this.y, .56);
      // teller og framdrift
      D.label(`🎁 ${this.gifts}`, 90, 44, 34, '#121736', '#fff'); D.label(`⭐ ${this.stars}`, 250, 44, 34, '#121736', '#ffcf2e');
      D.rr(420, 30, 560, 22, 11, 'rgba(18,23,54,.7)'); D.rr(424, 34, Math.max(14, 552 * Math.min(1, this.x / this.len)), 14, 7, '#7ee081'); MG.emo(g, '🛷', 424 + 552 * Math.min(1, this.x / this.len), 38, 36); MG.emo(g, '🏠', 1000, 40, 38);
      if (this.tipT > 0) { g.globalAlpha = Math.min(1, this.tipT); U.textBox(g, D, this.tip, 999, 130, 30, {}); g.globalAlpha = 1; }
      D.vignette(.3);
    },
    // slutten: hele Maihaugen feirer
    drawEnd(g) {
      const D = this.api.D, t = this.t, st = this.st;
      D.img(U.nightSky(D, 1200, 800, true), 0, 0, 1200, 800); D.img(U.village(D, 1200, 800, 1), 0, 0, 1200, 800);
      const k = Math.min(1, st / 1.2), e = 1 - Math.pow(1 - k, 3); g.save(); g.translate(600, 560); g.scale(.82, .82); sled(g, -700 + 700 * e, 0, 1, () => true, { all: true, t, reinsX: 335, reinsY: -40 }); reindeer(g, -365 + 700 * e, -10, 1, k < 1 ? t * 10 : 0, true); g.restore();
      julenisse(g, 265, 770, .86, { mood: 'glad', t, wave: true, armsUp: st > 1 }); D.nils(930, 780 - Math.abs(Math.sin(st * 5)) * 46, .86, { coat: '#b3242a' });
      for (let i = 0; i < 5; i++) D.nils(430 + i * 90, 785 - Math.abs(Math.sin(st * 6 + i * 1.3)) * 24, .34, { coat: ['#2e7d32', '#2f6fd6', '#8e4fd6', '#ff8a1e', '#17a2a2'][i] });
      const s = Math.min(1, st / .5) * (1 + Math.sin(t * 3) * .02); g.save(); g.translate(600, 130); g.scale(s, s); g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 92px "Trebuchet MS", system-ui, sans-serif'; g.lineWidth = 20; g.strokeStyle = '#e0457b'; g.strokeText('DU REDDET JULA!', 0, 6); g.lineWidth = 12; g.strokeStyle = '#121736'; g.strokeText('DU REDDET JULA!', 0, 0); g.fillStyle = '#ffcf2e'; g.fillText('DU REDDET JULA!', 0, 0); g.restore();
      if (st > 1.2) U.textBox(g, D, `TUSEN TAKK, NILS! VI DELTE UT ${this.gifts} GAVER!`, Math.floor((st - 1.2) * 40), 250, 34, {});
      if (st > 2.6 && Math.sin(t * 5) > -.4) D.label('TRYKK FOR Å FÅ DIPLOMET', 600, 330, 26, '#7ee081', '#0d3310');
    }
  };

  // ---------- diplomet ----------
  MG.games.diplom = {
    title: 'Diplom', noAutoFx: true, pauseOnDialog: false,
    init(api) { this.t = 0; api.sfx('fanfare'); this.txt = `Diplom til Nissen Nils, spiller ${api.opts.p}. Du fant alle de tjuefire delene og reddet jula på Maihaugen. Hilsen julenissen.`; U.overlay(api, [{ cls: 'sayb', html: MG.SAY_SVG, css: 'left:16px;bottom:16px', fn: () => api.say(this.txt) }, { html: 'FERDIG', css: 'right:16px;bottom:16px;font-size:28px', fn: () => { api.clearPanel(); api.close({}); } }]); },
    update(dt) { this.t += dt; if (Math.random() < dt * 1.6) this.api.fx.burst(Math.random() * 1200, 60 + Math.random() * 200, { kind: 'confetti', n: 12, speed: 240 }); },
    down(x, y) { this.api.fx.burst(x, y, { kind: 'star', n: 12, speed: 260 }); this.api.sfx('glitter'); },
    draw(g) {
      const D = this.api.D, t = this.t, o = this.api.opts; D.img(U.nightSky(D, 1200, 800, false), 0, 0, 1200, 800); D.img(U.village(D, 1200, 800, 2), 0, 0, 1200, 800);
      const s = Math.min(1, t / .5); g.save(); g.translate(600, 400); g.scale(s, s); g.rotate(Math.sin(t) * .006); g.translate(-600, -400);
      D.rr(158, 58, 900, 700, 26, 'rgba(0,0,0,.35)'); D.rr(150, 46, 900, 700, 26, '#fff8e4', '#c8302a', 14); D.rr(176, 72, 848, 648, 18, null, '#e0b03a', 5); D.rr(188, 84, 824, 624, 14, null, '#2e7d32', 3);
      D.text('DIPLOM', 600, 160, 104, '#c8302a'); D.text('TIL', 600, 236, 28, '#6b4a2a');
      D.text('NISSEN NILS', 570, 298, 70, '#121736'); D.circ(850, 296, 36, o.col || '#2f6fd6', '#121736', 4); D.text(o.p, 850, 298, 44, '#fff');
      D.text('FANT ALLE DE 24 DELENE,', 600, 378, 36, '#2e4a2e'); D.text('BYGDE SLEDEN OG REDDET JULA', 600, 424, 36, '#2e4a2e'); D.text('PÅ MAIHAUGEN!', 600, 470, 36, '#2e4a2e');
      g.save(); g.translate(600, 632); g.scale(.5, .5); sled(g, 0, 0, 1, () => true, { all: true, t, reinsX: 300, reinsY: -60 }); g.restore();
      julenisse(g, 282, 700, .56, { mood: 'glad', t, wave: true });
      g.fillStyle = '#e0453a'; for (let i = 0; i < 14; i++) { g.save(); g.translate(906, 600); g.rotate(i * .449 + t * .1); g.fillRect(-10, -66, 20, 20); g.restore(); } D.circ(906, 600, 54, '#ffcf2e', '#a07c1c', 5); g.fillStyle = '#fff6d6'; star(g, 906, 590, 26); D.text(String(JUL.YEAR), 906, 632, 20, '#6b4e00');
      D.text('HILSEN JULENISSEN', 800, 690, 22, '#6b4a2a'); g.restore();
    }
  };
})();
