// Billettluka ved Besøkssenteret: selg billetter til køen. Pengene går til parkkassa.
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
    title: 'Billettluka',
    pauseOnDialog: false,
    init(api) {
      this.t = 0; this.queue = []; this.gone = []; this.served = 0; this.misses = 0; this.people = 0; this.earned = 0; this.flash = null;
      this.total = 8 + Math.min(8, Math.max(0, api.opts.extra || 0)); this.spawned = 0; this.nextIn = 0.5; this.state = 'intro';
      api.dialog(`<div class="row2 sayrow"><h3>BILLETTLUKA 🎟️</h3></div>
        <div class="vis" style="font-size:26px"><span>🧑 20</span><span>🧒 10</span><span>👴 15</span><span>👶 0</span></div>
        <p>REGN UT HVA BILLETTENE KOSTER.<br>PENGENE GÅR TIL PARKKASSA 🏛️</p>`, [['ÅPNE LUKA', 1]],
        { sayText: 'Billettluka. Voksen koster 20 kroner, barn 10, honnør 15, og barn under tre år går gratis. Regn ut hva billettene koster. Pengene går til parkkassa.' })
        .then(() => { this.state = 'open'; this.loop(); });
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
        const counts = {}; for (const k of g.m) counts[k] = (counts[k] || 0) + 1;
        const say = Object.keys(counts).map(k => `${counts[k]} ${counts[k] === 1 ? T[k].name.toLowerCase() : T[k].many.toLowerCase()}`).join(' og ');
        const sum = g.m.reduce((s, k) => s + T[k].price, 0);
        const vis = g.m.map(k => `<span>${T[k].em}<div style="font-size:18px">${T[k].price} KR</div></span>`).join('<span class="op">+</span>') + '<span class="op">=</span><span class="q">?</span>';
        const r1 = await a.ask(`${Object.keys(counts).map(k => `${counts[k]} ${counts[k] === 1 ? T[k].name : T[k].many}`).join(' + ')}<br>HVA KOSTER DET?`, sum, `Hei! Vi vil ha billett til ${say}. Hva koster det?`, vis);
        if (this.dead) return;
        if (r1 === null) continue;
        a.mathResult(r1); if (!r1 || !a.firstTry()) this.misses++;
        if (a.math() >= 2 && sum > 0) {
          const pay = [20, 50, 100].find(v => v > sum) || Math.ceil((sum + 1) / 50) * 50;
          const r2 = await a.ask('HVOR MYE SKAL DE FÅ TILBAKE?', pay - sum, `Det blir ${sum} kroner. Vi betaler med ${pay}. Hvor mye skal vi få tilbake?`,
            `<span>🧑${a.coinsHtml(pay)}<div style="font-size:18px">${pay} KR</div></span><span class="op">−</span><span>🎟️<div style="font-size:18px">${sum} KR</div></span><span class="op">=</span><span class="q">?</span>`);
          if (this.dead) return;
          if (r2 === null) continue;
          a.mathResult(r2); if (!r2 || !a.firstTry()) this.misses++;
        }
        // billetter delt ut
        this.served++; this.people += g.m.length; this.earned += sum; a.sfx('coin');
        this.queue.shift(); g.walk = -1; this.gone.push(g); this.flash = { txt: `🎟️ +${sum} KR`, t: 1.2 };
      }
      if (!this.dead) this.end();
    },
    end() {
      if (this.ended) return; this.ended = true;
      const a = this.api, stars = this.misses === 0 ? 3 : this.misses <= 2 ? 2 : 1;
      a.finish({ stars, park: this.earned, visitors: this.people,
        text: `DU SOLGTE BILLETTER TIL ${this.people} ${this.people === 1 ? 'PERSON' : 'PERSONER'}.` + (this.misses ? '' : '<br>ALT RIKTIG MED EN GANG! 🎉'),
        sayText: `Du solgte billetter til ${this.people} personer, og tjente ${this.earned} kroner til parkkassa.` });
    },
    update(dt) {
      this.t += dt;
      if (this.flash) { this.flash.t -= dt; if (this.flash.t <= 0) this.flash = null; }
      if (this.state !== 'open') return;
      this.nextIn -= dt;
      if (this.nextIn <= 0 && this.spawned < this.total && this.queue.length < 4) { this.queue.push(this.makeGroup()); this.spawned++; this.nextIn = rnd(5, 8); }
      let x = WIN_X;
      for (const g of [...this.queue]) {
        const tx = x; g.x += (tx - g.x) * Math.min(1, dt * 2.2); x += 70 + g.m.length * 52;
      }
      this.gone = this.gone.filter(g => { g.x += g.walk * dt * 260; return g.x > -300 && g.x < 1500; });
    },
    person(g, i, x, y) {
      const D = this.api.D, gg = this.api.g, k = g.m[i];
      const s = k === 'v' || k === 'h' ? 1 : k === 'b' ? 0.72 : 0.5, bob = Math.sin(this.t * 6 + i) * 2;
      if (k === 's') { D.rr(x - 26, y - 34, 52, 30, 10, '#2f6fd6', '#121736', 3); D.circ(x - 16, y, 8, '#333'); D.circ(x + 16, y, 8, '#333'); D.circ(x, y - 42, 14, '#f2c29b', '#121736', 3); return; }
      const h = 110 * s;
      D.rr(x - 20 * s, y - h, 40 * s, h * 0.62, 12 * s, g.cl[i], '#121736', 3);
      gg.fillStyle = '#3a3f5c'; gg.fillRect(x - 15 * s, y - h * 0.4, 12 * s, h * 0.4); gg.fillRect(x + 3 * s, y - h * 0.4, 12 * s, h * 0.4);
      const hy = y - h - 18 * s + bob, r = 20 * s;
      D.circ(x, hy, r, '#f2c29b', '#121736', 3);
      gg.fillStyle = k === 'h' ? '#d0d0d0' : g.hr[i]; gg.beginPath(); gg.arc(x, hy - 2, r, Math.PI * 1.05, Math.PI * 1.95); gg.fill();
      D.circ(x - r * .35, hy, 2.5, '#121736'); D.circ(x + r * .35, hy, 2.5, '#121736');
      gg.strokeStyle = '#121736'; gg.lineWidth = 2.5; gg.beginPath();
      gg.arc(x, hy + r * .2, r * .35, .3, Math.PI - .3);
      gg.stroke();
      if (k === 'h') { gg.strokeStyle = '#6b4a2a'; gg.lineWidth = 4; gg.beginPath(); gg.moveTo(x + 26, y - 50); gg.lineTo(x + 30, y); gg.stroke(); }
    },
    draw(g) {
      const D = this.api.D;
      g.fillStyle = '#bfe3f5'; g.fillRect(0, 0, 1200, 800);
      g.fillStyle = '#86c45e'; g.fillRect(0, 470, 1200, 330);
      g.fillStyle = '#d9b77a'; g.fillRect(0, 610, 1200, 70);
      // billettbu
      D.rr(140, 140, 380, 380, 10, '#b5523b', '#6b2f22', 5);
      g.fillStyle = '#6d5136'; g.beginPath(); g.moveTo(110, 150); g.lineTo(330, 60); g.lineTo(550, 150); g.closePath(); g.fill();
      D.rr(190, 230, 280, 170, 12, '#fff6d6', '#6b2f22', 5);
      D.label('🎟️ BILLETTER', 330, 196, 30, '#121736', '#ffcf2e');
      D.boy(330, 330, Math.PI, 1.3, this.api.shirt, 0);
      // prisskilt
      D.rr(800, 80, 340, 300, 20, '#fff', '#c4c8d6', 5);
      D.text('PRISER', 970, 120, 32);
      [['🧑', 'VOKSEN', 20], ['🧒', 'BARN', 10], ['👴', 'HONNØR', 15], ['👶', 'UNDER 3', 0]].forEach(([e, n, p], i) => {
        D.text(e, 840, 175 + i * 58, 40); D.text(n, 880, 175 + i * 58, 24, '#121736', 'left'); D.text(p ? `${p} KR` : 'GRATIS', 1110, 175 + i * 58, 26, '#b5523b', 'right');
      });
      // kø
      for (const q of [...this.gone, ...this.queue]) {
        let x = q.x;
        q.m.forEach((k, i) => { this.person(q, i, x + i * 52, QY + 60); });
      }
      // hud
      D.rr(20, 20, 420, 56, 28, 'rgba(18,23,54,.85)');
      D.text(`🎟️ ${this.served}   🏛️ +${this.earned} KR`, 230, 49, 26, '#fff');
      D.rr(460, 20, 300, 56, 28, 'rgba(18,23,54,.6)'); D.text(`KØ: ${this.total - this.spawned + this.queue.length} IGJEN`, 610, 49, 24, '#fff');
      if (this.flash) D.label(this.flash.txt, 640, 450, 44, '#e0457b');
    }
  };
})();
