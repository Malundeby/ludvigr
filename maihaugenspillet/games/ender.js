// Nordre tjernet: mat endene. Regn ut hvor mange brødbiter du trenger, og gi hver and akkurat så mye den vil ha.
(() => {
  const ROUNDS = 3, THROW = { x: 600, y: 740 };
  const COLS = ['#f2d16b', '#ffffff', '#c9a36b', '#9fd17a'];

  MG.games.ender = {
    snow: true, title: 'Mat endene',
    init(api) {
      this.t = 0; this.state = 'intro'; this.round = 0; this.misses = 0; this.correct = 0; this.fed = 0;
      this.ducks = []; this.breads = []; this.bag = 0; this.flash = null; this.ripples = []; this.gold = 0; this.fish = null;
      api.dialog('<div class="row2 sayrow"><h3>MAT ENDENE 🦆</h3></div><p>HVER AND VIL HA ET BESTEMT ANTALL BRØDBITER.<br>TRYKK PÅ ANDA FOR Å KASTE BRØD.<br>IKKE GI FOR MYE, DA BLIR DEN METT!<br>GULLANDA MED KRONE GIR 3 KR 👑<br>ER DU TREG, KOMMER GÅSA OG STJELER BRØD. TRYKK PÅ DEN! 🪿</p>',
        [['START', 1]], { sayText: 'Mat endene. Hver and vil ha et bestemt antall brødbiter. Trykk på anda for å kaste brød. Ikke gi for mye, da blir den mett! Gullanda med krone gir tre kroner. Er du treg, kommer en hissig gås og stjeler brød. Trykk på den for å jage den vekk.' })
        .then(() => this.newRound());
    },
    async newRound() {
      if (this.round >= ROUNDS) return this.end();
      const a = this.api, lvl = a.math();
      const n = lvl <= 1 ? 2 : lvl <= 3 ? 3 : 4, top = lvl <= 1 ? 4 : lvl <= 2 ? 6 : lvl <= 3 ? 9 : 12;
      const xs = [250, 480, 720, 950].slice(0, n);
      this.ducks = xs.map((x, i) => ({ x: x + MG.rnd(-30, 30), y: MG.rnd(300, 470), want: MG.ri(1, top), got: 0, col: MG.pick(COLS), ph: MG.rnd(0, 6), vx: MG.rnd(-20, 20), leave: 0, hop: 0, kids: MG.ri(0, 2), gold: false }));
      if (Math.random() < 0.4) { const d = MG.pick(this.ducks); d.gold = true; d.col = '#ffcf2e'; }
      this.state = 'busy';
      const w = this.ducks.map(d => d.want), sum = w.reduce((s, v) => s + v, 0);
      const ok = await a.ask(`ENDENE VIL HA ${w.join(', ').replace(/, (\d+)$/, ' OG $1')} BRØDBITER.<br>HVOR MANGE BITER TRENGER DU?`, sum,
        `Endene vil ha ${w.join(', ').replace(/, (\d+)$/, ' og $1')} brødbiter. Hvor mange biter trenger du til sammen?`, w.map(v => `<span>${v}</span>`).join('<span class="op">+</span>') + '<span class="op">=</span><span class="q">?</span>');
      a.mathResult(ok); if (!ok || !a.firstTry()) this.misses++; if (ok) this.correct++;
      if (this.dead) return;
      this.bag = sum; this.state = 'play'; a.say('Trykk på endene for å kaste brød!');
    },
    down(x, y) {
      if (this.state !== 'play') return;
      this.idle = 0;
      // trykk på gåsa for å jage den vekk
      if (this.goose && !this.goose.leave && Math.hypot(x - this.goose.x, y - this.goose.y) < 90) { this.goose.leave = 1; this.shoo = (this.shoo || 0) + 1; this.api.sfx('good'); this.flash = { txt: 'DU JAGET VEKK GÅSA! 🪿', t: 1.2, good: true }; this.api.say('Hysj! Gåsa svømte vekk.'); return; }
      let best = null, bd = 90;
      for (const d of this.ducks) if (!d.leave) { const dd = Math.hypot(x - d.x, y - d.y); if (dd < bd) { bd = dd; best = d; } }
      if (!best) return;
      if (best.got >= best.want) { this.misses++; this.api.sfx('bad'); this.flash = { txt: 'DEN ER METT!', t: 1.2 }; this.api.say('Den anda er mett!'); best.hop = 0.4; return; }
      if (this.bag <= 0) return;
      this.bag--; this.api.sfx('pop');
      this.breads.push({ d: best, t: 0, x0: THROW.x, y0: THROW.y });
    },
    update(dt) {
      this.t += dt;
      if (this.flash) { this.flash.t -= dt; if (this.flash.t <= 0) this.flash = null; }
      this.ripples = this.ripples.filter(r => (r.t += dt) < 1);
      if (!this.fish && Math.random() < dt * 0.25) this.fish = { x: MG.rnd(200, 1000), y: MG.rnd(250, 520), t: 0 };
      if (this.fish && (this.fish.t += dt) > 1) { this.ripples.push({ x: this.fish.x + 60, y: this.fish.y, t: 0 }); this.fish = null; }
      // den hissige gåsa: kommer når man er treg, og stjeler en brødbit hvis den når fram
      if (this.state === 'play') {
        this.idle = (this.idle || 0) + dt;
        if (!this.goose && this.idle > 6 - this.api.level() && this.bag > 0) { const side = Math.random() < 0.5 ? -1 : 1; this.goose = { x: side < 0 ? -80 : 1280, y: 600, dir: -side, t: 0, leave: 0 }; this.api.sfx('bad'); this.api.say('Å nei, der kommer gåsa!'); }
      }
      if (this.goose) {
        const G = this.goose; G.t += dt;
        if (G.leave) { G.x -= G.dir * 380 * dt; if (G.x < -150 || G.x > 1350) this.goose = null; }
        else {
          G.x += G.dir * 120 * dt;
          if (Math.abs(G.x - THROW.x) < 40) { if (this.bag > 0) { this.bag--; this.stolen = (this.stolen || 0) + 1; this.flash = { txt: 'GÅSA STJAL EN BRØDBIT! 🪿', t: 1.4 }; this.api.say('Gåsa stjal en brødbit!'); this.api.sfx('bad'); } G.leave = 1; G.dir = -G.dir; this.idle = 0; }
        }
      }
      for (const d of this.ducks) {
        d.ph += dt * 3; if (d.hop > 0) d.hop -= dt;
        if (d.leave) { d.x += d.leave * 260 * dt; continue; }
        d.x += d.vx * dt; if (d.x < 120 || d.x > 1080) d.vx *= -1;
      }
      this.breads = this.breads.filter(b => {
        b.t += dt / 0.5;
        if (b.t >= 1) {
          b.d.got++; this.api.sfx('splash'); this.ripples.push({ x: b.d.x, y: b.d.y + 10, t: 0 }); b.d.hop = 0.3;
          if (b.d.got === b.d.want) {
            this.fed++; this.api.sfx('good'); this.api.fx.burst(b.d.x, b.d.y - 40, { kind: 'confetti', n: 18, speed: 260, up: 200 });
            if (b.d.gold) { this.gold++; this.api.sfx('coin'); this.flash = { txt: 'GULLANDA GA DEG 3 KR! 🪙', t: 1.6, good: true }; this.api.say('Gullanda er mett! Den ga deg tre kroner.'); }
            else this.api.say(MG.pick(['Mett og glad!', 'Rapp rapp! Takk!', 'Nam nam!']));
          }
          return false;
        }
        return true;
      });
      if (this.state === 'play' && !this.breads.length) {
        const hungry = this.ducks.filter(d => d.got < d.want);
        if (!hungry.length) {
          this.state = 'busy'; this.round++;
          this.ducks.forEach((d, i) => d.leave = i % 2 ? 1 : -1);
          setTimeout(() => { if (!this.dead) this.newRound(); }, 1600);
        } else if (this.bag <= 0) {
          // brød ble kastet bort på en mett and: få litt ekstra så runden kan bli ferdig
          this.bag = hungry.reduce((s, d) => s + d.want - d.got, 0);
          this.flash = { txt: 'DU FIKK LITT EKSTRA BRØD', t: 1.6 };
        }
      }
    },
    end() {
      this.state = 'done';
      const coins = ROUNDS * 3 + this.correct * 2 + this.gold * 3 + (this.shoo || 0);
      this.api.finish({ stars: MG.starsFor(this.misses), coins, score: Math.max(0, this.fed - this.misses), text: `DU MATET ${this.fed} ENDER!<br>DU TJENTE ${coins} KR.` });
    },
    duck(g, d) {
      const D = this.api.D, y = d.y + Math.sin(d.ph) * 4 - (d.hop > 0 ? Math.sin(d.hop / 0.4 * Math.PI) * 20 : 0), x = d.x, dir = d.leave || (d.vx >= 0 ? 1 : -1);
      const dark = D.shadeCol(d.col, -0.28), light = D.shadeCol(d.col, 0.35);
      // kjølvann bak anda
      if (!d.leave) { g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - dir * 50, d.y + 30); g.quadraticCurveTo(x - dir * 90, d.y + 26, x - dir * 130, d.y + 40 + Math.sin(d.ph) * 3); g.moveTo(x - dir * 50, d.y + 38); g.quadraticCurveTo(x - dir * 90, d.y + 44, x - dir * 130, d.y + 52); g.stroke(); }
      g.save(); g.translate(x, y); g.scale(dir, 1);
      g.fillStyle = 'rgba(10,50,90,.25)'; g.beginPath(); g.ellipse(0, 36, 64, 12, 0, 0, 7); g.fill();
      g.strokeStyle = '#121736'; g.lineWidth = 3;
      // hale
      g.fillStyle = dark; g.beginPath(); g.moveTo(-48, 4); g.lineTo(-74, -14); g.lineTo(-66, 14); g.closePath(); g.fill(); g.stroke();
      // kropp med lys ovenfra
      const bg = g.createLinearGradient(0, -20, 0, 40); bg.addColorStop(0, light); bg.addColorStop(.55, d.col); bg.addColorStop(1, dark);
      g.fillStyle = bg; g.beginPath(); g.ellipse(0, 10, 55, 30, 0, 0, 7); g.fill(); g.stroke();
      // vinge med fjær
      g.fillStyle = dark; g.beginPath(); g.moveTo(-36, 0); g.quadraticCurveTo(0, -14, 26, 6); g.quadraticCurveTo(0, 26, -36, 16); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(-30 + k * 12, 14 - k); g.quadraticCurveTo(-18 + k * 12, 4, -6 + k * 12, 10); g.stroke(); }
      if (!d.gold) { g.fillStyle = '#2f6fd6'; g.beginPath(); g.ellipse(-8, 12, 10, 4, -0.1, 0, 7); g.fill(); }
      // vannkant over kroppen
      g.fillStyle = 'rgba(120,200,240,.55)'; g.beginPath(); g.ellipse(0, 36, 58, 7, 0, 0, Math.PI); g.fill();
      // hals og hode
      g.strokeStyle = '#121736'; g.lineWidth = 3;
      g.fillStyle = d.col; g.beginPath(); g.moveTo(22, -2); g.quadraticCurveTo(30, -20, 30, -30); g.lineTo(48, -30); g.quadraticCurveTo(46, -10, 40, 2); g.closePath(); g.fill();
      const hg = g.createRadialGradient(32, -32, 4, 38, -24, 24); hg.addColorStop(0, light); hg.addColorStop(1, d.col === '#ffffff' ? '#e9e9e9' : d.col === '#9fd17a' ? '#2e7d4f' : d.col);
      g.fillStyle = hg; g.beginPath(); g.arc(38, -24, 22, 0, 7); g.fill(); g.stroke();
      if (d.col === '#9fd17a') { g.fillStyle = '#fff'; g.fillRect(24, -6, 24, 4); }
      // nebb med to deler
      g.fillStyle = '#ff9a2e'; g.beginPath(); g.moveTo(56, -28); g.quadraticCurveTo(76, -28, 82, -20); g.lineTo(56, -19); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#e07010'; g.beginPath(); g.moveTo(56, -19); g.lineTo(80, -19); g.quadraticCurveTo(70, -12, 56, -14); g.closePath(); g.fill(); g.stroke();
      // øye med glans, blunker av og til
      const blink = Math.sin(d.ph * 0.7) > 0.97;
      if (blink) { g.strokeStyle = '#121736'; g.lineWidth = 3; g.beginPath(); g.moveTo(39, -30); g.lineTo(49, -30); g.stroke(); }
      else { D.circ(44, -30, 6, '#fff'); D.circ(45, -30, 4, '#121736'); D.circ(46.5, -31.5, 1.5, '#fff'); }
      if (d.gold) { MG.emo(g, '👑', 38, -52, 30); if (Math.sin(this.t * 5 + d.ph) > .9) this.api.fx.burst(x + (Math.random() - .5) * 80, y - 20, { kind: 'spark', n: 1, speed: 30 }); }
      g.restore();
      // andunger som svømmer etter
      for (let k = 0; k < d.kids; k++) {
        const kx = x - dir * (75 + k * 40), ky = d.y + 18 + Math.sin(d.ph + k + 1) * 3;
        g.fillStyle = 'rgba(10,50,90,.2)'; g.beginPath(); g.ellipse(kx, ky + 12, 20, 5, 0, 0, 7); g.fill();
        const kg = g.createLinearGradient(0, ky - 20, 0, ky + 10); kg.addColorStop(0, '#fff1a8'); kg.addColorStop(1, '#e8b93a');
        g.fillStyle = kg; g.strokeStyle = '#121736'; g.lineWidth = 2;
        g.beginPath(); g.ellipse(kx, ky, 18, 11, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(kx + dir * 14, ky - 12, 9, 0, 7); g.fill(); g.stroke();
        g.fillStyle = '#c9952a'; g.beginPath(); g.ellipse(kx - dir * 3, ky - 1, 8, 4, 0, 0, 7); g.fill();
        g.fillStyle = '#ff8a1e'; g.beginPath(); g.moveTo(kx + dir * 21, ky - 15); g.lineTo(kx + dir * 30, ky - 12); g.lineTo(kx + dir * 21, ky - 9); g.closePath(); g.fill();
        D.circ(kx + dir * 16, ky - 14, 2, '#121736');
      }
      // boble med hvor mange den vil ha
      const left = d.want - d.got;
      if (!d.leave) {
        if (left > 0) {
          g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.roundRect(x - 31, y - 104, 68, 52, 18); g.fill();
          D.rr(x - 34, y - 110, 68, 52, 18, '#fff', '#121736', 3); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(x - 8, y - 60); g.lineTo(x + 2, y - 46); g.lineTo(x + 10, y - 60); g.fill(); g.strokeStyle = '#121736'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 8, y - 59); g.lineTo(x + 2, y - 46); g.lineTo(x + 10, y - 59); g.stroke();
          MG.emo(g, '🍞', x - 14, y - 84, 22); D.text(String(left), x + 14, y - 84, 30, '#121736');
        } else MG.emo(g, '❤️', x, y - 80 - Math.abs(Math.sin(this.t * 4)) * 8, 40);
      }
    },
    draw(g) {
      const D = this.api.D, t = this.t;
      D.grass(0, 0, 1200, 800, '#86c45e');
      // sivbelte og sandkant rundt tjernet
      g.fillStyle = '#d8c48e'; g.beginPath(); g.ellipse(600, 405, 600, 272, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(120,90,40,.25)'; g.beginPath(); g.ellipse(600, 412, 592, 262, 0, 0, 7); g.fill();
      D.water(20, 150, 1160, 500, { ellipse: true, top: '#7ccdf2', bottom: '#2a76b8', shore: '#9b8150', shoreW: 6 });
      // speiling av trærne i vannet
      g.save(); g.beginPath(); g.ellipse(600, 400, 580, 250, 0, 0, 7); g.clip(); g.fillStyle = 'rgba(30,80,40,.18)'; for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(40 + i * 90, 170, 46, 22, 0, 0, 7); g.fill(); } g.restore();
      // nøkkeroser
      for (const [lx, ly, lr, fl] of [[170, 330, 26, 1], [1030, 300, 30, 0], [1000, 520, 22, 1], [210, 500, 24, 0], [330, 240, 20, 0], [880, 590, 22, 0]]) {
        const by = ly + Math.sin(t + lx) * 2;
        g.fillStyle = 'rgba(0,30,60,.25)'; g.beginPath(); g.ellipse(lx + 3, by + 4, lr, lr * .55, 0, 0, 7); g.fill();
        g.fillStyle = '#4f9a43'; g.beginPath(); g.ellipse(lx, by, lr, lr * .55, 0, 0.35, 6.0); g.lineTo(lx, by); g.fill();
        g.strokeStyle = '#3a7a33'; g.lineWidth = 1.5; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(lx, by); g.lineTo(lx + Math.cos(k * 1.2 + .8) * lr * .9, by + Math.sin(k * 1.2 + .8) * lr * .5); g.stroke(); }
        if (fl) { for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#fff' : '#ffd7ea'; g.beginPath(); g.ellipse(lx + Math.cos(k * 1.05) * 6, by - 4 + Math.sin(k * 1.05) * 3, 7, 3.5, k * 1.05, 0, 7); g.fill(); } D.circ(lx, by - 4, 3, '#ffcf2e'); }
      }
      // siv langs kanten
      for (let i = 0; i < 26; i++) {
        const an = Math.PI + 0.25 + i * 0.11 * (i < 13 ? 1 : 1.05), side = i < 13 ? 1 : -1;
        const ang = side > 0 ? 2.5 + i * 0.05 : 0.65 - (i - 13) * 0.05;
        const rx = 600 + Math.cos(ang) * 585, ry = 400 + Math.sin(ang) * 255;
        const sw = Math.sin(t * 1.5 + i) * 4;
        g.strokeStyle = '#5c8f3a'; g.lineWidth = 3; g.lineCap = 'round';
        for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(rx + k * 6, ry); g.quadraticCurveTo(rx + k * 8 + sw / 2, ry - 30, rx + k * 10 + sw, ry - 50 - Math.abs(k) * -8); g.stroke(); }
        g.fillStyle = '#7a4a2a'; g.beginPath(); g.ellipse(rx + sw, ry - 52, 4, 10, 0, 0, 7); g.fill();
        void an;
      }
      // trær bak tjernet
      for (let i = 0; i < 14; i++) D.bush(40 + i * 90, 40 + (i % 3) * 14, 56, i % 2 ? '#3f8a3a' : '#4a9a3f');
      for (const r of this.ripples) { g.strokeStyle = `rgba(255,255,255,${1 - r.t})`; g.lineWidth = 3; g.beginPath(); g.ellipse(r.x, r.y, 20 + r.t * 50, 8 + r.t * 16, 0, 0, 7); g.stroke(); g.lineWidth = 2; g.beginPath(); g.ellipse(r.x, r.y, 8 + r.t * 30, 3 + r.t * 10, 0, 0, 7); g.stroke(); }
      if (this.fish) {
        const f = this.fish, fx = f.x + f.t * 120, fy = f.y - Math.sin(f.t * Math.PI) * 80;
        if (f.t < 0.05 && !f.sp) { f.sp = 1; this.api.fx.burst(f.x, f.y, { kind: 'splash', n: 10, speed: 160, up: 120 }); }
        g.save(); g.translate(fx, fy); g.rotate(-0.8 + f.t * 1.6);
        const fg = g.createLinearGradient(0, -11, 0, 11); fg.addColorStop(0, '#6d8a6a'); fg.addColorStop(1, '#e8e2c8');
        g.fillStyle = fg; g.beginPath(); g.ellipse(0, 0, 26, 11, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-24, 0); g.lineTo(-38, -10); g.lineTo(-38, 10); g.closePath(); g.fill();
        D.circ(16, -3, 2.5, '#121736'); g.restore();
      }
      for (const d of this.ducks) this.duck(g, d);
      if (this.goose) {
        const G = this.goose, D = this.api.D, f = G.leave ? -G.dir : G.dir, bob = Math.sin(this.t * 6) * 3;
        g.save(); g.translate(G.x, G.y + bob); g.scale(f, 1);
        g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(0, 26, 62, 10, 0, 0, 7); g.fill();
        g.strokeStyle = '#121736'; g.lineWidth = 3;
        g.fillStyle = '#9aa0a8'; g.beginPath(); g.ellipse(0, 6, 52, 26, 0, 0, 7); g.fill(); g.stroke();
        g.fillStyle = '#c9ced6'; g.beginPath(); g.ellipse(-6, 0, 30, 14, -0.2, 0, 7); g.fill();
        g.strokeStyle = '#1b1b22'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.moveTo(34, -4); g.quadraticCurveTo(46, -40, 40, -62); g.stroke();
        D.circ(42, -66, 14, '#1b1b22'); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(38, -60, 7, 4, 0.4, 0, 7); g.fill();
        g.fillStyle = '#ff8a1e'; g.strokeStyle = '#121736'; g.lineWidth = 2; g.beginPath(); g.moveTo(52, -70); g.lineTo(76, -64 + (G.leave ? 0 : Math.sin(this.t * 14) * 3)); g.lineTo(52, -60); g.closePath(); g.fill(); g.stroke();
        D.circ(46, -70, 3, '#fff'); D.circ(47, -70, 1.6, '#121736');
        g.restore();
        if (!G.leave) D.label('HONK!', G.x, G.y - 110, 20, '#e0453a');
      }
      for (const b of this.breads) {
        const x = b.x0 + (b.d.x - b.x0) * b.t, y = b.y0 + (b.d.y - b.y0) * b.t - Math.sin(b.t * Math.PI) * 160;
        if (b.t > 0.93 && !b.sp) { b.sp = 1; this.api.fx.burst(b.d.x, b.d.y + 10, { kind: 'splash', n: 8, speed: 140, up: 100 }); this.api.fx.burst(b.d.x, b.d.y, { kind: 'crumb', n: 5, speed: 90 }); }
        g.save(); g.translate(x, y); g.rotate(b.t * 9);
        D.rr(-13, -10, 26, 20, 7, '#c98d45', '#8a5a2a', 2); D.rr(-9, -6, 18, 12, 4, '#f4dcaa'); g.fillStyle = 'rgba(160,110,50,.5)'; g.fillRect(-5, -2, 2, 2); g.fillRect(2, 1, 2, 2);
        g.restore();
      }
      // gutten på bredden med brødpose
      D.boy(THROW.x, THROW.y, 0, 1.2, this.api.shirt, 0);
      g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.roundRect(694, 706, 190, 60, 30); g.fill();
      D.rr(690, 700, 190, 60, 30, 'rgba(18,23,54,.9)'); MG.emo(g, '🍞', 740, 730, 34); D.text(`${this.bag}`, 805, 731, 30, '#fff');
      D.rr(20, 20, 260, 50, 25, 'rgba(18,23,54,.85)'); D.text(`RUNDE ${Math.min(ROUNDS, this.round + 1)} AV ${ROUNDS}`, 150, 46, 24, '#fff');
      if (this.flash) D.label(this.flash.txt, 600, 120, 36, this.flash.good ? '#3e9a41' : '#e0457b');
      else if (this.state === 'play') D.label('TRYKK PÅ ANDA FOR Å KASTE BRØD!', 600, 120, 26);
      D.vignette(.25);
    }
  };
})();
