// Stykkebakken: sekkeløp på 17. mai. Trykk for å hoppe i sekken. Hopper du igjen akkurat når du lander, blir hoppet ekstra langt.
// Fire barn løper mot mål. Det er en liten bekk midt på banen som alle må hoppe over.
(() => {
  const START = 120, GOAL = 1090, LANES = [430, 530, 630, 730], HOP_T = 0.42, HOP = 44, PERFECT = 0.12;
  const NAMES = ['DU', 'ASTRID', 'OLA', 'SIGRID'];
  const COLS = [null, '#e0453a', '#2f6fd6', '#3e9a41'];

  MG.games.sekk = {
    title: 'Sekkeløp',
    init(api) {
      this.t = 0; this.state = 'intro'; this.flash = null; this.count = 0; this.order = [];
      this.kids = LANES.map((y, i) => ({ i, y, x: START, hop: 0, land: 0, ai: i > 0, next: MG.rnd(0.4, 0.7), fin: 0, perfect: 0, col: COLS[i] || api.shirt }));
      this.me = this.kids[0];
      api.dialog('<div class="row2 sayrow"><h3>SEKKELØP 17. MAI 🇳🇴</h3></div><p>TRYKK FOR Å HOPPE I SEKKEN.<br>TRYKK IGJEN AKKURAT NÅR DU LANDER, SÅ BLIR HOPPET EKSTRA LANGT ⭐<br>FØRST I MÅL VINNER!</p>',
        [['PÅ PLASS!', 1]], { sayText: 'Sekkeløp på syttende mai! Trykk for å hoppe i sekken. Trykk igjen akkurat når du lander, så blir hoppet ekstra langt. Først i mål vinner!' })
        .then(() => { this.state = 'count'; this.count = 3; this.api.say('Klar, ferdig, gå!'); });
    },
    down() { this.press(); },
    key(k, d) { if (d && (k === ' ' || k === 'Enter' || k === 'ArrowUp' || k === 'ArrowRight')) this.press(); },
    press() {
      if (this.state !== 'race') return;
      const c = this.me;
      if (c.fin) return;
      if (c.hop > 0) { c.early = true; return; } // trykk i lufta teller ikke
      this.hop(c, !c.early && this.t - c.land < PERFECT);
      c.early = false;
    },
    hop(c, perfect) {
      c.hop = HOP_T; c.from = c.x; c.to = Math.min(GOAL + 40, c.x + (perfect ? HOP * 1.45 : HOP));
      if (!c.ai) {
        this.api.sfx(perfect ? 'good' : 'pop');
        if (perfect) { c.perfect++; this.api.fx.burst(c.x, c.y - 90, { kind: 'star', n: 5, speed: 120 }); }
      }
    },
    update(dt) {
      this.t += dt;
      if (this.flash) { this.flash.t -= dt; if (this.flash.t <= 0) this.flash = null; }
      if (this.state === 'count') {
        const before = Math.ceil(this.count); this.count -= dt;
        if (Math.ceil(this.count) !== before) this.api.sfx(this.count > 0 ? 'tick' : 'win');
        if (this.count <= 0) { this.state = 'race'; this.flash = { txt: 'GÅ! 🏁', t: 0.9 }; }
        return;
      }
      if (this.state !== 'race') return;
      for (const c of this.kids) {
        if (c.hop > 0) {
          c.hop -= dt;
          const u = 1 - Math.max(0, c.hop) / HOP_T; c.x = c.from + (c.to - c.from) * u;
          if (c.hop <= 0) { c.land = this.t; c.x = c.to; if (Math.abs(c.x - 600) < 40 && !c.ai) this.api.sfx('splash'); }
        } else if (c.ai && !c.fin) {
          c.next -= dt;
          if (c.next <= 0) { const good = Math.random() < 0.25 + this.api.level() * 0.08; this.hop(c, good); c.next = MG.rnd(0.12, 0.32) - this.api.level() * 0.03; if (Math.random() < 0.06) { c.next = 0.9; c.fall = 0.9; } }
        }
        if (c.fall > 0) c.fall -= dt;
        if (!c.fin && c.x >= GOAL) {
          c.fin = this.t; this.order.push(c);
          if (!c.ai) { this.api.sfx('win'); this.api.say(this.order.length === 1 ? 'Du vant sekkeløpet!' : `Du kom på ${this.order.length}. plass!`); }
        }
      }
      if (this.me.fin && !this.ended) { this.ended = true; setTimeout(() => { if (!this.dead) this.end(); }, 1400); }
    },
    end() {
      this.state = 'done';
      const place = this.order.indexOf(this.me) + 1, coins = [10, 7, 5, 3][place - 1] || 3;
      this.api.apply({ mat: 15 });
      this.api.finish({ stars: place === 1 ? 3 : place === 2 ? 2 : 1, coins,
        text: `${place === 1 ? 'DU VANT! 🏆' : `DU KOM PÅ ${place}. PLASS!`}<br>${this.me.perfect} PERFEKTE HOPP ⭐<br>DU FÅR ${coins} KR OG EN IS 🍦`,
        sayText: (place === 1 ? 'Du vant sekkeløpet!' : `Du kom på ${place}. plass!`) + ` Du får ${coins} kroner og en is. Hurra for syttende mai!` });
    },
    flag(g, x, y, s) {
      // norsk flagg
      g.save(); g.translate(x, y); g.scale(s, s);
      g.fillStyle = '#ba0c2f'; g.fillRect(0, 0, 44, 32);
      g.fillStyle = '#fff'; g.fillRect(12, 0, 8, 32); g.fillRect(0, 12, 44, 8);
      g.fillStyle = '#00205b'; g.fillRect(14, 0, 4, 32); g.fillRect(0, 14, 44, 4);
      g.restore();
    },
    kid(g, c) {
      const D = this.api.D, u = c.hop > 0 ? 1 - c.hop / HOP_T : 0, jump = Math.sin(u * Math.PI) * 46, squash = c.hop > 0 ? 1 : 1 - Math.max(0, 0.12 - (this.t - c.land)) * 1.6;
      const x = c.x, y = c.y - jump, tilt = c.fall > 0 ? Math.sin(c.fall * 10) * 0.4 : 0;
      D.shadow(x, c.y + 4, 34 - jump * 0.2, 8, 0.25);
      g.save(); g.translate(x, y); g.rotate(tilt); g.scale(0.72, 0.72 * squash);
      // sekken
      const sg = g.createLinearGradient(-30, 0, 30, 0); sg.addColorStop(0, '#d6b27a'); sg.addColorStop(1, '#9a7442');
      g.fillStyle = sg; g.strokeStyle = '#5a3a1a'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(-28, -62); g.lineTo(28, -62); g.quadraticCurveTo(34, -20, 26, 0); g.lineTo(-26, 0); g.quadraticCurveTo(-34, -20, -28, -62); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(90,58,26,.4)'; g.lineWidth = 1.5; for (let k = -18; k <= 18; k += 9) { g.beginPath(); g.moveTo(k, -58); g.lineTo(k, -4); g.stroke(); }
      // kropp, armer og hode
      g.fillStyle = c.col; g.strokeStyle = '#121736'; g.lineWidth = 3; g.beginPath(); g.roundRect(-20, -96, 40, 40, 12); g.fill(); g.stroke();
      g.strokeStyle = '#f2c29b'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(-18, -84); g.lineTo(-26, -62); g.moveTo(18, -84); g.lineTo(26, -62); g.stroke();
      D.circ(0, -114, 20, '#f2c29b', '#121736', 3);
      g.fillStyle = c.ai ? ['#7a4a1e', '#f2d16b', '#2b1a10'][c.i - 1] : '#7a4a1e'; g.beginPath(); g.arc(0, -118, 20, Math.PI * 1.05, Math.PI * 1.95); g.fill();
      D.circ(-7, -114, 2.6, '#121736'); D.circ(7, -114, 2.6, '#121736');
      g.strokeStyle = '#121736'; g.lineWidth = 2; g.beginPath(); g.arc(0, -108, 6, 0.2, Math.PI - 0.2); g.stroke();
      g.restore();
      // liten flagg-sløyfe
      this.flag(g, x + 6, y - 72, 0.24);
      D.label(NAMES[c.i], x - 70, c.y - 30, 16, c.ai ? 'rgba(18,23,54,.75)' : '#ffcf2e', c.ai ? '#fff' : '#121736');
    },
    draw(g) {
      const D = this.api.D, t = this.t;
      D.sky(0, 0, 1200, 340, { n: 3 });
      D.mountains(220, 140, ['#a9c0d8', '#7aa76f'], 17);
      D.grass(0, 330, 1200, 470, '#86c45e');
      // flaggrekke på tvers av himmelen
      g.strokeStyle = '#6b4a2a'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 60); g.quadraticCurveTo(600, 140, 1200, 60); g.stroke();
      for (let i = 0; i < 14; i++) { const fx = 30 + i * 85, fy = 60 + Math.sin(i / 13 * Math.PI) * 40; g.save(); g.translate(fx, fy); g.rotate(Math.sin(t * 2 + i) * 0.08); this.flag(g, -11, 0, 0.5); g.restore(); }
      // publikum med flagg
      for (let i = 0; i < 16; i++) { const px = 40 + i * 74, py = 352 + (i % 2) * 8, wave = Math.sin(t * 5 + i) * 0.4; D.circ(px, py - 22, 13, '#f2c29b', '#121736', 2); g.fillStyle = ['#e0453a', '#2f6fd6', '#ffcf2e', '#3e9a41'][i % 4]; g.fillRect(px - 12, py - 10, 24, 22); g.save(); g.translate(px + 14, py - 26); g.rotate(wave); g.fillStyle = '#6b4a2a'; g.fillRect(0, -30, 2, 30); this.flag(g, 2, -30, 0.35); g.restore(); }
      // baner
      for (let i = 0; i <= LANES.length; i++) { g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(START - 40, LANES[0] - 50 + i * 100, GOAL - START + 120, 4); }
      // bekken midt på banen
      const bk = g.createLinearGradient(560, 0, 640, 0); bk.addColorStop(0, '#3f8fd0'); bk.addColorStop(.5, '#8fd3ff'); bk.addColorStop(1, '#3f8fd0');
      g.fillStyle = bk; g.beginPath(); g.moveTo(575, 380); g.quadraticCurveTo(560, 580, 590, 800); g.lineTo(640, 800); g.quadraticCurveTo(615, 580, 628, 380); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2; for (let k = 0; k < 6; k++) { const yy = 400 + ((t * 60 + k * 70) % 400); g.beginPath(); g.moveTo(588, yy); g.lineTo(604, yy + 10); g.stroke(); }
      // start og mål
      g.fillStyle = '#fff'; g.fillRect(START - 6, LANES[0] - 50, 6, 400);
      for (let k = 0; k < 20; k++) { g.fillStyle = k % 2 ? '#121736' : '#fff'; g.fillRect(GOAL, LANES[0] - 50 + k * 20, 14, 20); g.fillStyle = k % 2 ? '#fff' : '#121736'; g.fillRect(GOAL + 14, LANES[0] - 50 + k * 20, 14, 20); }
      D.label('MÅL', GOAL + 14, LANES[0] - 70, 22, '#121736');
      // barna, de bakerste først
      for (const c of this.kids) this.kid(g, c);
      // hopperytme for meg: en ring som viser når du lander
      if (this.state === 'race' && !this.me.fin) {
        const c = this.me, ok = c.hop <= 0 && this.t - c.land < PERFECT;
        D.label(ok ? 'NÅ! ⭐' : c.hop > 0 ? '...' : 'TRYKK!', 600, 780, 24, ok ? '#ffcf2e' : 'rgba(18,23,54,.85)', ok ? '#121736' : '#fff');
      }
      if (this.state === 'count') D.label(this.count > 0 ? String(Math.ceil(this.count)) : 'GÅ!', 600, 250, 90, '#e0453a');
      if (this.flash) D.label(this.flash.txt, 600, 250, 50, '#3e9a41');
      D.vignette(.18);
    }
  };
})();
