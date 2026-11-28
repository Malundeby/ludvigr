// Dronning Sonjas barndomshjem: finn lekene som er gjemt i rommet. Etter hver tredje leke: hvor mange er igjen?
(() => {
  const TOYS = ['🧸', '🚂', '⚽', '🎈', '🚗', '🥁', '🎲', '🧩', '🐴', '🎺', '🏀', '🛴'];
  const NAME = { '🧸': 'BAMSE', '🚂': 'TOG', '⚽': 'FOTBALL', '🎈': 'BALLONG', '🚗': 'BIL', '🥁': 'TROMME', '🎲': 'TERNING', '🧩': 'PUSLESPILL', '🐴': 'HEST', '🎺': 'TROMPET', '🏀': 'BALL', '🛴': 'SPARKESYKKEL' };
  const ART = { '🧸': 'en', '🚂': 'et', '⚽': 'en', '🎈': 'en', '🚗': 'en', '🥁': 'en', '🎲': 'en', '🧩': 'et', '🐴': 'en', '🎺': 'en', '🏀': 'en', '🛴': 'en' };
  // Steder der leker kan gjemme seg (x, y, størrelse). Møblene som tegnes etter, skjuler en del av dem.
  const SPOTS = [[190, 468, 58], [360, 474, 58], [630, 592, 54], [730, 600, 54], [955, 372, 50], [1080, 430, 54],
    [148, 618, 50], [300, 222, 40], [560, 735, 44], [1000, 668, 50], [800, 318, 40], [480, 604, 54], [150, 222, 40]];

  MG.games.leker = {
    title: 'Finn lekene',
    init(api) {
      this.t = 0; this.state = 'intro'; this.misses = 0; this.correct = 0; this.idle = 0; this.pops = [];
      const lvl = api.math(), n = lvl <= 1 ? 8 : lvl <= 2 ? 9 : lvl <= 3 ? 10 : 12;
      const spots = SPOTS.slice().sort(() => Math.random() - 0.5).slice(0, n), toys = TOYS.slice().sort(() => Math.random() - 0.5);
      this.toys = spots.map((s, i) => ({ x: s[0] + MG.rnd(-6, 6), y: s[1], s: s[2], e: toys[i % toys.length], found: false }));
      this.n = n; this.found = 0;
      api.dialog(`<div class="row2 sayrow"><h3>FINN LEKENE 🧸</h3></div><p>DRONNING SONJA HAR GJEMT ${n} LEKER I ROMMET.<br>TRYKK PÅ LEKENE NÅR DU SER DEM!</p>`,
        [['START', 1]], { sayText: `Finn lekene. Dronning Sonja har gjemt ${n} leker i rommet. Trykk på lekene når du ser dem!` })
        .then(() => { this.state = 'play'; });
    },
    down(x, y) {
      if (this.state !== 'play') return;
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
      g.fillStyle = '#f6e7c8'; g.fillRect(0, 0, 1200, 520);
      for (let x = 30; x < 1200; x += 70) { g.fillStyle = '#ecd6ad'; g.fillRect(x, 0, 10, 520); }
      g.fillStyle = '#b07a48'; g.fillRect(0, 520, 1200, 280);
      for (let y = 540; y < 800; y += 40) { g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, y, 1200, 3); }
      D.rr(380, 650, 440, 120, 50, '#c0453a'); D.rr(400, 665, 400, 90, 40, null, '#ffcf2e', 4);
      // bokhylle
      D.rr(90, 120, 280, 300, 6, '#7a4a2a', '#4d2d18', 4);
      for (let s = 0; s < 3; s++) { g.fillStyle = '#4d2d18'; g.fillRect(90, 160 + s * 90, 280, 8); for (let b = 0; b < 9; b++) if (b !== 4 && b !== 2) { g.fillStyle = ['#2f6fd6', '#e0453a', '#3e9a41', '#8e4fd6', '#ffcf2e'][(b + s) % 5]; g.fillRect(100 + b * 29, 108 + s * 90 + 40 - (b % 3) * 6, 22, 52 + (b % 3) * 6); } }
      // vindu
      D.rr(760, 70, 320, 260, 8, '#a8dcff', '#fff', 10); g.fillStyle = '#fff'; g.fillRect(915, 70, 10, 260); g.fillRect(760, 195, 320, 10);
      D.rr(740, 325, 360, 18, 4, '#fff');
      // leker (før møblene som skjuler dem)
      const hint = this.state === 'play' && this.idle > 15 ? this.toys.find(t => !t.found) : null;
      if (hint) { g.strokeStyle = '#ffcf2e'; g.lineWidth = 6; g.globalAlpha = 0.5 + 0.5 * Math.sin(this.t * 6); g.beginPath(); g.arc(hint.x, hint.y, hint.s * 0.9, 0, 7); g.stroke(); g.globalAlpha = 1; }
      for (const t of this.toys) if (!t.found) MG.emo(g, t.e, t.x, t.y, t.s);
      // gardin
      g.fillStyle = '#e0457b'; g.beginPath(); g.moveTo(920, 50); g.quadraticCurveTo(990, 200, 935, 370); g.lineTo(1000, 370); g.quadraticCurveTo(1040, 200, 1000, 50); g.closePath(); g.fill();
      g.fillStyle = '#e0457b'; g.fillRect(740, 50, 50, 330); g.fillRect(1050, 50, 50, 330);
      // sofa
      D.rr(90, 470, 340, 120, 30, '#2f6fd6', '#1c4a96', 4); D.rr(70, 540, 380, 90, 24, '#3a7de6', '#1c4a96', 4);
      g.fillStyle = '#4d2d18'; g.fillRect(90, 628, 16, 26); g.fillRect(414, 628, 16, 26);
      // bord med duk
      D.rr(560, 500, 230, 20, 4, '#7a4a2a');
      g.fillStyle = '#fff6d6'; g.beginPath(); g.moveTo(550, 505); g.lineTo(800, 505); g.lineTo(820, 590); g.lineTo(530, 590); g.closePath(); g.fill(); g.strokeStyle = '#e0bd84'; g.lineWidth = 3; g.stroke();
      MG.emo(g, '🌷', 675, 470, 50);
      // seng
      D.rr(1060, 360, 40, 290, 8, '#7a4a2a', '#4d2d18', 4);
      D.rr(840, 450, 260, 160, 16, '#fff', '#c9ccd6', 4); D.rr(840, 440, 90, 60, 20, '#ffe1ec', '#e0457b', 3);
      D.rr(830, 590, 280, 60, 10, '#8fd3ff', '#3b8ec2', 4);
      // lekekiste
      D.rr(420, 605, 120, 80, 10, '#b5523b', '#6b2f22', 4); g.fillStyle = '#ffcf2e'; g.fillRect(470, 630, 20, 14);
      // potteplante
      MG.emo(g, '🌿', 92, 610, 90); D.rr(55, 640, 75, 80, 10, '#c0653a', '#7a3a20', 4);
      // poppende leker
      for (const p of this.pops) { g.globalAlpha = 1 - p.t; MG.emo(g, p.e, p.x, p.y - p.t * 90, 60 + p.t * 40); D.label(p.n, p.x, p.y - 60 - p.t * 90, 22, '#e0457b'); g.globalAlpha = 1; }
      // lekene som er funnet, vises øverst
      let fx = 330; for (const t of this.toys) if (t.found) { MG.emo(g, t.e, fx, 30, 40); fx += 46; }
      // telling
      D.rr(20, 20, 280, 56, 28, 'rgba(18,23,54,.85)'); D.text(`🧸 ${this.found} / ${this.n}`, 160, 49, 28, '#fff');
      if (this.state === 'play') D.label(hint ? 'SE ETTER DEN SOM BLINKER!' : 'TRYKK PÅ LEKENE DU SER!', 600, 30 + 750, 24);
    }
  };
})();
