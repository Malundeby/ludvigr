// Billettluka ved Besøkssenteret: selg billetter til køen. Pengene er dine.
(() => {
  const T = {
    v: { name: 'VOKSEN', many: 'VOKSNE', em: '🧑', price: 20 },
    b: { name: 'BARN', many: 'BARN', em: '🧒', price: 10 },
    h: { name: 'HONNØR', many: 'HONNØR', em: '👴', price: 15 },
    s: { name: 'BARN UNDER 3', many: 'BARN UNDER 3', em: '👶', price: 0 }
  };
  const WIN_X = 330, QY = 600;
  const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
  const CLOTH = ['#e0453a', '#2f6fd6', '#3e9a41', '#8e4fd6', '#ff8a1e', '#e0457b', '#2b9aa0', '#a77a4a'];
  const HAIR = ['#7a4a1e', '#f2d16b', '#2b1a10', '#b5523b'];

  MG.games.billett = {
    snow: true, title: 'Billettluka',
    pauseOnDialog: false,
    init(api) {
      this.t = 0; this.queue = []; this.gone = []; this.served = 0; this.misses = 0; this.people = 0; this.earned = 0; this.flash = null;
      this.total = 8 + Math.min(8, Math.max(0, api.opts.extra || 0)); this.spawned = 0; this.nextIn = 0.5; this.state = 'intro';
      api.dialog(`<div class="row2 sayrow"><h3>BILLETTLUKA 🎟️</h3></div>
        <div class="vis" style="font-size:26px"><span>🧑 20</span><span>🧒 10</span><span>👴 15</span><span>👶 0</span></div>
        <p>GI HVER PERSON RIKTIG BILLETT.<br>PENGENE ER DINE 🪙</p>`, [['ÅPNE LUKA', 1]],
        { sayText: 'Billettluka. Voksen koster 20 kroner, barn 10, honnør 15, og barn under tre år går gratis. Gi hver person riktig billett. Pengene er dine.' })
        .then(() => { this.state = 'open'; this.loop(); });
    },
    // trykk på en rad i prislista for å gi den billetten
    down(x, y) {
      if (!this.pick || x < 800 || x > 1140) return;
      const i = Math.floor((y - 146) / 58); if (i < 0 || i > 3) return;
      this.pick(['v', 'b', 'h', 's'][i]);
    },
    makeGroup() {
      const lvl = this.api.math(), m = [];
      const n = lvl <= 1 ? 1 + Math.floor(Math.random() * 2) : lvl <= 2 ? 2 + Math.floor(Math.random() * 2) : 2 + Math.floor(Math.random() * 3);
      if (lvl <= 1) { const k = pick(['v', 'b']); for (let i = 0; i < n; i++) m.push(k); }
      else { m.push(pick(['v', 'v', 'h'])); for (let i = 1; i < n; i++) m.push(pick(lvl >= 3 ? ['v', 'b', 'b', 'h', 's'] : ['v', 'b', 'b'])); }
      m.sort((a, b) => 'vhbs'.indexOf(a) - 'vhbs'.indexOf(b));
      return { m, x: 1300, cl: m.map(() => pick(CLOTH)), hr: m.map(() => pick(HAIR)) };
    },
    async loop() {
      const a = this.api;
      while (this.spawned < this.total || this.queue.length) {
        const g = this.queue[0];
        if (!g || g.x > WIN_X + 40) { await new Promise(r => setTimeout(r, 120)); if (this.dead) return; continue; }
        this.cur = g;
        // velg riktig billett for hver person i gruppa, én etter én
        let sum = 0;
        for (let i = 0; i < g.m.length; i++) {
          g.sel = i; let tries = 0;
          for (;;) {
            const v = MG.test ? g.m[i] : await new Promise(ok => { this.pick = ok; });
            this.pick = null;
            if (this.dead) return;
            if (v === g.m[i]) { if (!tries) this.firstOk = (this.firstOk || 0) + 1; a.sfx('pop'); sum += T[v].price; a.fx.burst(g.x + i * 52, QY - 40, { kind: 'star', n: 6, speed: 140 }); break; }
            tries++; this.misses++; a.sfx('bad'); this.flash = { txt: 'PRØV IGJEN 🙂', t: 1 };
            if (tries >= 2) { sum += T[g.m[i]].price; this.flash = { txt: `DET VAR ${T[g.m[i]].name}`, t: 1.4 }; break; }
          }
        }
        g.sel = null;
        // billetter delt ut
        this.served++; this.people += g.m.length; this.earned += sum; a.sfx('coin');
        this.queue.shift(); g.walk = -1; this.gone.push(g); this.flash = { txt: `🎟️ +${sum} KR`, t: 1.2 };
      }
      if (!this.dead) this.end();
    },
    end() {
      if (this.ended) return; this.ended = true;
      const a = this.api, stars = this.misses === 0 ? 3 : this.misses <= 2 ? 2 : 1;
      a.finish({ stars, park: this.earned, visitors: this.people, score: this.firstOk || 0,
        text: `DU SOLGTE BILLETTER TIL ${this.people} ${this.people === 1 ? 'PERSON' : 'PERSONER'}.` + (this.misses ? '' : '<br>ALT RIKTIG MED EN GANG! 🎉'),
        sayText: `Du solgte billetter til ${this.people} personer, og tjente ${this.earned} kroner.` });
    },
    update(dt) {
      this.t += dt;
      if (this.flash) { this.flash.t -= dt; if (this.flash.t <= 0) this.flash = null; }
      if (this.state !== 'open') return;
      this.nextIn -= dt;
      if (this.nextIn <= 0 && this.spawned < this.total && this.queue.length < 4) { this.queue.push(this.makeGroup()); this.spawned++; this.nextIn = rnd(5, 8); }
      let x = WIN_X;
      for (const g of [...this.queue]) {
        const tx = x; g.moving = Math.abs(tx - g.x) > 3; g.x += (tx - g.x) * Math.min(1, dt * 2.2); x += 70 + g.m.length * 52;
      }
      this.gone = this.gone.filter(g => { g.x += g.walk * dt * 260; return g.x > -300 && g.x < 1500; });
    },
    person(g, i, x, y) {
      const D = this.api.D, gg = this.api.g, k = g.m[i];
      const s = k === 'v' || k === 'h' ? 1 : k === 'b' ? 0.72 : 0.5, bob = Math.sin(this.t * 6 + i) * 2, walking = g.walk || g.moving;
      D.shadow(x, y + 2, 26 * s + 6, 7);
      if (k === 's') {
        D.rr(x - 30, y - 40, 60, 34, 12, '#2f6fd6', '#121736', 3); D.gloss(x - 28, y - 38, 56, 30, 10, .4);
        gg.strokeStyle = '#121736'; gg.lineWidth = 3; gg.beginPath(); gg.moveTo(x + 28, y - 36); gg.lineTo(x + 40, y - 60); gg.stroke();
        for (const wx of [-18, 18]) { D.circ(x + wx, y - 2, 9, '#333', '#121736', 2); D.circ(x + wx, y - 2, 3, '#aaa'); }
        D.circ(x, y - 46, 13, '#f2c29b', '#121736', 3); gg.fillStyle = '#ffe9a0'; gg.beginPath(); gg.arc(x, y - 50, 13, Math.PI, 0); gg.fill(); D.circ(x - 4, y - 46, 1.8, '#121736'); D.circ(x + 4, y - 46, 1.8, '#121736');
        return;
      }
      const h = 110 * s, leg = walking ? Math.sin(this.t * 10 + i) * 6 * s : 0;
      // bein og sko
      gg.fillStyle = '#3a3f5c'; gg.fillRect(x - 14 * s + leg, y - h * 0.42, 11 * s, h * 0.42); gg.fillRect(x + 3 * s - leg, y - h * 0.42, 11 * s, h * 0.42);
      gg.fillStyle = '#2a1d12'; gg.beginPath(); gg.ellipse(x - 9 * s + leg, y - 2, 9 * s, 5 * s, 0, 0, 7); gg.ellipse(x + 9 * s - leg, y - 2, 9 * s, 5 * s, 0, 0, 7); gg.fill();
      // kropp med jakke
      const cg = gg.createLinearGradient(x - 22 * s, 0, x + 22 * s, 0); cg.addColorStop(0, D.shadeCol(g.cl[i], 0.25)); cg.addColorStop(1, D.shadeCol(g.cl[i], -0.2));
      gg.fillStyle = cg; gg.strokeStyle = '#121736'; gg.lineWidth = 3; gg.beginPath(); gg.roundRect(x - 21 * s, y - h, 42 * s, h * 0.64, 13 * s); gg.fill(); gg.stroke();
      gg.strokeStyle = 'rgba(0,0,0,.25)'; gg.lineWidth = 2; gg.beginPath(); gg.moveTo(x, y - h + 6 * s); gg.lineTo(x, y - h * 0.38); gg.stroke();
      for (let b = 0; b < 3; b++) D.circ(x + 4 * s, y - h + 16 * s + b * 14 * s, 2 * s, 'rgba(0,0,0,.35)');
      // armer
      gg.strokeStyle = D.shadeCol(g.cl[i], -0.15); gg.lineWidth = 10 * s; gg.lineCap = 'round';
      gg.beginPath(); gg.moveTo(x - 20 * s, y - h + 12 * s); gg.lineTo(x - 26 * s - leg * .5, y - h * 0.48); gg.moveTo(x + 20 * s, y - h + 12 * s); gg.lineTo(x + 26 * s + leg * .5, y - h * 0.48); gg.stroke();
      D.circ(x - 26 * s - leg * .5, y - h * 0.46, 5 * s, '#f2c29b'); D.circ(x + 26 * s + leg * .5, y - h * 0.46, 5 * s, '#f2c29b');
      const hy = y - h - 18 * s + bob, r = 20 * s;
      D.circ(x, hy, r, '#f2c29b', '#121736', 3);
      gg.fillStyle = 'rgba(230,120,120,.35)'; gg.beginPath(); gg.arc(x - r * .55, hy + r * .25, r * .2, 0, 7); gg.arc(x + r * .55, hy + r * .25, r * .2, 0, 7); gg.fill();
      gg.fillStyle = k === 'h' ? '#d0d0d0' : g.hr[i]; gg.beginPath(); gg.arc(x, hy - 2, r, Math.PI * 1.05, Math.PI * 1.95); gg.fill();
      gg.fillStyle = 'rgba(255,255,255,.25)'; gg.beginPath(); gg.ellipse(x - r * .3, hy - r * .7, r * .3, r * .12, -0.3, 0, 7); gg.fill();
      D.circ(x - r * .35, hy, 2.8, '#121736'); D.circ(x + r * .35, hy, 2.8, '#121736'); D.circ(x - r * .35 + 1, hy - 1, .9, '#fff'); D.circ(x + r * .35 + 1, hy - 1, .9, '#fff');
      gg.strokeStyle = '#121736'; gg.lineWidth = 2.5; gg.beginPath();
      gg.arc(x, hy + r * .2, r * .35, .3, Math.PI - .3);
      gg.stroke();
      if (k === 'h') { gg.strokeStyle = '#6b4a2a'; gg.lineWidth = 4; gg.beginPath(); gg.moveTo(x + 30, y - 50); gg.lineTo(x + 32, y); gg.stroke(); gg.beginPath(); gg.arc(x + 24, y - 50, 7, Math.PI, 0); gg.stroke(); gg.strokeStyle = '#121736'; gg.lineWidth = 2; gg.beginPath(); gg.moveTo(x - r * .8, hy - r * .1); gg.lineTo(x + r * .8, hy - r * .1); gg.stroke(); gg.strokeRect(x - r * .62, hy - r * .3, r * .5, r * .38); gg.strokeRect(x + r * .12, hy - r * .3, r * .5, r * .38); }
    },
    draw(g) {
      const D = this.api.D;
      D.sky(0, 0, 1200, 480, { n: 4 });
      D.mountains(260, 230, ['#a9c0d8', '#7aa76f', '#5f8f4a'], 7);
      D.grass(0, 470, 1200, 330, '#86c45e');
      // grusvei med kant
      g.fillStyle = 'rgba(0,0,0,.12)'; g.fillRect(0, 606, 1200, 6);
      D.dirt(0, 610, 1200, 70, '#d9b77a');
      g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, 610, 1200, 3);
      // trær og flagg ved inngangen
      D.tree(70, 520, .9); D.tree(640, 480, .7, 'gran'); D.tree(710, 490, .8, 'gran');
      // billettbu: tømmervegger, torvtak og vindu med lys
      g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.roundRect(152, 152, 380, 380, 10); g.fill();
      D.wood(140, 140, 380, 380, '#b5523b', 'h', 38);
      g.strokeStyle = '#6b2f22'; g.lineWidth = 5; g.strokeRect(140, 140, 380, 380);
      for (const ex of [140, 500]) for (let yy = 140; yy < 520; yy += 38) { g.fillStyle = '#c96a50'; g.beginPath(); g.ellipse(ex + 10, yy + 19, 10, 17, 0, 0, 7); g.fill(); g.strokeStyle = '#6b2f22'; g.lineWidth = 2; g.stroke(); g.strokeStyle = 'rgba(107,47,34,.5)'; g.beginPath(); g.arc(ex + 10, yy + 19, 5, 0, 7); g.stroke(); }
      g.fillStyle = '#5a7a3a'; g.beginPath(); g.moveTo(100, 156); g.lineTo(330, 54); g.lineTo(560, 156); g.closePath(); g.fill();
      g.save(); g.clip(); for (let i = 0; i < 90; i++) { g.fillStyle = i % 3 ? '#6f9a45' : '#4f7a30'; g.beginPath(); g.arc(100 + (i * 53) % 460, 60 + (i * 37) % 100, 8 + (i % 4) * 3, 0, 7); g.fill(); } g.restore();
      g.strokeStyle = '#3e5a28'; g.lineWidth = 5; g.beginPath(); g.moveTo(100, 156); g.lineTo(330, 54); g.lineTo(560, 156); g.stroke();
      MG.emo(g, '🌼', 260, 110, 24); MG.emo(g, '🌸', 410, 120, 22);
      // luke med lys inni
      D.rr(184, 224, 292, 182, 14, '#6b2f22');
      const lg = g.createRadialGradient(330, 300, 20, 330, 320, 180); lg.addColorStop(0, '#fff6d6'); lg.addColorStop(1, '#f0d58e');
      D.rr(190, 230, 280, 170, 12, lg, '#6b2f22', 5);
      g.save(); g.beginPath(); g.roundRect(190, 230, 280, 170, 12); g.clip(); D.nils(330, 480, 0.85, { coat: this.api.shirt, hands: [395, 392] }); g.restore();
      D.wood(176, 396, 308, 26, '#8a5a30', 'h', 26); g.strokeStyle = '#4d3420'; g.lineWidth = 3; g.strokeRect(176, 396, 308, 26);
      D.rr(390, 380, 60, 20, 4, '#ffcf2e', '#a07c1c', 2); D.text('🎟️', 420, 390, 14);
      D.label('🎟️ BILLETTER', 330, 196, 30, '#121736', '#ffcf2e');
      // prisskilt på stolpe
      D.rr(960, 380, 20, 160, 4, '#6b4a2a', '#3e2c1c', 3);
      g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.roundRect(810, 92, 340, 300, 20); g.fill();
      D.rr(800, 80, 340, 300, 20, '#fff', '#c4c8d6', 5); D.gloss(804, 84, 332, 80, 18, .6);
      D.text(this.pick ? 'TRYKK PÅ RIKTIG BILLETT' : 'PRISER', 970, 120, this.pick ? 22 : 32, this.pick ? '#e0457b' : '#121736');
      if (this.pick) { g.strokeStyle = `rgba(224,69,123,${0.5 + 0.5 * Math.sin(this.t * 6)})`; g.lineWidth = 6; g.beginPath(); g.roundRect(796, 76, 348, 308, 22); g.stroke(); for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(255,207,46,.18)'; g.beginPath(); g.roundRect(812, 150 + i * 58, 316, 50, 12); g.fill(); } }
      [['🧑', 'VOKSEN', 20], ['🧒', 'BARN', 10], ['👴', 'HONNØR', 15], ['👶', 'UNDER 3', 0]].forEach(([e, n, p], i) => {
        if (i) { g.fillStyle = '#eef0f6'; g.fillRect(820, 146 + i * 58, 300, 2); }
        MG.emo(g, e, 845, 175 + i * 58, 40); D.text(n, 880, 175 + i * 58, 24, '#121736', 'left'); D.text(p ? `${p} KR` : 'GRATIS', 1110, 175 + i * 58, 26, '#b5523b', 'right');
      });
      // kø
      for (const q of [...this.gone, ...this.queue]) {
        let x = q.x;
        q.m.forEach((k, i) => { this.person(q, i, x + i * 52, QY + 60); if (q.sel === i) { const ay = QY - 115 + Math.sin(this.t * 6) * 6; g.fillStyle = '#e0457b'; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + i * 52 - 16, ay - 22); g.lineTo(x + i * 52 + 16, ay - 22); g.lineTo(x + i * 52, ay); g.closePath(); g.fill(); g.stroke(); } });
      }
      // hud
      D.rr(20, 20, 420, 56, 28, 'rgba(18,23,54,.85)');
      D.text(`🎟️ ${this.served}   🪙 +${this.earned} KR`, 230, 49, 26, '#fff');
      D.rr(460, 20, 300, 56, 28, 'rgba(18,23,54,.6)'); D.text(`KØ: ${this.total - this.spawned + this.queue.length} IGJEN`, 610, 49, 24, '#fff');
      if (this.flash) D.label(this.flash.txt, 640, 450, 44, '#e0457b');
      D.vignette(.2);
    }
  };
})();
