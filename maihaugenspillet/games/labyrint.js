// Labyrint i eplehagen på Prestegarden: plukk alle eplene, pass deg for biene. Tre liv, tre baner.
(() => {
  const MAZES = [["#####################", "#H.......#.........H#", "#.##.###.#.###.###..#", "#.##.###.#.###.###.##", "#...................#", "#.##.#.#######.#.##.#", "#....#....B....#....#", "####.###.###.###.####", "#...................#", "#.##.###.#.#.###.##.#", "#H.#.....#P#.....#.H#", "##.................##", "#####################"], ["#####################", "#H....#.......#....H#", "#.###.#.#####.#.###.#", "#...#.....#.....#...#", "###.#.###.#.###.#.###", "#.....#...B...#.....#", "#.###.#.#####.#.###.#", "#...#.....P.....#...#", "#.#.###.#####.###.#.#", "#.#.....#...#.....#.#", "#.#####.#.#.#.#####.#", "#H........#........H#", "#####################"], ["#####################", "#H..#.....#.....#..H#", "#.#.#.###.#.###.#.#.#", "#.#...#.......#...#.#", "#.###.#.##.##.#.###.#", "#.....#...B...#.....#", "###.#.###.#.###.#.###", "#...#.....P.....#...#", "#.#.#.###.#.###.#.#.#", "#.#...#...#...#...#.#", "#.###.#.#.#.#.#.###.#", "#H......#...#......H#", "#####################"]];
  const THEMES = [
    { name: 'FRUKTHAGEN', ground: '#cfe6a8', wall: '#4f9a45', wall2: '#3f7f37', kind: 'hekk', bees: 2, bs: 3.0, chase: 0.55 },
    { name: 'GÅRDEN', ground: '#e8d6a0', wall: '#a77a4a', wall2: '#6b4a2a', kind: 'gjerde', bees: 3, bs: 3.3, chase: 0.65 },
    { name: 'SKOGEN', ground: '#b9d9a0', wall: '#2f6f3a', wall2: '#1f4f28', kind: 'skog', bees: 4, bs: 3.75, chase: 0.75 }
  ];
  const C = 50, OX = 20, OY = 110, SPEED = 5.0, SLEEP = 6;
  const DIRS = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] }, OPP = { u: 'd', d: 'u', l: 'r', r: 'l' };

  MG.games.labyrint = {
    title: 'Labyrint',
    init(api) {
      this.t = 0; this.lives = 3; this.level = 0; this.apples = 0; this.cleared = 0; this.state = 'intro'; this.flash = null;
      this.loadLevel(0);
      api.dialog('<div class="row2 sayrow"><h3>EPLEJAKTEN</h3></div><p>PLUKK ALLE EPLENE 🍎<br>PASS DEG FOR BIENE 🐝<br>HONNING 🍯 FÅR BIENE TIL Å SOVNE.<br>DU HAR 3 LIV.</p>',
        [['START', 1]], { sayText: 'Eplejakten. Plukk alle eplene og pass deg for biene. Honning får biene til å sovne. Du har tre liv. Sveip eller bruk pilene for å gå.' })
        .then(() => this.ready());
    },
    loadLevel(n) {
      this.level = n; this.th = THEMES[n]; const rows = MAZES[n];
      this.wall = rows.map(r => [...r].map(c => c === '#'));
      this.apple = new Set(); this.honey = new Set();
      rows.forEach((r, y) => [...r].forEach((c, x) => {
        if (c === 'P') this.start = [x, y];
        if (c === 'B') this.home = [x, y];
        if (c === 'H') this.honey.add(x + ',' + y);
        if (c === '.' && (x * 7 + y * 3) % 4 === 0) this.apple.add(x + ',' + y);
      }));
      this.total = this.apple.size; this.resetActors();
    },
    resetActors() {
      this.p = { x: this.start[0], y: this.start[1], dir: null, want: null, phase: 0, ang: 0 };
      this.bees = []; for (let i = 0; i < this.th.bees; i++) this.bees.push({ x: this.home[0], y: this.home[1], dir: null, wait: 1.5 + i * 2.2, sleep: 0 });
      this.inv = 0;
    },
    ready() { this.state = 'count'; this.count = 2.2; this.api.say(this.th.name); },
    open(x, y) { return y >= 0 && y < 13 && x >= 0 && x < 21 && !this.wall[y][x]; },
    setDir(d) { if (this.state === 'play' || this.state === 'count') this.p.want = d; },
    key(k, down) {
      if (!down) return;
      const m = { arrowup: 'u', w: 'u', arrowdown: 'd', s: 'd', arrowleft: 'l', a: 'l', arrowright: 'r', d: 'r' }[k.toLowerCase()];
      if (m) this.setDir(m);
    },
    down(x, y) {
      this.sw = [x, y];
      // knappene nede til høyre
      for (const b of this.pad()) if (Math.hypot(x - b.x, y - b.y) < 34) { this.setDir(b.d); this.sw = null; return; }
    },
    move(x, y) {
      if (!this.sw) return; const dx = x - this.sw[0], dy = y - this.sw[1];
      if (Math.hypot(dx, dy) > 28) { this.setDir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'r' : 'l') : (dy > 0 ? 'd' : 'u')); this.sw = [x, y]; }
    },
    up() { this.sw = null; },
    pad() { return [{ d: 'u', x: 1132, y: 560 }, { d: 'd', x: 1132, y: 680 }, { d: 'l', x: 1098, y: 620 }, { d: 'r', x: 1166, y: 620 }]; },
    // flytter en figur langs rutenettet; velger ny retning når den står midt i en rute
    step(o, sp, dt, choose) {
      let left = sp * dt;
      while (left > 0) {
        const cx = Math.round(o.x), cy = Math.round(o.y), at = Math.abs(o.x - cx) < 1e-6 && Math.abs(o.y - cy) < 1e-6;
        if (at) {
          o.x = cx; o.y = cy; const nd = choose(cx, cy);
          if (!nd) { o.dir = null; return; }
          o.dir = nd;
        }
        if (!o.dir) return;
        const [dx, dy] = DIRS[o.dir];
        // avstand til neste rutemidte i fartsretningen
        const frac = dx ? (dx > 0 ? Math.ceil(o.x + 1e-9) - o.x : o.x - Math.floor(o.x - 1e-9)) : (dy > 0 ? Math.ceil(o.y + 1e-9) - o.y : o.y - Math.floor(o.y - 1e-9));
        const d = Math.min(left, frac || 1);
        o.x += dx * d; o.y += dy * d; left -= d;
        if (Math.abs(o.x - Math.round(o.x)) < 1e-6) o.x = Math.round(o.x);
        if (Math.abs(o.y - Math.round(o.y)) < 1e-6) o.y = Math.round(o.y);
      }
    },
    update(dt) {
      const a = this.api; this.t += dt;
      if (this.flash) { this.flash.t -= dt; if (this.flash.t <= 0) this.flash = null; }
      if (this.state === 'count') { this.count -= dt; if (this.count <= 0) this.state = 'play'; return; }
      if (this.state !== 'play') return;
      const p = this.p;
      // gutten: snu med en gang hvis man vil tilbake
      if (p.want && p.dir && p.want === OPP[p.dir]) p.dir = p.want;
      const moved0 = [p.x, p.y];
      this.step(p, SPEED, dt, (x, y) => {
        if (p.want && this.open(x + DIRS[p.want][0], y + DIRS[p.want][1])) return p.want;
        if (p.dir && this.open(x + DIRS[p.dir][0], y + DIRS[p.dir][1])) return p.dir;
        return null;
      });
      if (p.x !== moved0[0] || p.y !== moved0[1]) { p.phase += dt * 12; const dd = DIRS[p.dir] || [p.x - moved0[0], p.y - moved0[1]]; p.ang = Math.atan2(dd[0], -dd[1]); }
      const key = Math.round(p.x) + ',' + Math.round(p.y);
      if (this.apple.has(key)) { this.apple.delete(key); this.apples++; a.sfx('pop'); }
      if (this.honey.has(key)) { this.honey.delete(key); for (const b of this.bees) b.sleep = SLEEP; a.sfx('good'); this.flash = { txt: 'BIENE SOVER! 💤', t: 1.5 }; a.say('Biene sover!'); }
      if (this.inv > 0) this.inv -= dt;
      // biene
      for (const b of this.bees) {
        if (b.wait > 0) { b.wait -= dt; continue; }
        if (b.sleep > 0) { b.sleep -= dt; continue; }
        this.step(b, this.th.bs, dt, (x, y) => {
          const opts = Object.keys(DIRS).filter(d => this.open(x + DIRS[d][0], y + DIRS[d][1]) && d !== OPP[b.dir]);
          const all = opts.length ? opts : Object.keys(DIRS).filter(d => this.open(x + DIRS[d][0], y + DIRS[d][1]));
          if (Math.random() < this.th.chase) {
            let best = all[0], bd = 1e9;
            for (const d of all) { const dd = Math.hypot(x + DIRS[d][0] - p.x, y + DIRS[d][1] - p.y); if (dd < bd) { bd = dd; best = d; } }
            return best;
          }
          return all[Math.floor(Math.random() * all.length)];
        });
        if (this.inv <= 0 && Math.hypot(b.x - p.x, b.y - p.y) < 0.65) return this.stung();
      }
      if (this.apple.size === 0) this.clear();
    },
    stung() {
      const a = this.api; this.lives--; a.sfx('bad');
      if (this.lives <= 0) { this.state = 'over'; a.say('Au! Du ble stukket.'); setTimeout(() => this.end(false), 1200); return; }
      this.flash = { txt: 'AU! DU BLE STUKKET!', t: 1.6 }; a.say(`Au! Du har ${this.lives} ${this.lives === 1 ? 'liv' : 'liv'} igjen.`);
      this.resetActors(); this.state = 'count'; this.count = 1.8;
    },
    async clear() {
      const a = this.api; this.state = 'between'; this.cleared++; a.sfx('win');
      if (this.level === 2) return this.end(true);
      await a.dialog(`<div class="row2 sayrow"><h3>BANE ${this.level + 1} FERDIG!</h3></div><p>NESTE BANE: ${THEMES[this.level + 1].name}</p>`, [['VIDERE', 1]],
        { sayText: `Bane ${this.level + 1} ferdig! Neste bane er ${THEMES[this.level + 1].name.toLowerCase()}.` });
      this.loadLevel(this.level + 1); this.ready();
    },
    end(all) {
      const n = this.apples, stars = this.cleared;
      this.api.finish({ stars, coins: n, text: (all ? 'DU KLARTE ALLE TRE BANENE!<br>' : `DU KLARTE ${this.cleared} AV 3 BANER.<br>`) + `DU PLUKKET ${n} EPLER OG SOLGTE DEM FOR ${n} KR.` });
    },
    draw(g) {
      const D = this.api.D, th = this.th;
      g.fillStyle = '#121736'; g.fillRect(0, 0, 1200, 800);
      g.fillStyle = th.ground; g.fillRect(OX, OY, 21 * C, 13 * C);
      for (let y = 0; y < 13; y++) for (let x = 0; x < 21; x++) {
        if (!this.wall[y][x]) continue;
        const px = OX + x * C, py = OY + y * C;
        if (th.kind === 'hekk') { D.rr(px + 2, py + 2, C - 4, C - 4, 14, th.wall); D.circ(px + 16, py + 18, 9, th.wall2); D.circ(px + 36, py + 34, 8, th.wall2); }
        else if (th.kind === 'gjerde') { g.fillStyle = '#d9c38a'; g.fillRect(px, py, C, C); D.rr(px + 6, py + 6, C - 12, C - 12, 6, th.wall, th.wall2, 3); g.strokeStyle = th.wall2; g.lineWidth = 2; g.beginPath(); g.moveTo(px + 8, py + C / 2); g.lineTo(px + C - 8, py + C / 2); g.stroke(); }
        else { g.fillStyle = '#5f9b3c'; g.fillRect(px, py, C, C); g.fillStyle = th.wall; g.beginPath(); g.moveTo(px + C / 2, py + 3); g.lineTo(px + C - 6, py + C - 8); g.lineTo(px + 6, py + C - 8); g.closePath(); g.fill(); g.fillStyle = '#6b4a2a'; g.fillRect(px + C / 2 - 4, py + C - 10, 8, 8); }
      }
      for (const k of this.apple) { const [x, y] = k.split(',').map(Number); const px = OX + x * C + C / 2, py = OY + y * C + C / 2; D.circ(px, py + 2, 10, '#e0453a', '#9a2a20', 2); g.fillStyle = '#3e9a41'; g.beginPath(); g.ellipse(px + 5, py - 10, 6, 3, -0.5, 0, 7); g.fill(); }
      for (const k of this.honey) { const [x, y] = k.split(',').map(Number); const px = OX + x * C + C / 2, py = OY + y * C + C / 2 + Math.sin(this.t * 4) * 3; D.rr(px - 13, py - 12, 26, 26, 6, '#f0a81c', '#a07c1c', 3); D.rr(px - 15, py - 17, 30, 8, 3, '#a77a4a'); }
      const p = this.p;
      if (!(this.inv > 0 && Math.floor(this.t * 10) % 2)) D.boy(OX + p.x * C + C / 2, OY + p.y * C + C / 2, p.ang, 0.85, this.api.shirt, p.phase);
      for (const b of this.bees) {
        const bx = OX + b.x * C + C / 2, by = OY + b.y * C + C / 2 + (b.sleep > 0 ? 0 : Math.sin(this.t * 12 + b.wait) * 3);
        g.globalAlpha = b.wait > 0 ? 0.5 : 1;
        g.fillStyle = 'rgba(255,255,255,.8)'; const fl = b.sleep > 0 ? 0 : Math.sin(this.t * 40) * 4;
        g.beginPath(); g.ellipse(bx - 8, by - 12, 9, 6 + fl, -0.4, 0, 7); g.fill(); g.beginPath(); g.ellipse(bx + 8, by - 12, 9, 6 + fl, 0.4, 0, 7); g.fill();
        g.fillStyle = '#ffcf2e'; g.beginPath(); g.ellipse(bx, by, 16, 12, 0, 0, 7); g.fill(); g.strokeStyle = '#121736'; g.lineWidth = 2; g.stroke();
        g.fillStyle = '#121736'; g.fillRect(bx - 4, by - 11, 4, 22); g.fillRect(bx + 5, by - 10, 4, 20);
        if (b.sleep > 0) D.text('z', bx + 18, by - 22 - (this.t * 20 % 10), 20, '#fff');
        g.globalAlpha = 1;
      }
      // hud
      D.rr(OX, 30, 540, 56, 28, 'rgba(255,255,255,.12)');
      D.text(`${th.name}   🍎 ${this.total - this.apple.size} / ${this.total}   ${'❤️'.repeat(Math.max(0, this.lives))}`, OX + 270, 59, 26, '#fff');
      g.globalAlpha = 0.55; for (const b of this.pad()) { D.circ(b.x, b.y, 32, '#fff'); D.text({ u: '▲', d: '▼', l: '◀', r: '▶' }[b.d], b.x, b.y + 2, 26, '#121736'); } g.globalAlpha = 1;
      if (this.state === 'count') D.label(this.count > 1 ? 'KLAR...' : 'GÅ!', 600, OY + 6.5 * C, 60, '#121736', '#ffcf2e');
      if (this.flash) D.label(this.flash.txt, 600, OY + 3 * C, 44, '#e0457b');
    }
  };
})();
