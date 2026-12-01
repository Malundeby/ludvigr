// Dronning Sonjas barndomshjem: finn lekene som er gjemt i rommet. Etter hver tredje leke: hvor mange er igjen?
(() => {
  const TOYS = ['🧸', '🚂', '⚽', '🎈', '🚗', '🥁', '🎲', '🧩', '🐴', '🎺', '🏀', '🛴'];
  const NAME = { '🧸': 'BAMSE', '🚂': 'TOG', '⚽': 'FOTBALL', '🎈': 'BALLONG', '🚗': 'BIL', '🥁': 'TROMME', '🎲': 'TERNING', '🧩': 'PUSLESPILL', '🐴': 'HEST', '🎺': 'TROMPET', '🏀': 'BALL', '🛴': 'SPARKESYKKEL' };
  const ART = { '🧸': 'en', '🚂': 'et', '⚽': 'en', '🎈': 'en', '🚗': 'en', '🥁': 'en', '🎲': 'en', '🧩': 'et', '🐴': 'en', '🎺': 'en', '🏀': 'en', '🛴': 'en' };
  // Steder der leker kan gjemme seg (x, y, størrelse). Møblene som tegnes etter, skjuler en del av dem.
  const SPOTS = [[190, 468, 58], [360, 474, 58], [630, 592, 54], [730, 600, 54], [955, 372, 50], [1080, 430, 54],
    [148, 618, 50], [300, 222, 40], [560, 735, 44], [1000, 668, 50], [800, 318, 40], [480, 604, 54], [150, 222, 40]];

  // skap og skuffer man kan åpne: av og til ligger en leke gjemt inni
  const BOXES = { kiste: { k: 'kiste', x: 420, y: 605, w: 120, h: 80, name: 'KISTA' }, skuff: { k: 'skuff', x: 860, y: 596, w: 220, h: 50, name: 'SKUFFEN' } };

  MG.games.leker = {
    title: 'Finn lekene',
    init(api) {
      this.t = 0; this.state = 'intro'; this.misses = 0; this.correct = 0; this.idle = 0; this.pops = [];
      const lvl = api.math(), n = lvl <= 1 ? 8 : lvl <= 2 ? 9 : lvl <= 3 ? 10 : 12;
      const spots = SPOTS.slice().sort(() => Math.random() - 0.5).slice(0, n), toys = TOYS.slice().sort(() => Math.random() - 0.5);
      this.toys = spots.map((s, i) => ({ x: s[0] + MG.rnd(-6, 6), y: s[1], s: s[2], e: toys[i % toys.length], found: false }));
      this.n = n; this.found = 0; this.open = {};
      // en eller to av lekene gjemmes i kista eller skuffen
      const hid = this.toys.slice().sort(() => Math.random() - 0.5).slice(0, MG.ri(1, 2));
      hid.forEach((t, i) => this.hide(t, i ? 'skuff' : 'kiste'));
      api.dialog(`<div class="row2 sayrow"><h3>FINN LEKENE 🧸</h3></div><p>DRONNING SONJA HAR GJEMT ${n} LEKER I ROMMET.<br>TRYKK PÅ LEKENE NÅR DU SER DEM!<br>NOEN LIGGER I KISTA ELLER I SKUFFEN 🧰</p>`,
        [['START', 1]], { sayText: `Finn lekene. Dronning Sonja har gjemt ${n} leker i rommet. Trykk på lekene når du ser dem! Noen leker kan ligge i kista eller i skuffen under senga.` })
        .then(() => { this.state = 'play'; });
    },
    hide(t, k) { const b = BOXES[k]; t.box = k; t.x = b.x + b.w / 2; t.y = b.y + b.h / 2; t.s = 54; },
    down(x, y) {
      if (this.state !== 'play') return;
      // åpne og lukke kista og skuffen
      for (const b of Object.values(BOXES)) if (x > b.x && x < b.x + b.w && y > b.y - 10 && y < b.y + b.h + 30) {
        const t = this.toys.find(q => !q.found && q.box === b.k && !q.out);
        if (t) { this.open[b.k] = 1; t.out = true; t.y = b.y - 30; this.api.sfx('pop'); this.api.say(`Det lå noe i ${b.name.toLowerCase()}!`); this.idle = 0; return; }
        if (!this.toys.some(q => q.out && !q.found && Math.hypot(x - q.x, y - q.y) < q.s * 0.85)) { this.open[b.k] = this.open[b.k] ? 0 : 1; this.api.sfx('tick'); if (this.open[b.k]) this.api.say(`${b.name[0] + b.name.slice(1).toLowerCase()} er tom.`); return; }
      }
      let best = null, bd = 1e9;
      for (const t of this.toys) if (!t.found) { const d = Math.hypot(x - t.x, y - t.y); if (d < t.s * 0.85 && d < bd) { bd = d; best = t; } }
      if (!best) return;
      best.found = true; this.found++; this.idle = 0; this.api.sfx('coin');
      this.pops.push({ x: best.x, y: best.y, e: best.e, t: 0, n: NAME[best.e] });
      if (this.found >= this.n) { this.state = 'busy'; setTimeout(() => { if (!this.dead) this.end(); }, 900); }
      else if (this.found % 3 === 0) { this.state = 'busy'; setTimeout(() => { if (!this.dead) this.askLeft(); }, 700); }
      else this.api.say(`Du fant ${ART[best.e]} ${NAME[best.e].toLowerCase()}!`);
    },
    async askLeft() {
      const a = this.api, left = this.n - this.found;
      const ok = await a.ask(`DU HAR FUNNET ${this.found} AV ${this.n} LEKER.<br>HVOR MANGE ER IGJEN?`, left,
        `Du har funnet ${this.found} av ${this.n} leker. Hvor mange er igjen?`, `<span>${this.n}</span><span class="op">−</span><span>${this.found}</span><span class="op">=</span><span class="q">?</span>`);
      a.mathResult(ok); if (!ok || !a.firstTry()) this.misses++; if (ok) this.correct++;
      this.state = 'play'; this.idle = 0;
    },
    end() {
      this.state = 'done';
      const coins = this.found + this.correct * 2;
      this.api.finish({ stars: MG.starsFor(this.misses), coins, text: `DU FANT ALLE ${this.n} LEKENE!<br>DU FÅR ${coins} KR.` });
    },
    update(dt) {
      this.t += dt; if (this.state === 'play') this.idle += dt;
      this.pops = this.pops.filter(p => (p.t += dt) < 1);
    },
    draw(g) {
      const D = this.api.D;
      // vegg og gulv
      D.img(D.tex('lekerom', 1200, 800, (c, W, H, R) => {
        // tapet med små blomster og striper
        c.fillStyle = '#f6e7c8'; c.fillRect(0, 0, W, 520);
        for (let x = 30; x < W; x += 70) { c.fillStyle = '#ecd6ad'; c.fillRect(x, 0, 10, 520); }
        for (let y = 20; y < 500; y += 52) for (let x = 0; x < W; x += 70) { const fx = x + ((y / 52) % 2) * 35 + 5, col = (x + y) % 3 ? '#e8a0a8' : '#9fc4e0'; for (let k = 0; k < 5; k++) { c.fillStyle = col; c.beginPath(); c.arc(fx + Math.cos(k * 1.26) * 4, y + Math.sin(k * 1.26) * 4, 3, 0, 7); c.fill(); } c.fillStyle = '#ffcf2e'; c.beginPath(); c.arc(fx, y, 2, 0, 7); c.fill(); }
        // lys fra vinduet
        const lg = c.createRadialGradient(920, 200, 40, 920, 260, 520); lg.addColorStop(0, 'rgba(255,250,220,.5)'); lg.addColorStop(1, 'rgba(255,250,220,0)'); c.fillStyle = lg; c.fillRect(0, 0, W, 520);
        // gulvlist
        c.fillStyle = '#fff'; c.fillRect(0, 500, W, 20); c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(0, 517, W, 4);
        // tregulv med planker i perspektiv
        for (let y = 520, k = 0; y < H; k++) { const ph = 22 + k * 5; for (let x = -(k * 97) % 260; x < W; x += 260) { const f = ((x * 13 + k * 7) % 10) / 100 - .05; c.fillStyle = D.shadeCol('#b07a48', f); c.fillRect(x, y, 258, ph - 2); c.strokeStyle = 'rgba(90,50,20,.25)'; c.lineWidth = 1; for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(x + 5, y + 4 + j * ph / 3.5); c.bezierCurveTo(x + 80, y + 2 + j * ph / 3.5, x + 160, y + 7 + j * ph / 3.5, x + 250, y + 4 + j * ph / 3.5); c.stroke(); } } c.fillStyle = 'rgba(60,30,10,.35)'; c.fillRect(0, y + ph - 2, W, 2); y += ph; }
        const sh = c.createLinearGradient(0, 520, 0, 800); sh.addColorStop(0, 'rgba(0,0,0,.18)'); sh.addColorStop(.3, 'rgba(0,0,0,0)'); c.fillStyle = sh; c.fillRect(0, 520, W, 280);
        // rund fillerye med striper
        c.save(); c.beginPath(); c.roundRect(380, 650, 440, 120, 50); c.clip();
        for (let i = 0; i < 12; i++) { c.fillStyle = ['#c0453a', '#e0763a', '#ffcf2e', '#3f9ad6', '#c0453a', '#8e4fd6'][i % 6]; c.fillRect(380, 650 + i * 10, 440, 10); }
        c.fillStyle = 'rgba(255,255,255,.12)'; for (let i = 0; i < 200; i++) c.fillRect(380 + R() * 440, 650 + R() * 120, 3, 1);
        c.restore(); c.strokeStyle = '#7a2a20'; c.lineWidth = 4; c.beginPath(); c.roundRect(380, 650, 440, 120, 50); c.stroke();
        c.strokeStyle = '#fff6d6'; c.lineWidth = 2; for (let i = 0; i < 40; i++) { c.beginPath(); c.moveTo(390 + i * 10.5, 770); c.lineTo(390 + i * 10.5, 778); c.stroke(); }
        // bilde på veggen
        c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(468, 108, 160, 120); c.fillStyle = '#c9a06a'; c.fillRect(460, 100, 160, 120); c.fillStyle = '#bfe3f5'; c.fillRect(472, 112, 136, 96);
        c.fillStyle = '#7aa76f'; c.beginPath(); c.moveTo(472, 208); c.lineTo(520, 150); c.lineTo(560, 190); c.lineTo(585, 165); c.lineTo(608, 208); c.fill(); c.fillStyle = '#fff6c8'; c.beginPath(); c.arc(585, 135, 10, 0, 7); c.fill();
      }), 0, 0, 1200, 800);
      // bokhylle
      g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(100, 130, 280, 300);
      D.wood(90, 120, 280, 300, '#7a4a2a', 'v', 35); g.strokeStyle = '#4d2d18'; g.lineWidth = 6; g.strokeRect(90, 120, 280, 300);
      g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(96, 126, 268, 288);
      for (let s = 0; s < 3; s++) { for (let b = 0; b < 9; b++) if (b !== 4 && b !== 2) { const col = ['#2f6fd6', '#e0453a', '#3e9a41', '#8e4fd6', '#ffcf2e'][(b + s) % 5], bx = 100 + b * 29, by = 108 + s * 90 + 40 - (b % 3) * 6, bh = 52 + (b % 3) * 6; const bg = g.createLinearGradient(bx, 0, bx + 22, 0); bg.addColorStop(0, D.shadeCol(col, 0.2)); bg.addColorStop(1, D.shadeCol(col, -0.25)); g.fillStyle = bg; g.fillRect(bx, by, 22, bh); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(bx + 3, by + 8, 16, 3); g.fillRect(bx + 3, by + bh - 12, 16, 3); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(bx + 20, by, 2, bh); } D.wood(90, 160 + s * 90, 280, 10, '#4d2d18', 'h', 10); }
      // vindu
      g.save(); g.beginPath(); g.rect(760, 70, 320, 260); g.clip(); D.sky(760, 70, 320, 260, { n: 2 }); D.tree(830, 340, .9); D.tree(1030, 340, .7, 'gran'); D.grass(760, 300, 320, 40, '#86c45e', { flowers: false }); g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(780, 70); g.lineTo(840, 70); g.lineTo(780, 200); g.fill(); g.restore();
      g.strokeStyle = '#fff'; g.lineWidth = 10; g.strokeRect(760, 70, 320, 260); g.strokeStyle = '#d9d4c8'; g.lineWidth = 2; g.strokeRect(754, 64, 332, 272);
      g.fillStyle = '#fff'; g.fillRect(915, 70, 10, 260); g.fillRect(760, 195, 320, 10);
      g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(744, 341, 360, 8); D.rr(740, 325, 360, 18, 4, '#fff', '#d9d4c8', 2);
      // leker (før møblene som skjuler dem)
      const hint = this.state === 'play' && this.idle > 15 ? this.toys.find(t => !t.found) : null;
      if (hint) { g.strokeStyle = '#ffcf2e'; g.lineWidth = 6; g.globalAlpha = 0.5 + 0.5 * Math.sin(this.t * 6); g.beginPath(); g.arc(hint.x, hint.y, hint.s * 0.9, 0, 7); g.stroke(); g.globalAlpha = 1; }
      for (const t of this.toys) if (!t.found && !t.box) MG.emo(g, t.e, t.x, t.y, t.s);
      // gardin
      g.fillStyle = '#8a5a30'; g.fillRect(720, 42, 400, 10); D.circ(720, 47, 9, '#6b4422'); D.circ(1120, 47, 9, '#6b4422');
      const cur = (x0, w) => { const cg = g.createLinearGradient(x0, 0, x0 + w, 0); for (let k = 0; k <= 4; k++) { cg.addColorStop(k / 4, k % 2 ? '#c03668' : '#f0609a'); } return cg; };
      g.fillStyle = cur(920, 120); g.beginPath(); g.moveTo(920, 50); g.quadraticCurveTo(990, 200, 935, 370); g.lineTo(1000, 370); g.quadraticCurveTo(1040, 200, 1000, 50); g.closePath(); g.fill();
      g.fillStyle = cur(740, 50); g.fillRect(740, 50, 50, 330); g.fillStyle = cur(1050, 50); g.fillRect(1050, 50, 50, 330);
      g.fillStyle = '#ffcf2e'; g.fillRect(740, 240, 50, 8); g.fillRect(1050, 240, 50, 8);
      // sofa
      D.shadow(260, 655, 200, 14, .25);
      D.rr(90, 470, 340, 120, 30, '#2f6fd6', '#1c4a96', 4); D.gloss(94, 474, 332, 112, 26, .3);
      for (const cx of [160, 260, 360]) { D.rr(cx - 46, 485, 92, 70, 18, '#3a7de6', '#1c4a96', 2); D.gloss(cx - 44, 487, 88, 66, 16, .35); D.circ(cx, 520, 3, '#1c4a96'); }
      D.rr(70, 540, 380, 90, 24, '#3a7de6', '#1c4a96', 4); D.gloss(74, 544, 372, 50, 20, .35);
      g.strokeStyle = '#1c4a96'; g.lineWidth = 2; g.beginPath(); g.moveTo(196, 548); g.lineTo(196, 600); g.moveTo(324, 548); g.lineTo(324, 600); g.stroke();
      D.rr(40, 500, 60, 130, 24, '#2f6fd6', '#1c4a96', 4); D.rr(398, 500, 50, 130, 22, '#2f6fd6', '#1c4a96', 4); D.gloss(44, 504, 52, 60, 20, .35); D.gloss(402, 504, 42, 60, 18, .35);
      g.fillStyle = '#4d2d18'; g.fillRect(90, 628, 16, 26); g.fillRect(414, 628, 16, 26);
      // bord med duk
      D.shadow(675, 600, 150, 10, .2);
      D.rr(560, 500, 230, 20, 4, '#7a4a2a');
      g.fillStyle = '#fff6d6'; g.beginPath(); g.moveTo(550, 505); g.lineTo(800, 505); g.lineTo(820, 590); g.lineTo(530, 590); g.closePath(); g.fill();
      g.save(); g.clip(); g.fillStyle = 'rgba(224,69,123,.25)'; for (let i = 0; i < 12; i++) g.fillRect(530 + i * 26, 505, 13, 90); for (let j = 0; j < 4; j++) g.fillRect(530, 515 + j * 22, 300, 11); g.restore();
      g.strokeStyle = '#e0bd84'; g.lineWidth = 3; g.stroke();
      g.fillStyle = '#fff'; for (let i = 0; i < 15; i++) { g.beginPath(); g.arc(535 + i * 19.5, 591, 5, 0, Math.PI); g.fill(); }
      MG.emo(g, '🌷', 675, 470, 50);
      // seng
      D.rr(1060, 360, 40, 290, 8, '#7a4a2a', '#4d2d18', 4);
      D.rr(840, 450, 260, 160, 16, '#fff', '#c9ccd6', 4);
      g.save(); g.beginPath(); g.roundRect(900, 470, 196, 136, 14); g.clip(); g.fillStyle = '#8fd3ff'; g.fillRect(900, 470, 200, 140); g.fillStyle = 'rgba(255,255,255,.55)'; for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) g.fillRect(900 + i * 25, 470 + j * 23, 25, 23); g.restore();
      g.strokeStyle = '#3b8ec2'; g.lineWidth = 3; g.beginPath(); g.roundRect(900, 470, 196, 136, 14); g.stroke();
      D.rr(840, 440, 90, 60, 20, '#ffe1ec', '#e0457b', 3); D.gloss(843, 443, 84, 54, 18, .5);
      D.wood(830, 590, 280, 60, '#9a6a3a', 'h', 30); g.strokeStyle = '#5a3a1a'; g.lineWidth = 4; g.strokeRect(830, 590, 280, 60);
      // lekekiste
      D.shadow(480, 690, 66, 8, .25); D.wood(420, 605, 120, 80, '#b5523b', 'h', 20); g.strokeStyle = '#6b2f22'; g.lineWidth = 4; g.strokeRect(420, 605, 120, 80);
      g.fillStyle = '#6b2f22'; g.fillRect(420, 620, 120, 6); g.fillStyle = '#ffcf2e'; g.fillRect(470, 630, 20, 14); g.strokeStyle = '#a07c1c'; g.lineWidth = 2; g.strokeRect(470, 630, 20, 14); D.circ(480, 637, 2, '#6b4e00');
      // potteplante
      MG.emo(g, '🌿', 92, 610, 90); D.shadow(92, 720, 44, 8, .25); const pg = g.createLinearGradient(55, 0, 130, 0); pg.addColorStop(0, '#d8794a'); pg.addColorStop(1, '#9a4a28'); D.rr(55, 640, 75, 80, 10, pg, '#7a3a20', 4); D.rr(50, 636, 85, 16, 6, '#c0653a', '#7a3a20', 3);
      // åpen kiste og skuff, og leker som har kommet fram
      if (this.open && this.open.kiste) { const b = BOXES.kiste; g.fillStyle = '#3a1a12'; g.fillRect(b.x + 6, b.y + 4, b.w - 12, 20); D.wood(b.x - 4, b.y - 70, b.w + 8, 64, '#c8664c', 'h', 16); g.strokeStyle = '#6b2f22'; g.lineWidth = 4; g.strokeRect(b.x - 4, b.y - 70, b.w + 8, 64); }
      if (this.open && this.open.skuff) { const b = BOXES.skuff; D.wood(b.x - 10, b.y + 40, b.w + 20, 60, '#b07a48', 'h', 30); g.strokeStyle = '#5a3a1a'; g.lineWidth = 4; g.strokeRect(b.x - 10, b.y + 40, b.w + 20, 60); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(b.x, b.y + 40, b.w, 12); D.circ(b.x + b.w / 2, b.y + 74, 6, '#ffcf2e', '#6b4e00', 2); }
      else { const b = BOXES.skuff; D.circ(b.x + b.w / 2, b.y + 22, 6, '#ffcf2e', '#6b4e00', 2); }
      for (const t of this.toys) if (!t.found && t.out) { const by = Math.sin(this.t * 5) * 4; MG.emo(g, t.e, t.x, t.y + by, t.s); }
      if (hint && hint.box && !hint.out) { const b = BOXES[hint.box]; g.strokeStyle = '#ffcf2e'; g.lineWidth = 6; g.globalAlpha = 0.5 + 0.5 * Math.sin(this.t * 6); g.strokeRect(b.x - 6, b.y - 6, b.w + 12, b.h + 12); g.globalAlpha = 1; }
      // poppende leker
      for (const p of this.pops) { if (!p.fx) { p.fx = 1; this.api.fx.burst(p.x, p.y, { kind: 'confetti', n: 16, speed: 260, up: 150 }); this.api.fx.ring(p.x, p.y, '#ffcf2e', 70); } g.globalAlpha = 1 - p.t; MG.emo(g, p.e, p.x, p.y - p.t * 90, 60 + p.t * 40); D.label(p.n, p.x, p.y - 60 - p.t * 90, 22, '#e0457b'); g.globalAlpha = 1; }
      // lekene som er funnet, vises øverst
      let fx = 330; for (const t of this.toys) if (t.found) { MG.emo(g, t.e, fx, 30, 40); fx += 46; }
      // telling
      D.rr(20, 20, 280, 56, 28, 'rgba(18,23,54,.85)'); D.text(`🧸 ${this.found} / ${this.n}`, 160, 49, 28, '#fff');
      D.vignette(.2);
      if (this.state === 'play') D.label(hint ? 'SE ETTER DEN SOM BLINKER!' : 'TRYKK PÅ LEKENE DU SER!', 600, 30 + 750, 24);
    }
  };
})();
