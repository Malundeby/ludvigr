// Eplejakten i frukthagen på Prestegarden: start oppe til venstre og gå i mål nede til høyre. Målet er alltid åpent.
// Hvert eple gir 10 poeng, målet gir 50, og hvert sekund trekker fra ett poeng. Pass deg for biene (tre liv). Honning får biene til å sovne.
// Vannpytter dukker opp på nye steder hver gang og kan ikke gås i.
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
      this.t = 0; this.lives = 3; this.level = 0; this.apples = 0; this.cleared = 0; this.state = 'intro'; this.flash = null; this.time = 0;
      this.loadLevel(Math.floor(Math.random() * MAZES.length));
      api.dialog('<div class="row2 sayrow"><h3>EPLEJAKTEN</h3></div><p>GÅ FRA START 🚩 TIL MÅL 🏁<br>HVERT EPLE 🍎 GIR 10 POENG, MEN TIDA TREKKER FRA.<br>PASS DEG FOR BIENE 🐝. HONNING 🍯 FÅR DEM TIL Å SOVNE.<br>VANNPYTTENE 💧 KAN DU IKKE GÅ I.<br>FANG DEN GYLNE FROSKEN 🐸 FOR 30 POENG!</p>',
        [['START', 1]], { sayText: 'Eplejakten. Gå fra start oppe til venstre til mål nede til høyre. Hvert eple gir ti poeng, men tida trekker fra. Pass deg for biene. Honning får biene til å sovne. Vannpyttene kan du ikke gå i. Fang den gylne frosken for tretti poeng. Du har tre liv.' })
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
      // start oppe til venstre og mål nede til høyre
      let best = null, worst = null;
      rows.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '#') { if (!best || x + y < best[0] + best[1]) best = [x, y]; if (!worst || x + y > worst[0] + worst[1]) worst = [x, y]; } }));
      this.start = best; this.goal = worst;
      for (const k of [best.join(','), worst.join(',')]) { this.apple.delete(k); this.honey.delete(k); }
      this.makePuddles();
      this.total = this.apple.size; this.resetActors();
    },
    // vannpytter på nye steder hver gang. De kan ikke gås i, men start, mål, bikuben og honningen er alltid fri,
    // og alle åpne ruter må fortsatt henge sammen.
    makePuddles() {
      this.puddle = new Set(); this.frog = null;
      const free = [], keep = new Set([this.start, this.goal, this.home].map(q => q.join(',')));
      for (const q of [this.start, this.goal]) for (const [dx, dy] of Object.values(DIRS)) keep.add((q[0] + dx) + ',' + (q[1] + dy));
      for (let y = 0; y < 13; y++) for (let x = 0; x < 21; x++) { const k = x + ',' + y; if (!this.wall[y][x] && !keep.has(k) && !this.honey.has(k)) free.push(k); }
      const want = 4 + this.level * 2;
      for (let tries = 0; tries < 300 && this.puddle.size < want; tries++) {
        const k = free[Math.floor(Math.random() * free.length)];
        if (this.puddle.has(k)) continue;
        this.puddle.add(k);
        if (!this.connected()) this.puddle.delete(k);
      }
      for (const k of this.puddle) this.apple.delete(k);
      this.pudShape = {}; for (const k of this.puddle) this.pudShape[k] = { rx: 19 + Math.random() * 4, ry: 15 + Math.random() * 4, a: Math.random() * 0.6 - 0.3, ph: Math.random() * 6 };
    },
    connected() {
      const seen = new Set([this.start.join(',')]), q = [this.start]; let n = 0, total = 0;
      for (let y = 0; y < 13; y++) for (let x = 0; x < 21; x++) if (this.open(x, y)) total++;
      while (q.length) { const [x, y] = q.pop(); n++; for (const [dx, dy] of Object.values(DIRS)) { const k = (x + dx) + ',' + (y + dy); if (!seen.has(k) && this.open(x + dx, y + dy)) { seen.add(k); q.push([x + dx, y + dy]); } } }
      return n === total;
    },
    resetActors() {
      this.p = { x: this.start[0], y: this.start[1], dir: null, want: null, phase: 0, ang: 0 };
      this.bees = []; for (let i = 0; i < this.th.bees; i++) this.bees.push({ x: this.home[0], y: this.home[1], dir: null, wait: 1.5 + i * 2.2, sleep: 0 });
      this.inv = 0;
    },
    ready() { this.state = 'count'; this.count = 2.2; this.api.say(this.th.name); },
    open(x, y) { return y >= 0 && y < 13 && x >= 0 && x < 21 && !this.wall[y][x] && !(this.puddle && this.puddle.has(x + ',' + y)); },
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
      this.time += dt;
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
      if (this.apple.has(key)) { this.apple.delete(key); this.apples++; a.sfx('pop'); a.fx.burst(OX + p.x * C + C / 2, OY + p.y * C + C / 2, { kind: 'spark', n: 5, speed: 90, colors: ['#ff8a70', '#fff'] }); }
      if (this.honey.has(key)) { this.honey.delete(key); a.fx.burst(OX + p.x * C + C / 2, OY + p.y * C + C / 2, { kind: 'star', n: 10, speed: 200 }); for (const b of this.bees) b.sleep = SLEEP; a.sfx('good'); this.flash = { txt: 'BIENE SOVER! 💤', t: 1.5 }; a.say('Biene sover!'); }
      this.frogTick(dt, p);
      if (this.inv > 0) this.inv -= dt;
      // biene
      for (const b of this.bees) {
        if (b.wait > 0) { b.wait -= dt; continue; }
        if (b.sleep > 0) { b.sleep -= dt; continue; }
        this.step(b, this.th.bs * (1 + 0.1 * this.api.level() + Math.min(0.3, this.time / 150)), dt, (x, y) => {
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
      if (Math.round(p.x) === this.goal[0] && Math.round(p.y) === this.goal[1]) this.end(true);
    },
    stung() {
      const a = this.api; this.lives--; a.sfx('bad');
      if (this.lives <= 0) { this.state = 'over'; a.say('Au! Du ble stukket.'); setTimeout(() => { this.state = 'play'; this.end(false); }, 1200); return; }
      this.flash = { txt: 'AU! DU BLE STUKKET!', t: 1.6 }; a.say(`Au! Du har ${this.lives} ${this.lives === 1 ? 'liv' : 'liv'} igjen.`);
      this.resetActors(); this.state = 'count'; this.count = 1.8;
    },
    score(goal) { return Math.max(0, this.apples * 10 + (this.frogs || 0) * 30 + (goal ? 50 : 0) - Math.floor(this.time)); },
    // en gylden frosk hopper av og til opp på kanten av en vannpytt. Gå dit og fang den for 30 poeng.
    frogTick(dt, p) {
      const a = this.api;
      if (this.frog) {
        this.frog.t -= dt;
        if (Math.round(p.x) === this.frog.x && Math.round(p.y) === this.frog.y) { this.frogs = (this.frogs || 0) + 1; a.sfx('coin'); a.say('Du fanget den gylne frosken!'); this.flash = { txt: 'GYLDEN FROSK! +30 🐸', t: 1.6 }; a.fx.burst(OX + this.frog.x * C + C / 2, OY + this.frog.y * C + C / 2, { kind: 'star', n: 14, speed: 240, colors: ['#ffcf2e', '#fff'] }); this.frog = null; this.frogT = 10; return; }
        if (this.frog.t <= 0) this.frog = null;
        return;
      }
      this.frogT = (this.frogT == null ? 6 : this.frogT) - dt;
      if (this.frogT > 0 || !this.puddle || !this.puddle.size) return;
      this.frogT = MG.rnd(8, 14);
      const spots = [];
      for (const k of this.puddle) { const [x, y] = k.split(',').map(Number); for (const d of Object.values(DIRS)) { const nx = x + d[0], ny = y + d[1]; if (this.open(nx, ny) && Math.hypot(nx - p.x, ny - p.y) > 3) spots.push([nx, ny, x, y]); } }
      if (!spots.length) return;
      const [x, y, px, py] = MG.pick(spots); this.frog = { x, y, px, py, t: 7, max: 7 }; a.sfx('pop');
    },
    end(goal) {
      if (this.state === 'done') return; this.state = 'done';
      const n = this.apples, sc = this.score(goal), sek = Math.floor(this.time);
      if (goal) { this.api.sfx('win'); this.api.fx.burst(OX + this.goal[0] * C + C / 2, OY + this.goal[1] * C + C / 2, { kind: 'confetti', n: 30, speed: 320 }); }
      this.api.finish({ stars: !goal ? 1 : sc >= 250 ? 3 : sc >= 120 ? 2 : 1, coins: n, score: sc,
        text: (goal ? 'DU KOM I MÅL! 🏁<br>' : 'BIENE STAKK DEG TRE GANGER.<br>') + `${n} EPLER × 10${goal ? ' + 50 FOR MÅL' : ''} − ${sek} SEKUNDER = ${sc} POENG.<br>DU SOLGTE EPLENE FOR ${n} KR.`,
        sayText: (goal ? 'Du kom i mål! ' : '') + `Du fikk ${sc} poeng, og solgte eplene for ${n} kroner.` });
    },
    draw(g) {
      const D = this.api.D, th = this.th;
      g.fillStyle = '#121736'; g.fillRect(0, 0, 1200, 800);
      // banen tegnes én gang til et bilde: bakke med sti og vegger med dybde
      const wall = this.wall, W = 21 * C, H = 13 * C, isW = (x, y) => y >= 0 && y < 13 && x >= 0 && x < 21 && wall[y][x];
      D.img(D.tex('lab' + this.level + th.name, W, H, (c, _w, _h, R) => {
        c.fillStyle = th.ground; c.fillRect(0, 0, W, H);
        for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(${R() < .5 ? '255,255,230' : '60,50,20'},${.05 + R() * .08})`; c.beginPath(); c.arc(R() * W, R() * H, 1 + R() * 3, 0, 7); c.fill(); }
        // skygger fra veggene
        c.fillStyle = 'rgba(30,40,10,.25)';
        for (let y = 0; y < 13; y++) for (let x = 0; x < 21; x++) if (wall[y][x]) c.fillRect(x * C + 8, y * C + 10, C, C);
        for (let y = 0; y < 13; y++) for (let x = 0; x < 21; x++) {
          if (!wall[y][x]) continue;
          const px = x * C, py = y * C;
          if (th.kind === 'hekk') {
            c.fillStyle = th.wall2; c.beginPath(); c.roundRect(px + (isW(x - 1, y) ? 0 : 3), py + (isW(x, y - 1) ? 0 : 3), C - (isW(x - 1, y) ? 0 : 3) - (isW(x + 1, y) ? 0 : 3), C - (isW(x, y - 1) ? 0 : 3) - (isW(x, y + 1) ? 0 : 3), 12); c.fill();
            for (let k = 0; k < 7; k++) { c.fillStyle = k % 2 ? th.wall : '#5fae52'; c.beginPath(); c.arc(px + 10 + R() * 30, py + 8 + R() * 30, 8 + R() * 6, 0, 7); c.fill(); }
            for (let k = 0; k < 6; k++) { c.fillStyle = 'rgba(230,255,190,.3)'; c.beginPath(); c.arc(px + 8 + R() * 34, py + 6 + R() * 30, 2 + R() * 3, 0, 7); c.fill(); }
            if (R() < .15) { c.fillStyle = '#fff'; c.beginPath(); c.arc(px + 12 + R() * 26, py + 12 + R() * 26, 3, 0, 7); c.fill(); }
          } else if (th.kind === 'gjerde') {
            // stolpe med planker mot naboene
            c.fillStyle = '#c9b27a'; c.fillRect(px, py, C, C);
            c.strokeStyle = '#6b4a2a'; c.lineWidth = 7; c.lineCap = 'round';
            const cx = px + C / 2, cy = py + C / 2;
            for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) if (isW(x + dx, y + dy)) { c.strokeStyle = '#6b4a2a'; c.lineWidth = 9; c.beginPath(); c.moveTo(cx, cy - 6); c.lineTo(cx + dx * C / 2, cy + dy * C / 2 - 6); c.stroke(); c.strokeStyle = th.wall; c.lineWidth = 5; c.beginPath(); c.moveTo(cx, cy - 7); c.lineTo(cx + dx * C / 2, cy + dy * C / 2 - 7); c.stroke(); c.strokeStyle = '#6b4a2a'; c.lineWidth = 9; c.beginPath(); c.moveTo(cx, cy + 8); c.lineTo(cx + dx * C / 2, cy + dy * C / 2 + 8); c.stroke(); c.strokeStyle = th.wall; c.lineWidth = 5; c.beginPath(); c.moveTo(cx, cy + 7); c.lineTo(cx + dx * C / 2, cy + dy * C / 2 + 7); c.stroke(); }
            c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.arc(cx + 3, cy + 4, 11, 0, 7); c.fill();
            const pg = c.createRadialGradient(cx - 3, cy - 3, 2, cx, cy, 11); pg.addColorStop(0, '#e8c890'); pg.addColorStop(1, '#8a5a30'); c.fillStyle = pg; c.beginPath(); c.arc(cx, cy, 10, 0, 7); c.fill(); c.strokeStyle = '#4d2d18'; c.lineWidth = 2; c.stroke();
            c.strokeStyle = 'rgba(77,45,24,.5)'; c.lineWidth = 1; c.beginPath(); c.arc(cx, cy, 5, 0, 7); c.stroke();
            if (R() < .25) { c.fillStyle = '#6aa548'; for (let k = 0; k < 4; k++) { c.beginPath(); c.ellipse(px + 6 + k * 4, py + C - 4, 2, 7, (k - 1.5) * .3, 0, 7); c.fill(); } }
          } else {
            c.fillStyle = '#4f8a35'; c.fillRect(px, py, C, C);
            for (let k = 0; k < 4; k++) { c.fillStyle = 'rgba(30,60,20,.3)'; c.beginPath(); c.arc(px + R() * C, py + R() * C, 3 + R() * 4, 0, 7); c.fill(); }
            const cx = px + C / 2, cy = py + C / 2;
            c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.arc(cx + 5, cy + 6, 21, 0, 7); c.fill();
            for (let k = 0; k < 8; k++) { const an = k * .785; c.fillStyle = th.wall2; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(an - .3) * 23, cy + Math.sin(an - .3) * 23); c.lineTo(cx + Math.cos(an + .3) * 23, cy + Math.sin(an + .3) * 23); c.fill(); }
            for (let k = 0; k < 8; k++) { const an = k * .785 + .39; c.fillStyle = th.wall; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(an - .3) * 17, cy + Math.sin(an - .3) * 17); c.lineTo(cx + Math.cos(an + .3) * 17, cy + Math.sin(an + .3) * 17); c.fill(); }
            c.fillStyle = '#3f8a4a'; c.beginPath(); c.arc(cx, cy, 8, 0, 7); c.fill(); c.fillStyle = 'rgba(200,255,200,.3)'; c.beginPath(); c.arc(cx - 3, cy - 3, 4, 0, 7); c.fill();
          }
        }
      }), OX, OY, W, H);
      g.strokeStyle = 'rgba(255,255,255,.15)'; g.lineWidth = 4; g.strokeRect(OX - 2, OY - 2, W + 4, H + 4);
      D.vignette(.15);
      for (const k of this.apple) { const [x, y] = k.split(',').map(Number); const px = OX + x * C + C / 2, py = OY + y * C + C / 2; D.shadow(px + 2, py + 12, 9, 3, .25); const ag = g.createRadialGradient(px - 4, py - 2, 1, px, py + 2, 12); ag.addColorStop(0, '#ff8a70'); ag.addColorStop(1, '#c0281e'); D.circ(px, py + 2, 10, ag, '#8a1a14', 2); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(px - 4, py - 2, 3, 2, -0.6, 0, 7); g.fill(); g.strokeStyle = '#5a3414'; g.lineWidth = 2; g.beginPath(); g.moveTo(px, py - 7); g.lineTo(px + 1, py - 12); g.stroke(); g.fillStyle = '#3e9a41'; g.beginPath(); g.ellipse(px + 6, py - 11, 6, 3, -0.5, 0, 7); g.fill(); }
      for (const k of this.honey) { const [x, y] = k.split(',').map(Number); const px = OX + x * C + C / 2, py = OY + y * C + C / 2 + Math.sin(this.t * 4) * 3; const glow = g.createRadialGradient(px, py, 2, px, py, 30); glow.addColorStop(0, 'rgba(255,210,80,.6)'); glow.addColorStop(1, 'rgba(255,210,80,0)'); g.fillStyle = glow; g.beginPath(); g.arc(px, py, 30, 0, 7); g.fill(); D.rr(px - 13, py - 12, 26, 26, 6, '#f0a81c', '#a07c1c', 3); D.gloss(px - 12, py - 11, 24, 24, 5, .6); D.rr(px - 15, py - 17, 30, 8, 3, '#a77a4a'); }
      // vannpytter
      for (const k of this.puddle || []) {
        const [x, y] = k.split(',').map(Number), px = OX + x * C + C / 2, py = OY + y * C + C / 2, sh = this.pudShape[k];
        g.save(); g.translate(px, py); g.rotate(sh.a);
        g.fillStyle = 'rgba(90,70,30,.35)'; g.beginPath(); g.ellipse(2, 3, sh.rx + 3, sh.ry + 3, 0, 0, 7); g.fill();
        const wg = g.createRadialGradient(-5, -5, 2, 0, 0, sh.rx); wg.addColorStop(0, '#bfe8ff'); wg.addColorStop(1, '#3f95d6');
        g.fillStyle = wg; g.beginPath(); g.ellipse(0, 0, sh.rx, sh.ry, 0, 0, 7); g.fill(); g.strokeStyle = '#2a6fa8'; g.lineWidth = 2; g.stroke();
        const r = (this.t * 0.6 + sh.ph) % 1; g.strokeStyle = `rgba(255,255,255,${0.6 * (1 - r)})`; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, sh.rx * r, sh.ry * r, 0, 0, 7); g.stroke();
        g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(-sh.rx * 0.4, -sh.ry * 0.4, 5, 2.5, -0.5, 0, 7); g.fill();
        g.restore();
      }
      // gylden frosk som hopper opp fra pytten
      if (this.frog) {
        const f = this.frog, u = Math.min(1, (f.max - f.t) * 3), fx = OX + (f.px + (f.x - f.px) * u) * C + C / 2, fy = OY + (f.py + (f.y - f.py) * u) * C + C / 2 - Math.sin(u * Math.PI) * 20 - Math.abs(Math.sin(this.t * 6)) * 3;
        g.globalAlpha = f.t < 1.5 ? (Math.sin(this.t * 20) > 0 ? 1 : 0.35) : 1;
        D.circ(fx, fy + 4, 15, '#e5b21a', '#8a6a10', 2); D.circ(fx - 7, fy - 8, 6, '#ffd84a', '#8a6a10', 2); D.circ(fx + 7, fy - 8, 6, '#ffd84a', '#8a6a10', 2);
        D.circ(fx - 7, fy - 8, 2.5, '#121736'); D.circ(fx + 7, fy - 8, 2.5, '#121736');
        g.strokeStyle = '#8a6a10'; g.lineWidth = 2; g.beginPath(); g.arc(fx, fy + 4, 7, 0.3, Math.PI - 0.3); g.stroke(); g.globalAlpha = 1;
        if (Math.random() < .2) this.api.fx.burst(fx + MG.rnd(-14, 14), fy + MG.rnd(-14, 10), { kind: 'star', n: 1, speed: 15, colors: ['#fff6b0'] });
      }
      // start og mål
      const sx = OX + this.start[0] * C + C / 2, sy = OY + this.start[1] * C + C / 2, gx = OX + this.goal[0] * C + C / 2, gy = OY + this.goal[1] * C + C / 2;
      D.rr(sx - 22, sy - 22, 44, 44, 10, 'rgba(126,224,129,.45)'); MG.emo(g, '🚩', sx + 8, sy - 10, 26);
      const pul = 1 + Math.sin(this.t * 5) * .08; g.save(); g.translate(gx, gy); g.scale(pul, pul);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#121736' : '#fff'; g.fillRect(-22 + i * 11, -22 + j * 11, 11, 11); }
      g.strokeStyle = '#ffcf2e'; g.lineWidth = 4; g.strokeRect(-23, -23, 46, 46); g.restore();
      D.label('MÅL', gx - 56, gy, 18, '#ffcf2e', '#121736');
      const p = this.p;
      if (!(this.inv > 0 && Math.floor(this.t * 10) % 2)) D.boy(OX + p.x * C + C / 2, OY + p.y * C + C / 2, p.ang, 0.85, this.api.shirt, p.phase);
      for (const b of this.bees) {
        const bx = OX + b.x * C + C / 2, by = OY + b.y * C + C / 2 + (b.sleep > 0 ? 0 : Math.sin(this.t * 12 + b.wait) * 3);
        g.globalAlpha = b.wait > 0 ? 0.5 : 1;
        g.fillStyle = 'rgba(255,255,255,.8)'; const fl = b.sleep > 0 ? 0 : Math.sin(this.t * 40) * 4;
        g.beginPath(); g.ellipse(bx - 8, by - 12, 9, 6 + fl, -0.4, 0, 7); g.fill(); g.beginPath(); g.ellipse(bx + 8, by - 12, 9, 6 + fl, 0.4, 0, 7); g.fill();
        g.fillStyle = '#ffcf2e'; g.beginPath(); g.ellipse(bx, by, 16, 12, 0, 0, 7); g.fill(); g.strokeStyle = '#121736'; g.lineWidth = 2; g.stroke();
        g.save(); g.beginPath(); g.ellipse(bx, by, 16, 12, 0, 0, 7); g.clip(); g.fillStyle = '#121736'; g.fillRect(bx - 4, by - 12, 5, 24); g.fillRect(bx + 5, by - 12, 5, 24); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(bx - 2, by - 6, 10, 3, 0, 0, 7); g.fill(); g.restore(); g.fillStyle = '#121736'; g.beginPath(); g.moveTo(bx - 16, by); g.lineTo(bx - 24, by + 2); g.lineTo(bx - 15, by + 5); g.fill(); D.circ(bx + 13, by - 3, 3, '#fff'); D.circ(bx + 14, by - 3, 1.6, '#121736');
        if (b.sleep > 0) D.text('z', bx + 18, by - 22 - (this.t * 20 % 10), 20, '#fff');
        g.globalAlpha = 1;
      }
      // hud
      D.rr(OX, 30, 540, 56, 28, 'rgba(255,255,255,.12)');
      D.text(`🍎 ${this.apples}   ⏱ ${Math.floor(this.time)}   ${'❤️'.repeat(Math.max(0, this.lives))}   ${this.score(false)} P`, OX + 270, 59, 26, '#fff'); if (this.state === 'play') this.api.bestBadge(OX + 720, 59, this.score(false));
      g.globalAlpha = 0.55; for (const b of this.pad()) { D.circ(b.x, b.y, 32, '#fff'); D.text({ u: '▲', d: '▼', l: '◀', r: '▶' }[b.d], b.x, b.y + 2, 26, '#121736'); } g.globalAlpha = 1;
      if (this.state === 'count') D.label(this.count > 1 ? 'KLAR...' : 'GÅ!', 600, OY + 6.5 * C, 60, '#121736', '#ffcf2e');
      if (this.flash) D.label(this.flash.txt, 600, OY + 3 * C, 44, '#e0457b');
    }
  };
})();
