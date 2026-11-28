// Nordre tjernet: mat endene. Regn ut hvor mange brødbiter du trenger, og gi hver and akkurat så mye den vil ha.
(() => {
  const ROUNDS = 3, THROW = { x: 600, y: 740 };
  const COLS = ['#f2d16b', '#ffffff', '#c9a36b', '#9fd17a'];

  MG.games.ender = {
    title: 'Mat endene',
    init(api) {
      this.t = 0; this.state = 'intro'; this.round = 0; this.misses = 0; this.correct = 0; this.fed = 0;
      this.ducks = []; this.breads = []; this.bag = 0; this.flash = null; this.ripples = []; this.gold = 0; this.fish = null;
      api.dialog('<div class="row2 sayrow"><h3>MAT ENDENE 🦆</h3></div><p>HVER AND VIL HA ET BESTEMT ANTALL BRØDBITER.<br>TRYKK PÅ ANDA FOR Å KASTE BRØD.<br>IKKE GI FOR MYE, DA BLIR DEN METT!<br>GULLANDA MED KRONE GIR 3 KR 👑</p>',
        [['START', 1]], { sayText: 'Mat endene. Hver and vil ha et bestemt antall brødbiter. Trykk på anda for å kaste brød. Ikke gi for mye, da blir den mett! Gullanda med krone gir tre kroner.' })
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
            this.fed++; this.api.sfx('good');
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
      const coins = ROUNDS * 3 + this.correct * 2 + this.gold * 3;
      this.api.finish({ stars: MG.starsFor(this.misses), coins, text: `DU MATET ${this.fed} ENDER!<br>DU TJENTE ${coins} KR.` });
    },
    duck(g, d) {
      const D = this.api.D, y = d.y + Math.sin(d.ph) * 4 - (d.hop > 0 ? Math.sin(d.hop / 0.4 * Math.PI) * 20 : 0), x = d.x, dir = d.leave || (d.vx >= 0 ? 1 : -1);
      g.save(); g.translate(x, y); g.scale(dir, 1);
      g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.ellipse(0, 34, 60, 12, 0, 0, 7); g.fill();
      g.fillStyle = d.col; g.strokeStyle = '#121736'; g.lineWidth = 3;
      g.beginPath(); g.ellipse(0, 10, 55, 30, 0, 0, 7); g.fill(); g.stroke();
      g.beginPath(); g.arc(38, -24, 22, 0, 7); g.fill(); g.stroke();
      g.fillStyle = '#ff8a1e'; g.beginPath(); g.moveTo(56, -26); g.lineTo(80, -20); g.lineTo(56, -14); g.closePath(); g.fill(); g.stroke();
      D.circ(44, -30, 4, '#121736');
      if (d.gold) MG.emo(g, '👑', 38, -52, 30);
      g.restore();
      // andunger som svømmer etter
      for (let k = 0; k < d.kids; k++) {
        const kx = x - dir * (75 + k * 40), ky = d.y + 18 + Math.sin(d.ph + k + 1) * 3;
        g.fillStyle = '#f2d16b'; g.strokeStyle = '#121736'; g.lineWidth = 2;
        g.beginPath(); g.ellipse(kx, ky, 18, 11, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(kx + dir * 14, ky - 12, 9, 0, 7); g.fill(); g.stroke();
        g.fillStyle = '#ff8a1e'; g.fillRect(kx + dir * 21 - (dir < 0 ? 8 : 0), ky - 13, 8, 4);
      }
      // boble med hvor mange den vil ha
      const left = d.want - d.got;
      if (!d.leave) {
        if (left > 0) { D.rr(x - 34, y - 110, 68, 52, 18, '#fff', '#121736', 3); D.text(String(left), x, y - 84, 32, '#121736'); }
        else MG.emo(g, '❤️', x, y - 80, 40);
      }
    },
    draw(g) {
      const D = this.api.D;
      g.fillStyle = '#86c45e'; g.fillRect(0, 0, 1200, 800);
      g.fillStyle = '#3f8a3a'; for (let i = 0; i < 14; i++) { g.beginPath(); g.arc(40 + i * 90, 60 + (i % 3) * 14, 50, 0, 7); g.fill(); }
      g.fillStyle = '#5fb7e6'; g.beginPath(); g.ellipse(600, 400, 580, 250, 0, 0, 7); g.fill();
      g.strokeStyle = '#3b8ec2'; g.lineWidth = 6; g.stroke();
      for (const r of this.ripples) { g.strokeStyle = `rgba(255,255,255,${1 - r.t})`; g.lineWidth = 3; g.beginPath(); g.ellipse(r.x, r.y, 20 + r.t * 50, 8 + r.t * 16, 0, 0, 7); g.stroke(); }
      if (this.fish) { const f = this.fish, fx = f.x + f.t * 120, fy = f.y - Math.sin(f.t * Math.PI) * 80; g.save(); g.translate(fx, fy); g.rotate(-0.8 + f.t * 1.6); g.fillStyle = '#8a7a6a'; g.beginPath(); g.ellipse(0, 0, 26, 11, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(-24, 0); g.lineTo(-38, -10); g.lineTo(-38, 10); g.closePath(); g.fill(); g.restore(); }
      for (const d of this.ducks) this.duck(g, d);
      for (const b of this.breads) {
        const x = b.x0 + (b.d.x - b.x0) * b.t, y = b.y0 + (b.d.y - b.y0) * b.t - Math.sin(b.t * Math.PI) * 160;
        D.rr(x - 12, y - 9, 24, 18, 6, '#e0bd84', '#a07c4a', 2);
      }
      // gutten på bredden med brødpose
      D.boy(THROW.x, THROW.y, 0, 1.2, this.api.shirt, 0);
      D.rr(690, 700, 190, 60, 30, 'rgba(18,23,54,.85)'); D.text(`🍞 ${this.bag}`, 785, 731, 28, '#fff');
      D.rr(20, 20, 260, 50, 25, 'rgba(18,23,54,.85)'); D.text(`RUNDE ${Math.min(ROUNDS, this.round + 1)} AV ${ROUNDS}`, 150, 46, 24, '#fff');
      if (this.flash) D.label(this.flash.txt, 600, 120, 36, this.flash.good ? '#3e9a41' : '#e0457b');
      else if (this.state === 'play') D.label('TRYKK PÅ ANDA FOR Å KASTE BRØD!', 600, 120, 26);
    }
  };
})();
