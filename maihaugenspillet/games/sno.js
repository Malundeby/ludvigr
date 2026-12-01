// Nissens verksted: Snøballkrigen. Hold fingeren nede for å lade. Siktet går utover og tilbake.
// Flytt fingeren til siden for å sikte, og slipp når siktet er på blinken. Treff flest mulig blinker på 60 sekunder.
(() => {
  const TIME = 60, HOR = 300, CAMH = 4.2, F = 700, DH = 1.2;
  // skjermposisjon for et punkt i verden: x til siden (meter), h høyde (meter), z avstand (meter)
  const sy = (h, z) => HOR + (CAMH - h) * F / z;
  const zAt = y => (CAMH - DH) * F / (y - HOR);
  const NEAR = 680, FAR = 372; // siktet går mellom disse (skjerm-y)
  const HAND = { x: 600, y: 730 };

  MG.games.sno = {
    snow: true, title: 'Snøballkrigen',
    init(api) {
      this.t = 0; this.left = TIME; this.state = 'intro'; this.hits = 0; this.gold = 0; this.throws = 0; this.streak = 0; this.bonus = 0;
      this.aimX = 600; this.hold = null; this.reload = 0; this.swing = 0; this.balls = []; this.splats = []; this.flash = null; this.keyAim = 0;
      this.lvl = api.level();
      this.period = [2.0, 1.8, 1.6, 1.4][this.lvl];
      this.targets = [];
      for (let i = 0; i < 4; i++) this.targets.push(this.newTarget(i < (this.lvl >= 2 ? 2 : 1)));
      this.goldT = 9; this.goldTarget = null;
      this.snowman = { hat: 0 };
      api.dialog(`<div class="row2 sayrow"><h3>SNØBALLKRIGEN ❄️</h3></div><p>TREFF SÅ MANGE BLINKER DU KAN PÅ 60 SEKUNDER!<br>HOLD FINGEREN NEDE I SNØEN FOR Å LADE.<br>SIKTET GÅR UTOVER OG TILBAKE.<br>FLYTT FINGEREN TIL SIDEN FOR Å SIKTE,<br>OG SLIPP NÅR SIKTET ER PÅ BLINKEN! 🎯<br>⭐ GULLBLINKEN GIR 3 KR EKSTRA.</p>`,
        [['START', 1]], { sayText: 'Snøballkrigen! Treff så mange blinker du kan på seksti sekunder. Hold fingeren nede i snøen for å lade. Siktet går utover og tilbake. Flytt fingeren til siden for å sikte, og slipp når siktet er på blinken. Gullblinken gir tre kroner ekstra.' })
        .then(() => { this.state = 'play'; this.api.say('Kast!'); });
    },
    // ny blink et sted det ikke står en annen
    newTarget(moving, gold) {
      let best = null;
      for (let k = 0; k < 30; k++) {
        const y = MG.rnd(395, 630), z = zAt(y), x = MG.rnd(200, 1020), r = (gold ? 0.36 : 0.5) * F / z;
        const ok = this.targets.every(o => !o || o.down || Math.hypot(o.sx - x, o.sy - y) > o.r + r + 40);
        best = { z, sx: x, sy: y, r, moving: !!moving || !!gold, gold: !!gold, v: (gold ? 330 : MG.rnd(90, 140) * (1 + this.lvl * 0.25)) * (Math.random() < .5 ? -1 : 1), down: 0, up: 0 };
        if (ok) break;
      }
      return best;
    },
    charge() {
      if (!this.hold) return 0;
      const p = ((this.t - this.hold.t0) / this.period) % 1;
      return 1 - Math.abs(1 - 2 * p);
    },
    aimY(c) { return NEAR + (FAR - NEAR) * c; },
    down(x, y) {
      if (this.state !== 'play' || this.hold) return;
      this.aimX = Math.max(120, Math.min(1080, x));
      this.hold = { t0: this.t };
      if (this.reload > 0) this.hold.t0 = this.t + this.reload; // venter litt mens ny snøball lages
      this.api.sfx('tick');
    },
    move(x) { if (this.hold) this.aimX = Math.max(120, Math.min(1080, x)); },
    up() { if (this.hold) this.throwBall(); },
    key(k, d) {
      if (k === 'ArrowLeft') this.keyAim = d ? -1 : this.keyAim === -1 ? 0 : this.keyAim;
      else if (k === 'ArrowRight') this.keyAim = d ? 1 : this.keyAim === 1 ? 0 : this.keyAim;
      else if (k === ' ' || k === 'Enter' || k === 'ArrowUp') { if (d && !this.hold) this.down(this.aimX, 700); else if (!d && this.hold) this.throwBall(); }
    },
    throwBall() {
      const c = this.hold.t0 > this.t ? 0 : this.charge(); this.hold = null;
      if (this.state !== 'play') return;
      const tx = this.aimX, ty = this.aimY(c), z = zAt(ty);
      this.balls.push({ x0: HAND.x + 10, y0: HAND.y - 40, tx, ty, z, t: 0, dur: 0.32 + c * 0.3, lift: 90 + c * 170 });
      this.throws++; this.swing = 0.25; this.reload = 0.28;
      this.api.sfx('whoosh');
    },
    land(b) {
      const a = this.api;
      // treff: snøballen havner innenfor blinken der den er når ballen kommer fram
      let hit = null, bd = 1e9;
      for (const T of this.targets.concat(this.goldTarget ? [this.goldTarget] : [])) {
        if (!T || T.down || T.up > 0) continue;
        const d = Math.hypot(b.tx - T.sx, b.ty - T.sy);
        if (d < Math.max(T.r * 1.12, 20) && d < bd) { bd = d; hit = T; }
      }
      if (hit) {
        hit.down = 0.001; this.hits++; this.streak++;
        a.fx.burst(hit.sx, hit.sy, { kind: 'puff', n: 12, speed: 220, colors: ['#ffffff', '#e3ecf8'] });
        a.fx.burst(hit.sx, hit.sy, { kind: 'star', n: hit.gold ? 16 : 7, speed: 240, colors: hit.gold ? ['#ffcf2e', '#fff'] : ['#ffcf2e', '#ff7a3d', '#fff'] });
        a.fx.float(hit.sx, hit.sy - hit.r - 10, hit.gold ? '+1 🎯 +3 KR' : '+1 🎯', hit.gold ? '#ffcf2e' : '#fff');
        if (hit.gold) { this.gold++; a.sfx('coin'); a.say(MG.pick(['Gullblinken!', 'Wow, gull!'])); this.flash = { txt: 'GULLBLINKEN! +3 KR ⭐', t: 1.5, good: true }; }
        else { a.sfx('good'); if (Math.random() < .3) a.say(MG.pick(['Treff!', 'Midt i blinken!', 'Bra kast!', 'Pang!'])); }
        if (this.streak > 0 && this.streak % 3 === 0) { this.bonus++; this.flash = { txt: `${this.streak} PÅ RAD! +1 KR`, t: 1.4, good: true }; a.sfx('win'); }
        return;
      }
      this.streak = 0;
      // snømannen kan også treffes. Da flyr hatten av.
      const S = this.snowmanPos();
      if (Math.hypot(b.tx - S.x, b.ty - (S.y - S.h * .8)) < S.h * .45 && this.snowman.hat <= 0) { this.snowman.hat = 3; a.sfx('pop'); a.say('Hatten til snømannen!'); a.fx.burst(S.x, S.y - S.h, { kind: 'puff', n: 10, speed: 160, colors: ['#fff'] }); return; }
      // bom: ballen faller ned i snøen bak
      const gy = sy(0, b.z);
      b.fall = { y0: b.ty, y1: Math.min(gy, 760), t: 0 };
    },
    snowmanPos() { const z = 11; return { x: 1110, y: sy(0, z), h: 1.7 * F / z, s: F / z }; },
    update(dt) {
      this.t += dt;
      if (this.flash) { this.flash.t -= dt; if (this.flash.t <= 0) this.flash = null; }
      if (this.swing > 0) this.swing -= dt;
      if (this.reload > 0) this.reload -= dt;
      if (this.snowman.hat > 0) this.snowman.hat -= dt;
      if (this.keyAim) this.aimX = Math.max(120, Math.min(1080, this.aimX + this.keyAim * 520 * dt));
      if (this.state === 'play') {
        const before = Math.ceil(this.left); this.left -= dt;
        if (Math.ceil(this.left) !== before && this.left <= 5 && this.left > 0) this.api.sfx('tick');
        if (Math.ceil(this.left) !== before && Math.ceil(this.left) === 10) this.api.say('Ti sekunder igjen!');
        if (this.left <= 0) { this.left = 0; this.end(); }
      }
      // blinkene: de som beveger seg, glir fram og tilbake. De som er truffet, faller bakover og kommer opp igjen et annet sted
      const move = T => {
        if (T.moving && !T.down) { T.sx += T.v * (T.r / 50) * dt; if (T.sx < 190 || T.sx > 1030) { T.v *= -1; T.sx = Math.max(190, Math.min(1030, T.sx)); } }
        if (T.up > 0) T.up = Math.max(0, T.up - dt * 2.5);
        if (T.down) T.down += dt * 2.2;
      };
      this.targets.forEach((T, i) => {
        move(T);
        if (T.down >= 1.6) { const n = this.newTarget(T.moving || (this.left < 25 && Math.random() < .3)); n.up = 1; this.targets[i] = n; }
      });
      // gullblinken kommer innimellom og blir bare stående en liten stund
      if (this.state === 'play') {
        this.goldT -= dt;
        if (!this.goldTarget && this.goldT <= 0) { this.goldTarget = this.newTarget(true, true); this.goldTarget.up = 1; this.goldTarget.life = 4.5; this.api.say('Gullblinken!'); this.api.sfx('bells'); }
      }
      const G = this.goldTarget;
      if (G) {
        move(G); if (!G.down) G.life -= dt;
        if ((G.down && G.down >= 1.6) || (!G.down && G.life <= 0)) { this.goldTarget = null; this.goldT = MG.rnd(9, 14); }
      }
      // snøballene i lufta
      for (const b of this.balls) {
        if (b.fall) { b.fall.t += dt / 0.14; if (b.fall.t >= 1) { b.dead = true; this.splats.push({ x: b.tx, y: b.fall.y1, s: Math.max(.4, 1.6 * 7 / b.z), t: 0 }); this.api.fx.burst(b.tx, b.fall.y1, { kind: 'puff', n: 6, speed: 90, colors: ['#ffffff'] }); this.api.sfx('chop'); } continue; }
        b.t += dt / b.dur;
        if (b.t >= 1) { b.t = 1; this.land(b); if (!b.fall) b.dead = true; }
      }
      this.balls = this.balls.filter(b => !b.dead);
      this.splats = this.splats.filter(s => (s.t += dt) < 3);
    },
    end() {
      if (this.state === 'done') return;
      this.state = 'done'; this.hold = null;
      setTimeout(() => {
        if (this.dead) return;
        const n = this.hits, coins = n * 2 + this.gold * 3 + this.bonus;
        const acc = this.throws ? Math.round(n / this.throws * 100) : 0;
        this.api.finish({ stars: n >= 20 ? 3 : n >= 12 ? 2 : 1, coins, score: n,
          text: `DU TRAFF ${n} ${n === 1 ? 'BLINK' : 'BLINKER'} PÅ 60 SEKUNDER.<br>${this.throws} KAST, ${acc} % TREFF.${this.gold ? `<br>⭐ ${this.gold} GULLBLINK!` : ''}<br>DU TJENTE ${coins} KR.`,
          sayText: `Du traff ${n} blinker på seksti sekunder. Du tjente ${coins} kroner.` });
      }, 900);
    },
    // --- tegning ---
    bg() {
      const D = this.api.D;
      return D.tex('snoballbg', 1200, 800, (c, W, H, R) => {
        let gr = c.createLinearGradient(0, 0, 0, HOR); gr.addColorStop(0, '#4f8fd8'); gr.addColorStop(.7, '#bcdcf6'); gr.addColorStop(1, '#f3e6e8');
        c.fillStyle = gr; c.fillRect(0, 0, W, HOR + 2);
        // fjell med snø
        for (const [col, base, amp, seed] of [['#a9bdd6', 250, 110, 1], ['#8fa8c6', 282, 70, 2]]) {
          c.fillStyle = col; c.beginPath(); c.moveTo(0, HOR);
          let x = -40, i = 0; const pts = [];
          while (x < W + 120) { const y = base - amp * (0.35 + 0.65 * Math.abs(Math.sin(x * 0.006 * seed + seed))); pts.push([x, y]); x += 110 + (i++ % 3) * 50; }
          pts.forEach(([px, py]) => c.lineTo(px, py)); c.lineTo(W, HOR); c.closePath(); c.fill();
          c.fillStyle = 'rgba(255,255,255,.85)';
          pts.forEach(([px, py]) => { if (py < base - amp * .55) { c.beginPath(); c.moveTo(px, py); c.lineTo(px - 26, py + 22); c.lineTo(px - 8, py + 16); c.lineTo(px + 4, py + 26); c.lineTo(px + 26, py + 20); c.closePath(); c.fill(); } });
        }
        // snømarka
        gr = c.createLinearGradient(0, HOR, 0, H); gr.addColorStop(0, '#e6eef9'); gr.addColorStop(1, '#ffffff');
        c.fillStyle = gr; c.fillRect(0, HOR, W, H - HOR);
        for (let i = 0; i < 70; i++) { const y = HOR + 8 + Math.pow(R(), 1.6) * (H - HOR); c.fillStyle = `rgba(${R() < .6 ? '150,175,215' : '255,255,255'},${.12 + R() * .12})`; c.beginPath(); c.ellipse(R() * W, y, 20 + (y - HOR) * .4 * R(), 3 + (y - HOR) * .05, 0, 0, 7); c.fill(); }
        // skog langt borte
        const fir = (x, y, s, dark) => {
          c.fillStyle = dark ? '#2c5a43' : '#3b7357';
          for (let k = 0; k < 3; k++) { const yy = y - s * (0.35 + k * 0.28), ww = s * (0.34 - k * 0.08); c.beginPath(); c.moveTo(x, yy - s * 0.32); c.lineTo(x - ww, yy + s * 0.08); c.lineTo(x + ww, yy + s * 0.08); c.closePath(); c.fill(); }
          c.fillStyle = 'rgba(255,255,255,.9)';
          for (let k = 0; k < 3; k++) { const yy = y - s * (0.35 + k * 0.28), ww = s * (0.34 - k * 0.08); c.beginPath(); c.moveTo(x, yy - s * 0.32); c.lineTo(x - ww * .55, yy - s * .1); c.lineTo(x + ww * .55, yy - s * .1); c.closePath(); c.fill(); }
          c.fillStyle = '#5a3a20'; c.fillRect(x - s * .03, y - s * .12, s * .06, s * .12);
        };
        for (let x = -10; x < W + 20; x += 18 + R() * 16) fir(x, HOR + 4 + R() * 4, 30 + R() * 26, R() < .5);
        // rødt hus med snø på taket langt borte
        c.fillStyle = '#a8322a'; c.fillRect(150, HOR - 26, 70, 30); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(140, HOR - 24); c.lineTo(185, HOR - 48); c.lineTo(230, HOR - 24); c.closePath(); c.fill();
        c.fillStyle = '#ffe38a'; c.fillRect(164, HOR - 16, 10, 9); c.fillRect(196, HOR - 16, 10, 9);
        // større trær nærmere, på sidene
        for (const [x, z] of [[40, 9], [140, 15], [1180, 16], [1060, 24], [70, 26], [1150, 32]]) fir(x, sy(0, z), 3.4 * F / z, z % 2);
      });
    },
    target(g, T) {
      const D = this.api.D, gy = sy(0, T.z), s = F / T.z;
      const rise = 1 - T.up, fall = Math.min(1, T.down || 0);
      g.save(); g.translate(T.sx, gy);
      // snøhaug ved foten
      g.fillStyle = 'rgba(90,120,170,.18)'; g.beginPath(); g.ellipse(4, 2, 0.5 * s, 0.12 * s, 0, 0, 7); g.fill();
      g.fillStyle = '#fbfdff'; g.beginPath(); g.ellipse(0, 0, 0.42 * s, 0.11 * s, 0, Math.PI, 0); g.fill();
      // stolpe
      const top = (T.sy - gy) * rise;
      g.fillStyle = '#6b4a2a'; g.fillRect(-0.05 * s, top, 0.1 * s, -top);
      g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(-0.05 * s, top, 0.03 * s, -top);
      // blinken vipper bakover når den blir truffet
      g.translate(0, top); g.scale(1, Math.max(0.05, Math.cos(fall * Math.PI / 2)));
      if (rise > 0.05) {
        const r = T.r;
        g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.arc(r * .08, r * .1, r, 0, 7); g.fill();
        const cols = T.gold ? ['#c48a10', '#ffcf2e', '#fff6c8', '#ffcf2e', '#fff6c8'] : ['#6b2f22', '#e0453a', '#fbfdff', '#e0453a', '#fbfdff'];
        [1, .92, .72, .5, .28].forEach((k, i) => D.circ(0, 0, r * k, cols[i]));
        D.circ(0, 0, r * .12, T.gold ? '#c48a10' : '#e0453a');
        if (T.gold) { g.fillStyle = '#c48a10'; g.font = `900 ${r * .7}px "Trebuchet MS", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('★', 0, 1); }
        g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(-r * .35, -r * .4, r * .35, r * .18, -0.6, 0, 7); g.fill();
        // snøklatt der ballen traff
        if (T.down) { g.fillStyle = '#fff'; for (let i = 0; i < 6; i++) { const a = i * 1.05; g.beginPath(); g.arc(Math.cos(a) * r * .18, Math.sin(a) * r * .18, r * .2, 0, 7); g.fill(); } }
      }
      g.restore();
      if (T.gold && !T.down && T.life < 1.5 && Math.sin(this.t * 20) > 0) D.circ(T.sx, T.sy, T.r + 4, null, '#ffcf2e', 3);
    },
    snowmanDraw(g) {
      const D = this.api.D, S = this.snowmanPos(), s = S.s, x = S.x, y = S.y;
      g.fillStyle = 'rgba(90,120,170,.2)'; g.beginPath(); g.ellipse(x + 6, y, 0.55 * s, 0.12 * s, 0, 0, 7); g.fill();
      for (const [cy, r] of [[-0.38, 0.4], [-0.98, 0.3], [-1.42, 0.22]]) {
        const gr = g.createRadialGradient(x - r * s * .35, y + cy * s - r * s * .35, 2, x, y + cy * s, r * s); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#d3e0f2');
        g.fillStyle = gr; g.beginPath(); g.arc(x, y + cy * s, r * s, 0, 7); g.fill(); g.strokeStyle = '#a9bcd8'; g.lineWidth = 2; g.stroke();
      }
      const hy = y - 1.42 * s;
      D.circ(x - .07 * s, hy - .04 * s, .03 * s, '#121736'); D.circ(x + .07 * s, hy - .04 * s, .03 * s, '#121736');
      g.fillStyle = '#ff8a1e'; g.beginPath(); g.moveTo(x, hy); g.lineTo(x - .2 * s, hy + .04 * s); g.lineTo(x, hy + .06 * s); g.closePath(); g.fill();
      for (let i = 0; i < 3; i++) D.circ(x, y - (0.85 + i * .12) * s, .025 * s, '#121736');
      g.strokeStyle = '#b3242a'; g.lineWidth = .08 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - .2 * s, hy + .2 * s); g.quadraticCurveTo(x, hy + .28 * s, x + .2 * s, hy + .2 * s); g.lineTo(x + .26 * s, hy + .42 * s); g.stroke();
      g.strokeStyle = '#6b4a2a'; g.lineWidth = .04 * s; g.beginPath(); g.moveTo(x - .28 * s, y - s); g.lineTo(x - .6 * s, y - 1.25 * s); g.moveTo(x + .28 * s, y - s); g.lineTo(x + .58 * s, y - 1.2 * s); g.stroke();
      // hatten: flyr av når den blir truffet
      const h = this.snowman.hat, k = h > 0 ? Math.min(1, (3 - h) * 2) : 0;
      if (h > 0 && h < 2.6) return;
      g.save(); g.translate(x + k * 60, hy - .2 * s - k * 120); g.rotate(k * 3);
      g.fillStyle = '#1b1b2f'; g.fillRect(-.26 * s, 0, .52 * s, .05 * s); g.fillRect(-.16 * s, -.3 * s, .32 * s, .3 * s);
      g.fillStyle = '#b3242a'; g.fillRect(-.16 * s, -.08 * s, .32 * s, .06 * s);
      g.restore();
    },
    draw(g) {
      const D = this.api.D, t = this.t;
      D.img(this.bg(), 0, 0, 1200, 800);
      // skyer
      for (let i = 0; i < 3; i++) D.cloud(((i * 420 + t * (10 + i * 4)) % 1500) - 150, 60 + i * 45, .8 + i * .2);
      // bom i snøen
      for (const s of this.splats) { g.fillStyle = `rgba(255,255,255,${1 - s.t / 3})`; g.beginPath(); g.ellipse(s.x, s.y, 16 * s.s, 5 * s.s, 0, 0, 7); g.fill(); }
      // blinkene og snømannen fra bakerst til fremst
      const list = this.targets.concat(this.goldTarget ? [this.goldTarget] : []).map(T => ({ z: T.z, f: () => this.target(g, T) }));
      list.push({ z: 11, f: () => this.snowmanDraw(g) });
      list.sort((a, b) => b.z - a.z).forEach(o => o.f());
      // siktet og hvor langt kastet går
      const c = this.hold && this.hold.t0 <= t ? this.charge() : 0, ay = this.aimY(c);
      if (this.hold && this.state === 'play') {
        g.save(); g.setLineDash([2, 14]); g.lineCap = 'round'; g.strokeStyle = 'rgba(18,23,54,.35)'; g.lineWidth = 6;
        g.beginPath(); g.moveTo(HAND.x + 10, HAND.y - 50); g.quadraticCurveTo((HAND.x + this.aimX) / 2, Math.min(HAND.y, ay) - 90 - c * 140, this.aimX, ay); g.stroke(); g.restore();
        const rr = Math.max(16, 0.42 * F / zAt(ay)), on = this.targets.concat(this.goldTarget ? [this.goldTarget] : []).some(T => !T.down && !T.up && Math.hypot(this.aimX - T.sx, ay - T.sy) < Math.max(T.r * 1.12, 20));
        const col = on ? '#3e9a41' : '#e0457b';
        D.circ(this.aimX, ay, rr, 'rgba(255,255,255,.25)', '#fff', 7); D.circ(this.aimX, ay, rr, null, col, 4);
        g.strokeStyle = col; g.lineWidth = 4; g.beginPath();
        g.moveTo(this.aimX - rr - 12, ay); g.lineTo(this.aimX - rr * .4, ay); g.moveTo(this.aimX + rr * .4, ay); g.lineTo(this.aimX + rr + 12, ay);
        g.moveTo(this.aimX, ay - rr - 12); g.lineTo(this.aimX, ay - rr * .4); g.moveTo(this.aimX, ay + rr * .4); g.lineTo(this.aimX, ay + rr + 12); g.stroke();
        D.circ(this.aimX, ay, 4, col);
      }
      // snøballene i lufta
      for (const b of this.balls) {
        let x, y, r;
        if (b.fall) { x = b.tx; y = b.fall.y0 + (b.fall.y1 - b.fall.y0) * b.fall.t; r = 0.14 * F / b.z; }
        else {
          const k = b.t; x = b.x0 + (b.tx - b.x0) * k; y = b.y0 + (b.ty - b.y0) * k - Math.sin(k * Math.PI) * b.lift;
          r = 22 + (0.14 * F / b.z - 22) * k;
          g.fillStyle = 'rgba(60,80,120,.15)'; g.beginPath(); g.ellipse(x, b.y0 + (sy(0, b.z) - b.y0) * k + 10, r, r * .3, 0, 0, 7); g.fill();
        }
        const gr = g.createRadialGradient(x - r * .35, y - r * .35, 1, x, y, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#c9d8ee');
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, Math.max(3, r), 0, 7); g.fill(); g.strokeStyle = '#8ea6c4'; g.lineWidth = 1.5; g.stroke();
      }
      this.fort(g, c);
      // øverst: tid, blinker og rekord
      D.label(`⏱ ${Math.ceil(this.left)}`, 90, 40, 30, this.left <= 10 ? '#e0457b' : 'rgba(18,23,54,.85)');
      D.label(`🎯 ${this.hits} ${this.hits === 1 ? 'BLINK' : 'BLINKER'}`, 600, 40, 30, '#2f6fd6');
      this.api.bestBadge(1020, 40, this.hits);
      if (this.flash) D.label(this.flash.txt, 600, 100, 30, this.flash.good ? '#3e9a41' : '#e0457b');
      else if (this.state === 'play' && this.throws < 2 && !this.hold) D.label('HOLD FINGEREN NEDE I SNØEN, OG SLIPP NÅR SIKTET ER PÅ BLINKEN!', 600, 100, 22);
      if (this.state === 'done') D.label('TIDA ER UTE! ❄️', 600, 300, 50, '#e0457b');
      D.vignette(.18);
    },
    // snømuren foran, kraftmåleren og votten med snøballen
    fort(g, c) {
      const D = this.api.D;
      D.img(D.tex('snomur', 1200, 130, (cg, W, H, R) => {
        for (let row = 0; row < 3; row++) for (let i = -1; i < 14; i++) {
          const bw = 100, bh = 46, x = i * bw + (row % 2) * 50 - 10, y = 18 + row * 40 + (R() - .5) * 6;
          const gr = cg.createLinearGradient(0, y, 0, y + bh); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#d4e1f2');
          cg.fillStyle = 'rgba(80,110,160,.2)'; cg.beginPath(); cg.roundRect(x + 4, y + 6, bw - 6, bh, 14); cg.fill();
          cg.fillStyle = gr; cg.beginPath(); cg.roundRect(x, y, bw - 6, bh, 14); cg.fill(); cg.strokeStyle = '#a9bcd8'; cg.lineWidth = 2; cg.stroke();
          for (let k = 0; k < 4; k++) { cg.fillStyle = 'rgba(255,255,255,.9)'; cg.fillRect(x + 10 + R() * (bw - 30), y + 6 + R() * 10, 2, 2); }
        }
      }), 0, 690, 1200, 130);
      // haug med snøballer til venstre
      for (const [x, y] of [[150, 700], [180, 700], [210, 700], [165, 678], [195, 678], [180, 656]]) {
        const gr = g.createRadialGradient(x - 5, y - 5, 1, x, y, 15); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#c9d8ee');
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, 15, 0, 7); g.fill(); g.strokeStyle = '#8ea6c4'; g.lineWidth = 1.5; g.stroke();
      }
      // kraftmåler til høyre
      const mx = 62, my = 420, mh = 280;
      D.rr(mx - 26, my - 14, 52, mh + 28, 20, 'rgba(18,23,54,.8)');
      const mg = g.createLinearGradient(0, my + mh, 0, my); mg.addColorStop(0, '#7ee081'); mg.addColorStop(.5, '#ffcf2e'); mg.addColorStop(1, '#e0453a');
      D.rr(mx - 14, my, 28, mh, 12, 'rgba(255,255,255,.15)');
      if (c > 0) { g.fillStyle = mg; g.beginPath(); g.roundRect(mx - 14, my + mh * (1 - c), 28, mh * c, 12); g.fill(); }
      D.text('LANGT', mx, my - 30, 16, '#121736'); D.text('NÆRT', mx, my + mh + 30, 16, '#121736');
      // votten med snøballen
      const sw = this.swing > 0 ? this.swing / 0.25 : 0, rl = this.reload > 0 ? Math.max(0, this.reload / 0.28) : 0;
      const hx = HAND.x + (this.aimX - 600) * 0.12, hy = HAND.y + c * 34 - sw * 40 + rl * 30;
      g.save(); g.translate(hx, hy); g.rotate((this.aimX - 600) / 1800 - sw * .3);
      // erme
      const sl = g.createLinearGradient(-40, 0, 40, 0); sl.addColorStop(0, '#8e1d22'); sl.addColorStop(.5, '#b3242a'); sl.addColorStop(1, '#7a1a1e');
      g.fillStyle = sl; g.beginPath(); g.moveTo(20, 10); g.lineTo(80, 140); g.lineTo(150, 140); g.lineTo(60, -6); g.closePath(); g.fill(); g.strokeStyle = '#121736'; g.lineWidth = 3; g.stroke();
      g.fillStyle = '#f4f1ea'; g.beginPath(); g.ellipse(38, 4, 30, 16, -0.9, 0, 7); g.fill(); g.stroke();
      // vott
      g.fillStyle = '#d8432f'; g.beginPath(); g.ellipse(4, -18, 36, 30, -0.3, 0, 7); g.fill(); g.stroke();
      g.beginPath(); g.ellipse(-30, -6, 12, 18, -0.7, 0, 7); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(-6, -30, 14, 7, -0.4, 0, 7); g.fill();
      // snøballen (ny ball vokser fram etter hvert kast)
      if (sw <= 0.2) {
        const br = 24 * (1 - rl * .8);
        const gr = g.createRadialGradient(-6, -58, 2, 0, -50, br); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#c9d8ee');
        g.fillStyle = gr; g.beginPath(); g.arc(0, -50, br, 0, 7); g.fill(); g.strokeStyle = '#8ea6c4'; g.lineWidth = 2; g.stroke();
        if (c > .85) { g.strokeStyle = `rgba(255,207,46,${(c - .85) * 6})`; g.lineWidth = 5; g.beginPath(); g.arc(0, -50, br + 6, 0, 7); g.stroke(); }
      }
      g.restore();
    }
  };
})();
