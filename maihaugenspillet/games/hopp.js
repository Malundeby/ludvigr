// OL-parken: skihopp. Trykk fort for fart i tilløpet, trykk på kanten for å hoppe, hold fingeren for å sveve, og slipp før du lander.
// Tre hopp. Det lengste hoppet (i meter) er resultatet.
(() => {
  const K = '#1b1b2f', M = 22, KX = 1100, KY = 0, LEN = 3500, DROP = 1330;
  const smooth = u => u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u);
  // tilløpet flater ut mot hoppkanten, og unnarennet følger bakken nedover
  const inY = x => { const u = Math.max(0, (KX - x) / KX); return KY - 560 * Math.pow(u, 1.7) - u * 40; };
  const landY = x => KY + 62 + DROP * smooth((x - KX + 120) / LEN);
  const groundY = x => x < KX ? inY(x) : landY(x);
  MG.games.hopp = {
    title: 'Skihopp', snow: true, noAutoFx: true,
    init(api) {
      this.t = 0; this.nr = 0; this.lens = []; this.got = 0; this.best = 0; this.flags = []; this.state = 'intro'; this.cam = { x: 0, y: -600 }; this.s = .62; this.trees = [];
      for (let i = 0; i < 46; i++) this.trees.push({ x: -300 + i * 130 + Math.random() * 60, k: Math.random(), s: .45 + Math.random() * .4 });
      this.reset();
      api.dialog('<div class="row2 sayrow"><h3>SKIHOPP ⛷️</h3></div><p>1. TRYKK FORT FOR FART!<br>2. TRYKK PÅ KANTEN FOR Å HOPPE!<br>3. HOLD FINGEREN FOR Å SVEVE.<br>4. SLIPP FØR DU LANDER!</p>', [['START', 1]], { sayText: 'Skihopp! Trykk fort for å få fart. Trykk på kanten for å hoppe. Hold fingeren nede for å sveve, og slipp før du lander. Du har tre hopp.' }).then(() => { this.state = 'inn'; });
    },
    reset() { this.x = 60; this.y = inY(60); this.v = 150; this.vx = 0; this.vy = 0; this.rot = 0; this.hold = false; this.glide = 1; this.jumped = 0; this.taps = 0; this.msg = null; this.wait = 0; this.tumble = 0; this.stars = []; for (let i = 0; i < 12; i++) { const x = KX + 420 + i * 210; this.stars.push({ x, y: landY(x) - 190 - Math.sin(i / 11 * Math.PI) * 330, got: 0 }); } },
    down() {
      this.hold = true; const a = this.api;
      if (this.state === 'inn') {
        if (this.x > KX - 330) this.kick(1 - Math.abs(KX - 40 - this.x) / 330);
        else { this.v += 34; this.taps++; a.sfx('puff'); const [sx, sy] = this.scr(this.x - 30, this.y); a.fx.burst(sx, sy, { kind: 'puff', n: 4, speed: 130, dir: Math.PI }); }
      }
    },
    up() { this.hold = false; },
    key(k, d) { if (k === ' ' || k === 'ArrowUp' || k === 'Enter') { if (d && !this.hold) this.down(); else if (!d) this.up(); } },
    kick(q) {
      if (this.jumped) return; this.jumped = 1; this.state = 'luft'; this.q = Math.max(0, q); this.y = KY - 4; this.x = Math.max(this.x, KX - 10); this.vx = 520 + Math.min(290, this.v * .37); this.vy = -90 - 260 * this.q; this.air = 0;
      this.api.sfx('boing'); this.api.sfx('whoosh'); this.flash(this.q > .75 ? 'PERFEKT HOPP!' : this.q > .35 ? 'BRA HOPP!' : 'HOPP!', '#7ee081');
    },
    flash(txt, col) { this.msg = { txt, col, t: 1.3 }; },
    scr(x, y) { return [(x - this.cam.x) * this.s + 420, (y - this.cam.y) * this.s + 430]; },
    update(dt) {
      this.t += dt; const a = this.api; if (this.msg && (this.msg.t -= dt) <= 0) this.msg = null;
      if (this.state === 'inn') {
        const near = this.x > KX - 330, ts = near ? .42 : 1; // sakte film ved kanten, så man rekker å trykke
        const sl = (inY(this.x + 10) - inY(this.x)) / 10; this.v = Math.min(780, this.v + (sl * 560 - this.v * .05) * dt * ts); this.x += this.v * dt * ts * .9; this.y = inY(this.x); this.rot = Math.atan(sl);
        if (this.x >= KX) this.kick(.1);
      } else if (this.state === 'luft') {
        this.air += dt; const gl = this.hold && this.glide > 0; if (gl) this.glide = Math.max(0, this.glide - dt / 1.9);
        this.vy += (gl ? 330 : 660) * dt; if (gl && this.vy > 380) this.vy += (380 - this.vy) * dt * 2; this.x += this.vx * dt; this.y += this.vy * dt;
        const want = gl ? .12 : Math.min(.75, Math.atan2(this.vy, this.vx) * .9); this.rot += (want - this.rot) * Math.min(1, dt * 6);
        for (const q of this.stars) if (!q.got && Math.hypot(q.x - this.x, q.y - this.y + 30) < 85) { q.got = 1; this.got++; a.sfx('ding', this.got % 6); const [sx, sy] = this.scr(q.x, q.y); a.fx.burst(sx, sy, { kind: 'star', n: 9, speed: 240 }); }
        if (this.y >= landY(this.x)) this.land(gl);
      } else if (this.state === 'ut') {
        this.vx = Math.max(0, this.vx - (this.x > KX + LEN - 250 ? 520 : 130) * dt); this.x += this.vx * dt; this.y = landY(this.x); const sl = (landY(this.x + 10) - this.y) / 10; this.rot = Math.atan(sl) + (this.tumble > 0 ? this.tumble * 9 : 0); this.tumble = Math.max(0, this.tumble - dt); this.wait += dt;
        if (Math.random() < dt * 24 && this.vx > 60) { const [sx, sy] = this.scr(this.x - 40, this.y); a.fx.burst(sx, sy, { kind: 'puff', n: 2, speed: 100, dir: Math.PI + .5 }); }
        if (this.wait > 2.3) this.next();
      }
      const tx = this.x + (this.state === 'luft' ? 210 : 150), ty = this.y + 40, k = 1 - Math.exp(-dt * 6); this.cam.x += (tx - this.cam.x) * k; this.cam.y += (ty - this.cam.y) * k;
    },
    land(held) {
      const a = this.api, m = Math.max(1, Math.round((this.x - KX) / M)); this.y = landY(this.x); this.state = 'ut'; this.wait = 0; this.lens.push(m); this.best = Math.max(this.best, m); this.flags.push({ x: this.x, m });
      const [sx, sy] = this.scr(this.x, this.y); a.fx.burst(sx, sy, { kind: 'puff', n: 22, speed: 320, up: 120 });
      if (held) { this.tumble = .7; a.sfx('crash'); this.flash(`BOMS! ${m} METER!`, '#ffcf2e'); } else { a.sfx('win'); this.got += 2; this.flash(`NYDELIG! ${m} METER!`, '#7ee081'); a.fx.burst(sx, sy - 60, { kind: 'confetti', n: 26, speed: 380 }); }
      a.say(`${m} meter!`);
    },
    next() {
      this.nr++; if (this.nr < 3) { this.reset(); this.state = 'inn'; this.cam = { x: 150, y: this.y }; this.api.sfx('tick'); return; }
      this.state = 'ferdig'; const b = this.best, coins = Math.round(b / 14) + Math.min(8, Math.floor(this.got / 4));
      this.api.finish({ stars: b >= 95 ? 3 : b >= 65 ? 2 : 1, coins, score: b, text: `HOPPENE DINE: ${this.lens.join(' M, ')} M<br>LENGST: ${b} METER!<br>DU TJENTE ${coins} KR.`, sayText: `Det lengste hoppet ditt var ${b} meter!` });
    },
    skier(g, x, y, rot, pose, s) {
      const t = this.t, D = this.api.D; g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.lineJoin = g.lineCap = 'round';
      const ln = (pts, w, c) => { g.strokeStyle = K; g.lineWidth = w + 7; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.stroke(); g.strokeStyle = c; g.lineWidth = w; g.stroke(); };
      ln([[-62, -4], [66, -4], [82, -16]], 5, '#ffcf2e');
      // sv: svever framover, hk: sitter på huk, st: står
      const P = pose === 'sv' ? { hip: [2, -40], sh: [52, -74], hd: [78, -92], arm: [16, -60] } : pose === 'hk' ? { hip: [-20, -32], sh: [14, -52], hd: [36, -68], arm: [-22, -50] } : { hip: [-4, -46], sh: [4, -84], hd: [8, -114], arm: [38, -84] };
      ln([[0, -8], [pose === 'hk' ? 16 : 6, -26], P.hip], 11, '#4a4f5c'); ln([P.hip, P.sh], 30, '#b3242a'); ln([P.sh, P.arm], 10, '#8c1c22'); D.circ(P.arm[0], P.arm[1], 8, '#d8432f', K, 3);
      if (pose === 'st') { ln([P.sh, [-32, -86]], 10, '#8c1c22'); D.circ(-32, -86, 8, '#d8432f', K, 3); }
      const [hx, hy] = P.hd; D.circ(hx, hy, 20, '#f6c49c', K, 4); g.fillStyle = '#f4f1ea'; g.strokeStyle = K; g.lineWidth = 3; g.beginPath(); g.moveTo(hx - 12, hy + 4); g.quadraticCurveTo(hx + 4, hy + 34, hx + 20, hy + 4); g.quadraticCurveTo(hx + 4, hy + 10, hx - 12, hy + 4); g.fill(); g.stroke();
      D.circ(hx + 18, hy, 6, '#f08a72', K, 2.5); g.fillStyle = K; g.beginPath(); g.arc(hx + 9, hy - 5, 3, 0, 7); g.fill();
      const fl = pose === 'st' ? 0 : Math.sin(t * 22) * 6; g.fillStyle = '#d8432f'; g.lineWidth = 4; g.beginPath(); g.moveTo(hx + 18, hy - 10); g.quadraticCurveTo(hx + 2, hy - 34, hx - 20, hy - 26); g.lineTo(hx - 52, hy - 22 + fl); g.lineTo(hx - 20, hy - 4); g.closePath(); g.fill(); g.stroke(); D.circ(hx - 54, hy - 22 + fl, 7, '#fff', K, 3);
      g.strokeStyle = '#f4f1ea'; g.lineWidth = 8; g.beginPath(); g.moveTo(hx - 18, hy - 8); g.lineTo(hx + 18, hy - 12); g.stroke(); g.restore();
    },
    draw(g) {
      const D = this.api.D, t = this.t, s = this.s, S = (x, y) => this.scr(x, y);
      D.sky(0, 0, 1200, 800, { top: '#5f93d8', bottom: '#f3dfe6', n: 3 }); const mx = -(this.cam.x * .05) % 1200; D.mountains(260 - this.cam.y * .03, 420, ['#b9cbe6', '#93abd0', '#6e8ab8'], 7);
      { const gr = g.createLinearGradient(0, 560, 0, 800); gr.addColorStop(0, 'rgba(214,226,245,0)'); gr.addColorStop(.35, '#d3e0f4'); gr.addColorStop(1, '#b7c9e8'); g.fillStyle = gr; g.fillRect(0, 540, 1200, 260); }
      g.save();
      // trær bak
      for (const q of this.trees) { const x = q.x * 1.02, [sx, sy] = S(x, groundY(Math.max(KX + 60, x)) - 30 - q.k * 60); if (sx < -120 || sx > 1320 || x < KX + 200) continue; D.img(D.tex('hgran', 120, 190, c => { for (let i = 0; i < 5; i++) { const y = 30 + i * 32, w = 18 + i * 10; c.fillStyle = i % 2 ? '#2c6146' : '#357153'; c.beginPath(); c.moveTo(60, y - 30); c.lineTo(60 - w, y + 22); c.quadraticCurveTo(60, y + 32, 60 + w, y + 22); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(60, y - 30); c.lineTo(60 - w * .6, y + 2); c.quadraticCurveTo(60 - w * .2, y - 4, 60, y + 6); c.quadraticCurveTo(60 + w * .2, y - 4, 60 + w * .6, y + 2); c.fill(); } }), sx - 60 * q.s, sy - 180 * q.s, 120 * q.s, 190 * q.s); }
      // bakken
      const line = (x0, x1, f) => { for (let x = x0; x <= x1; x += 40) g.lineTo(...S(x, f(x))); g.lineTo(...S(x1, f(x1))); };
      g.beginPath(); g.moveTo(...S(KX - 130, 1400 + KY)); line(KX - 130, KX + LEN + 2400, landY); g.lineTo(...S(KX + LEN + 2400, 3400)); g.lineTo(...S(KX - 130, 3400)); g.closePath(); const gr = g.createLinearGradient(0, 200, 0, 800); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#c3d3ee'); g.fillStyle = gr; g.fill(); g.strokeStyle = '#a3b8dc'; g.lineWidth = 5; g.beginPath(); line(KX - 130, KX + LEN + 2400, landY); g.stroke();
      // streker for hver tiende meter
      for (let m = 20; m <= 150; m += 10) { const x = KX + m * M, [sx, sy] = S(x, landY(x)); if (sx < -60 || sx > 1260) continue; const big = m % 50 === 0; g.strokeStyle = m >= 100 ? '#e0453a' : m >= 60 ? '#2f6fd6' : '#3e9a41'; g.lineWidth = big ? 9 : 5; g.beginPath(); g.moveTo(sx, sy + 2); g.lineTo(sx - 14, sy + 34); g.stroke(); D.text(String(m), sx - 18, sy + 54, big ? 32 : 22, '#5b6f95'); }
      // hoppet: stillas og tilløp
      const topP = S(-60, inY(-60)), kp = S(KX, KY); g.strokeStyle = '#7a5230'; g.lineWidth = 9; for (let x = 60; x < KX; x += 170) { const [ax, ay] = S(x, inY(x)); if (ax < -200 || ax > 1400) continue; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax, ay + 900); g.moveTo(ax, ay + 90); g.lineTo(ax + 170 * s, ay + 260); g.stroke(); }
      g.beginPath(); g.moveTo(...topP); line(-60, KX, inY); g.lineTo(kp[0], kp[1] + 34); for (let x = KX; x >= -60; x -= 40) { const p = S(x, inY(x)); g.lineTo(p[0], p[1] + 34); } g.closePath(); g.fillStyle = '#a8322a'; g.fill(); g.strokeStyle = K; g.lineWidth = 4; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 9; g.beginPath(); line(-60, KX, inY); g.stroke();
      { const z0 = S(KX - 330, 0), on = this.state === 'inn' && this.x > KX - 330; g.strokeStyle = on ? (Math.sin(t * 24) > 0 ? '#7ee081' : '#fff') : '#7ee081'; g.lineWidth = 14; g.beginPath(); line(KX - 330, KX, inY); g.stroke(); }
      g.restore();
      for (const f of this.flags) { const [sx, sy] = S(f.x, landY(f.x)); if (sx > -60 && sx < 1260) { g.strokeStyle = K; g.lineWidth = 5; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx, sy - 70); g.stroke(); D.rr(sx, sy - 72, 64, 32, 5, '#ffcf2e', K, 3); D.text(f.m + 'M', sx + 32, sy - 55, 20); } }
      if (this.state !== 'ut') for (const q of this.stars) if (!q.got) { const [sx, sy] = S(q.x, q.y); if (sx < -40 || sx > 1240) continue; g.fillStyle = '#ffcf2e'; g.strokeStyle = '#a07c1c'; g.lineWidth = 3; JUL.draw.star(g, sx, sy, 19 + Math.sin(t * 5 + q.x) * 2, true); }
      const [px, py] = S(this.x, this.y), pose = this.state === 'inn' ? 'hk' : this.state === 'luft' ? (this.hold && this.glide > 0 ? 'sv' : 'st') : this.tumble > 0 ? 'hk' : 'st';
      if (this.state === 'luft') { const [gx, gy] = S(this.x, landY(this.x)); D.shadow(gx, gy + 4, 50, 8, .2); if (this.hold && this.glide > 0) { g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 4; for (let i = 0; i < 4; i++) { const o = (t * 900 + i * 90) % 260; g.beginPath(); g.moveTo(px - 60 - o, py - 70 + i * 24); g.lineTo(px - 110 - o, py - 70 + i * 24); g.stroke(); } } }
      this.skier(g, px, py, this.rot, pose, .95);
      // tekst og målere
      D.label(`HOPP ${Math.min(3, this.nr + 1)} AV 3`, 140, 44, 28, '#121736', '#fff'); D.label(`⭐ ${this.got}`, 320, 44, 28, '#121736', '#ffcf2e'); if (this.best) D.label(`LENGST ${this.best} M`, 1040, 44, 28, '#ffcf2e', '#121736');
      if (this.state === 'inn') { const near = this.x > KX - 330; D.label(near ? 'HOPP NÅ!' : 'TRYKK FORT!', 600, 150 + Math.sin(t * 14) * 6, near ? 78 : 50, near ? '#3e9a41' : '#e0457b'); D.rr(420, 720, 360, 34, 17, 'rgba(18,23,54,.8)'); D.rr(425, 725, 350 * Math.min(1, this.v / 780), 24, 12, '#ffcf2e'); D.text('FART', 600, 738, 20, '#fff'); }
      if (this.state === 'luft') { D.text(`${Math.max(0, Math.round((this.x - KX) / M))} M`, 600, 110, 84, '#fff'); D.rr(420, 720, 360, 34, 17, 'rgba(18,23,54,.8)'); D.rr(425, 725, Math.max(1, 350 * this.glide), 24, 12, '#8fd3ff'); const close = landY(this.x) - this.y < 150 && this.vy > 0; D.label(close ? 'SLIPP!' : this.hold ? 'SVEV!' : 'HOLD FINGEREN!', 600, 680, close ? 54 : 34, close ? '#e0453a' : '#2f6fd6'); }
      if (this.msg) D.label(this.msg.txt, 600, 230, 54, this.msg.col, '#121736');
      D.vignette(.2);
    }
  };
})();
