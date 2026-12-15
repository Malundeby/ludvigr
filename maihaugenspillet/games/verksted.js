// Sledeverkstedet: her setter Nils selv delene på julenissens slede.
// 1) Delene man har funnet, ligger på arbeidsbenken. Dra en del til stedet som lyser på sleden.
// 2) Fest den: hamre, skru, knyt, rist, mal eller pakk gaver, alt etter hva slags del det er.
// 3) Deler som sitter på, er leker: trykk på dem. Så kan man ta sleden ut på prøvetur (games/flytur.js).
// G.deler er delene man eier. G.plass er delene som er satt på sleden.
// opts: { G, welcome(), nextBuy(), buy() → { ok, text }, hint() → { ok, text }, hintPrice(), placed(id), done() }
(() => {
  const K = '#1b1b2f', SX = 440, SY = 478, SS = 1.18;
  const { sled, julenisse, reindeer, star } = JUL.draw, U = JUL.ui;
  const PART = JUL.PART, PARTS = JUL.PARTS;
  const cap = t => t[0].toUpperCase() + t.slice(1);

  // a: midten av delen på sleden (i sledens egne mål). r: omtrent hvor stor den er. w: hvordan den festes.
  const INFO = {
    setet: { a: [-40, -14], r: 170, w: 'spiker', n: [[-150, -22], [-40, -22], [70, -22]], ord: 1, si: 'TRYKK PÅ SETET!' },
    meiH: { a: [0, 22], r: 235, w: 'spiker', n: [[-150, 30], [-40, 30], [70, 30]], ord: 2, si: 'NÅ KAN SLEDEN GLI!' },
    meiV: { a: [-22, 4], r: 235, w: 'spiker', n: [[-150, 8], [-30, 8], [90, 8]], ord: 3, si: 'TO MEIER ER BEDRE ENN ÉN!' },
    rygg: { a: [-170, -110], r: 90, w: 'spiker', n: [[-188, -70], [-186, -115], [-160, -160]], ord: 4, si: 'GODT Å LENE SEG TILBAKE!' },
    fot: { a: [145, 2], r: 50, w: 'spiker', n: [[120, 4], [145, 4], [170, 4]], ord: 5, si: 'HER KAN JEG HVILE FØTTENE!' },
    skjaera: { a: [196, -40], r: 85, w: 'spiker', n: [[176, 8], [200, -30], [206, -74]], ord: 6, si: 'SÅ FIN SNUTE SLEDEN FIKK!' },
    styre: { a: [142, -62], r: 60, w: 'skru', ord: 7, si: 'NÅ KAN VI SVINGE!' },
    rod: { a: [-40, -30], r: 60, w: 'maling', ord: 8, si: 'RØD SOM EN LUE! SÅ FIN!' },
    gull: { a: [-40, -30], r: 60, w: 'maling', ord: 9, si: 'DET SKINNER!' },
    pute: { a: [-92, -62], r: 95, w: 'rist', n: [[-140, -62], [-90, -62], [-40, -62]], ord: 10, si: 'MYKT OG GODT!' },
    teppe: { a: [0, -30], r: 55, w: 'rist', n: [[-20, -40], [4, -20], [24, -40]], ord: 11, si: 'NÅ FRYSER JEG IKKE!' },
    sekk: { a: [-152, -122], r: 80, w: 'gaver', n: [[-300, 60], [-60, 70], [190, 70]], ord: 12, si: 'FULL SEKK! HO HO HO!' },
    bjelleklang: { a: [-40, 12], r: 145, w: 'knute', n: [[-176, 4], [94, 4]], ord: 13, si: 'KLING KLANG!' },
    lykt: { a: [170, -84], r: 50, w: 'skru', ord: 14, si: 'TRYKK PÅ LYKTA, SÅ SLUKKER LYSET!' },
    horn: { a: [-106, -32], r: 48, w: 'skru', ord: 15, si: 'TRYKK PÅ HORNET! TUUUT!' },
    kompass: { a: [94, -24], r: 22, w: 'skru', ord: 16, si: 'NÅ FINNER VI VEIEN!' },
    nokkel: { a: [166, -30], r: 28, w: 'skru', ord: 17, si: 'VRI OM NØKKELEN! BRRRM!' },
    kart: { a: [40, -62], r: 34, w: 'rist', n: [[30, -62], [50, -62]], ord: 18, si: 'KART OVER HELE VERDEN!' },
    reinbjelle: { a: [222, -66], r: 24, w: 'knute', n: [[222, -86], [222, -60]], ord: 19, si: 'DEN HØRER REINSDYRENE!' },
    tommer: { a: [130, -52], r: 160, w: 'knute', n: [[-20, -60], [140, -50]], ord: 20, si: 'PTRO! NÅ KOMMER RUDOLF!' },
    sele: { a: [250, -44], r: 60, w: 'knute', n: [[204, -30], [290, -34]], ord: 21, si: 'NÅ KAN REINSDYRENE DRA!' },
    flagg: { a: [-176, -206], r: 55, w: 'skru', ord: 22, si: 'HURRA!' },
    stjerne: { a: [-204, -248], r: 30, w: 'skru', ord: 23, si: 'DEN LYSER FOR OSS!' },
    stov: { a: [-20, -70], r: 60, w: 'stov', ord: 24, si: 'NÅ KAN SLEDEN FLY!' }
  };
  const WORK = { spiker: 'HAMRE! TRYKK PÅ SPIKERNE!', skru: 'SKRU! DRA FINGEREN RUNDT!', maling: 'MAL HELE SLEDEN!', rist: 'BANK PÅ DEN, SÅ BLIR DEN MYK!', gaver: 'TRYKK PÅ GAVENE!', knute: 'KNYT! TRYKK PÅ SLØYFENE!', stov: 'DRYSS STJERNESTØV OVER SLEDEN!' };
  const onScr = ([x, y]) => [SX + x * SS, SY + y * SS];
  const starY = G => (G.plass.includes('flagg') ? -250 : -196);
  const anchor = (id, G) => id === 'stjerne' ? [-204, starY(G)] : INFO[id].a;
  // steder som kan males, for hver del som kan males
  const PAINT = { setet: [[-180, -20], [-140, -20], [-100, -14], [-60, -14], [-20, -14], [20, -14], [60, -14], [100, -24]], rygg: [[-186, -70], [-188, -110], [-170, -150]], skjaera: [[186, 4], [204, -34], [208, -76]] };

  const btn = (x, y, w, h, txt, col, size) => ({ x, y, w, h, txt, col, size: size || 22 });

  MG.games.slede = {
    title: 'Sledeverkstedet', pauseOnDialog: false, noAutoFx: true,
    init(api) {
      const o = this.o = api.opts, G = this.G = o.G;
      G.plass = (G.plass || []).filter(id => G.deler.includes(id));
      this.t = 0; this.msg = ''; this.shown = 0; this.drag = null; this.work = null; this.snap = null; this.act = {}; this.press = null;
      this.jump = 0; this.nils = 0; this.rein = 0; this.reinWant = false; this.sit = false; this.dark = 0; this.darkWant = false; this.shake = 0; this.slide = 0; this.notes = []; this.toss = []; this.info = false; this.flames = [];
      this.mouse = { x: 0, on: 0 }; this.cat = 0; this.fireBoost = 0; this.drop = {}; this.paintLayer = null;
      const el = document.createElement('div'); el.style.cssText = 'position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none';
      const say = document.createElement('button'); say.type = 'button'; say.className = 'sayb'; say.innerHTML = MG.SAY_SVG; say.setAttribute('aria-label', 'Les opp'); say.style.cssText = 'position:absolute;left:10px;top:10px;pointer-events:auto';
      say.onclick = e => { e.stopPropagation(); api.say(this.msg); }; el.appendChild(say); api.layer(el);
      const left = this.todo().length, first = !G.plass.length && left > 1;
      this.say(first ? `HEI, NILS! JEG HAR PUSSET ALLE ${left} DELENE. NÅ KAN DU SETTE DEM PÅ SLEDEN SELV!` : left ? `DU HAR ${left === 1 ? 'EN NY DEL' : left + ' NYE DELER'}! DRA ${left === 1 ? 'DEN' : 'DEM'} TIL SLEDEN.` : this.full() ? (G.ferdig ? 'SLEDEN ER HEL! VIL DU FLY EN TUR TIL?' : 'ALLE DELENE ER PÅ! TRYKK PÅ FLY!') : o.welcome());
      api.sfx('bells');
    },
    say(text, snd) { this.msg = text; this.shown = 0; if (snd) this.api.sfx(snd); },
    has(id) { return this.G.plass.includes(id); },
    full() { return this.G.plass.length >= 24; },
    // delene som ligger på benken, med de bærende delene først
    todo() { return this.G.deler.filter(id => !this.G.plass.includes(id)).sort((a, b) => INFO[a].ord - INFO[b].ord); },
    cards() { return this.todo().slice(0, 9).map((id, i, a) => ({ id, x: 600 + (i - (a.length - 1) / 2) * 126, y: 700 })); },
    tiles() { return PARTS.map((p, i) => ({ p, x: 112 + (i % 12) * 89, y: 664 + Math.floor(i / 12) * 80 })); },
    buttons() {
      const o = this.o, nx = o.nextBuy(), hp = o.hintPrice(), b = [];
      if (this.full()) b.push(Object.assign(btn(905, 18, 280, 96, this.G.ferdig ? '🦌 FLY EN TUR' : '🦌 FLY!', '#ffcf2e', 36), { k: 'fly', pulse: 1 }));
      else b.push(Object.assign(btn(905, 18, 280, 64, '🛷 PRØVETUR', '#ffcf2e', 27), { k: 'fly' }));
      let y = this.full() ? 126 : 94;
      if (nx) { b.push(Object.assign(btn(905, y, 280, 58, `🛒 ${nx.name.toUpperCase()} ${nx.price} KR`, '#7ee081', 19), { k: 'buy' })); y += 68; }
      if (!this.full()) { b.push(Object.assign(btn(905, y, 136, 54, hp ? `💡 ${hp} KR` : '💡 HINT', '#8fd3ff', 20), { k: 'hint' })); b.push(Object.assign(btn(1049, y, 136, 54, this.info ? '✕ LUKK' : '🔍 DELER', '#8fd3ff', 20), { k: 'info' })); y += 64; }
      const small = [['📅', 'kalender'], ['🎬', 'intro'], ['⚙️', 'innst']]; if (this.G.ferdig) small.unshift(['📜', 'diplom']);
      small.forEach(([e, k], i) => b.push(Object.assign(btn(1185 - (small.length - i) * 66 + 8, y, 58, 52, e, 'rgba(255,255,255,.85)', 28), { k })));
      return b;
    },
    go(name) { if (this.done) return; this.done = true; this.api.clearPanel(); this.api.close({ next: name }); },
    button(k) {
      const o = this.o, a = this.api;
      if (k === 'buy') { const r = o.buy(); if (r.ok) { this.jump = 1; const id = this.G.deler[this.G.deler.length - 1]; if (!this.G.venter.includes(id)) this.drop[id] = 0; a.fx.burst(1080, 420, { kind: 'star', n: 20, speed: 320 }); this.info = false; } this.say(r.text.toUpperCase(), r.ok ? 'fanfare' : 'bad'); a.refreshCoins(); return; }
      if (k === 'hint') { const r = o.hint(); this.say(r.text.toUpperCase(), r.ok ? 'pop' : 'bad'); a.refreshCoins(); return; }
      if (k === 'info') { this.info = !this.info; a.sfx('tick'); if (this.info) this.say('TRYKK PÅ EN DEL, SÅ SIER JEG HVOR DEN ER.'); return; }
      if (k === 'fly') {
        if (this.G.plass.length < 3) { this.say(this.todo().length ? 'SLEDEN MÅ HA MINST TRE DELER FØRST. DRA DEM PÅ!' : 'VI MÅ HA MINST TRE DELER FØR VI KAN PRØVE SLEDEN!', 'bad'); return; }
        a.sfx('bells'); this.go(this.full() && !this.G.ferdig ? 'finale' : 'flytur'); return;
      }
      a.sfx('tick'); this.go(k);
    },
    // ---------- fingeren ----------
    down(x, y) {
      if (this.snap) return;
      this.press = { x, y };
      for (const b of this.buttons()) if (x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h) { if (!this.work) { b.hit = 1; this.button(b.k); } else this.say(WORK[this.work.w], 'tick'); return; }
      if (this.work) { this.workDown(x, y); return; }
      if (!this.info) for (const c of this.cards()) if (Math.abs(x - c.x) < 62 && Math.abs(y - c.y) < 82) { this.drag = { id: c.id, x, y, hx: c.x, hy: c.y, moved: 0 }; this.api.sfx('pop'); return; }
      if (this.info || !this.todo().length) for (const tl of this.tiles()) if (Math.abs(x - tl.x) < 43 && Math.abs(y - tl.y) < 39) { this.tell(tl.p); return; }
      this.poke(x, y);
    },
    move(x, y) {
      const d = this.drag;
      if (d) {
        d.moved = Math.max(d.moved, Math.hypot(x - this.press.x, y - this.press.y)); d.x = x; d.y = y;
        // nær nok: delen smekker på plass av seg selv
        if (this.near(d) < 46) this.fit(d);
        return;
      }
      if (this.work) this.workMove(x, y);
    },
    up() {
      const d = this.drag; this.press = null; if (this.work) this.work.last = null;
      if (!d) return; this.drag = null;
      if (d.moved < 14) { this.say(`DET ER ${PART[d.id].name.toUpperCase()}. DRA TIL DET SOM LYSER!`, 'tick'); this.drop[d.id] = .6; return; }
      if (this.near(d) < 150) { this.fit(d); return; }
      this.toss.push({ id: d.id, x: d.x, y: d.y, tx: d.hx, ty: d.hy, t: 0 }); this.api.sfx('boing');
      this.say('NESTEN! DRA DEN TIL DET SOM LYSER.');
    },
    near(d) { const [ax, ay] = onScr(anchor(d.id, this.G)); const whole = ['rod', 'gull', 'stov'].includes(d.id); return Math.hypot(d.x - ax, d.y - 30 - ay) * (whole ? .5 : 1); },
    fit(d) {
      const id = d.id, I = INFO[id]; this.drag = null;
      if (I.w === 'maling' && !Object.keys(PAINT).some(k => this.has(k))) {
        if (this.todo().some(k => PAINT[k])) { this.toss.push({ id, x: d.x, y: d.y, tx: d.hx, ty: d.hy, t: 0 }); this.say('VI MÅ HA NOE Å MALE PÅ FØRST! SETT PÅ SETET.', 'boing'); return; }
        this.finishPart(id); return;
      }
      const [ax, ay] = onScr(anchor(id, this.G));
      this.snap = { id, x: d.x, y: d.y - 30, tx: ax, ty: ay, t: 0 };
    },
    startWork(id) {
      const I = INFO[id], w = this.work = { id, w: I.w, t: 0, last: null, sum: 0, hits: [], swing: 0 };
      if (I.n) w.n = (id === 'stjerne' ? [[-204, starY(this.G)]] : I.n).map(p => ({ p: onScr(p), k: 0 }));
      if (I.w === 'maling') this.paintStart(id);
      this.say(WORK[I.w]); this.api.sfx('hammer');
      const [ax, ay] = onScr(anchor(id, this.G)); this.api.fx.ring(ax, ay, '#ffcf2e', 90); this.api.fx.burst(ax, ay, { kind: 'spark', n: 12, speed: 260 });
    },
    workDown(x, y) {
      const w = this.work, a = this.api;
      if (w.n) {
        let best = null, bd = 95; for (const n of w.n) { if (n.k >= 1) continue; const d = Math.hypot(n.p[0] - x, n.p[1] - y); if (d < bd) { bd = d; best = n; } }
        if (!best) return;
        const [nx, ny] = best.p; w.swing = 1; w.at = [nx, ny];
        if (w.w === 'spiker') { best.k = Math.min(1, best.k + .5); a.sfx('hammer'); a.fx.burst(nx, ny, { kind: 'spark', n: 9, speed: 260 }); this.shake = .12; }
        else if (w.w === 'rist') { best.k = 1; a.sfx('puff'); a.fx.burst(nx, ny, { kind: 'puff', n: 7, speed: 150 }); }
        else if (w.w === 'knute') { best.k = 1; a.sfx('good'); a.fx.burst(nx, ny, { kind: 'star', n: 8, speed: 180 }); }
        else if (w.w === 'gaver') { best.k = 1; a.sfx('whoosh'); const [sx, sy] = onScr([-150, -150]); this.toss.push({ em: best.em || '🎁', x: nx, y: ny, tx: sx, ty: sy, t: 0, arc: 1 }); }
        if (w.n.every(n => n.k >= 1)) w.end = .35;
      } else this.workMove(x, y);
    },
    workMove(x, y) {
      const w = this.work, a = this.api; if (!this.press || w.n || w.end) return;
      const l = w.last; w.last = [x, y];
      const d = l ? Math.hypot(x - l[0], y - l[1]) : 0;
      if (w.w === 'skru') {
        // alle bevegelser teller, så det er lett å få til
        w.sum += d / 700; w.ang = (w.ang || 0) + d / 45; w.tick = (w.tick || 0) + d; if (w.tick > 70) { w.tick = 0; a.sfx('skru'); }
      } else if (w.w === 'stov') {
        w.sum += d / 1500; if (Math.random() < .6) a.fx.burst(x, y, { kind: 'star', n: 2, speed: 120, colors: ['#fff6a8', '#ffcf2e', '#bfe6ff', '#ffd0ea'] }); w.tick = (w.tick || 0) + d; if (w.tick > 160) { w.tick = 0; a.sfx('glitter'); }
      } else if (w.w === 'maling') this.paintAt(x, y, l);
      if (w.sum >= 1 && !w.end) w.end = .3;
    },
    // ---------- maling: den nye fargen kommer fram der penselen går ----------
    paintStart(id) {
      const mk = () => { const c = document.createElement('canvas'); c.width = 1200; c.height = 480; return c; };
      const L = this.paintLayer = { id, sled: mk(), mask: mk(), out: mk(), pts: [], col: id === 'rod' ? '#d23a2c' : '#f2c230' };
      const c = L.sled.getContext('2d'); c.translate(0, -120); sled(c, SX, SY, SS, q => this.has(q) || q === id, { t: 0, only: true });
      for (const k in PAINT) if (this.has(k)) for (const p of PAINT[k]) L.pts.push({ p: onScr(p), on: false });
    },
    paintAt(x, y, l) {
      const L = this.paintLayer, w = this.work; y -= 10;
      const m = L.mask.getContext('2d'); m.lineCap = 'round'; m.lineWidth = 92; m.strokeStyle = '#000'; m.beginPath(); m.moveTo(l ? l[0] : x, (l ? l[1] - 10 : y) - 120); m.lineTo(x + .1, y - 120); m.stroke();
      const c = L.out.getContext('2d'); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, 1200, 480); c.drawImage(L.sled, 0, 0); c.globalCompositeOperation = 'destination-in'; c.drawImage(L.mask, 0, 0);
      let n = 0; for (const q of L.pts) { if (!q.on && Math.hypot(q.p[0] - x, q.p[1] - y) < 62) { q.on = true; this.api.sfx('puff'); this.api.fx.burst(q.p[0], q.p[1], { kind: 'splash', n: 4, speed: 120, colors: [L.col] }); } if (q.on) n++; }
      w.sum = L.pts.length ? n / (L.pts.length * .9) : 1;
    },
    finishPart(id) {
      const G = this.G, a = this.api, [ax, ay] = onScr(anchor(id, G));
      this.work = null; this.paintLayer = null; if (!G.plass.includes(id)) G.plass.push(id);
      this.jump = 1; this.nils = 1; this.act[id] = this.t;
      a.sfx('fanfare'); a.fx.burst(ax, ay, { kind: 'star', n: 22, speed: 380 }); a.fx.burst(ax, ay, { kind: 'confetti', n: 26, speed: 340 }); a.fx.float(ax, ay - 70, 'BRA!', '#7ee081');
      if (this.o.placed) this.o.placed(id);
      if (id === 'tommer' || id === 'sele') this.reinWant = true;
      this.say(this.full() ? 'SLEDEN ER HEL! DU KLARTE DET, NILS! TRYKK PÅ FLY!' : INFO[id].si + (this.todo().length ? '' : ' NÅ KAN DU LEKE MED SLEDEN!'));
      if (this.full()) { for (let i = 0; i < 6; i++) setTimeout(() => { if (!this.dead) a.fx.burst(200 + Math.random() * 700, 150 + Math.random() * 250, { kind: 'confetti', n: 26, speed: 380 }); }, i * 260); }
    },
    // ---------- lek: trykk på ting i verkstedet ----------
    note(x, y) { for (let i = 0; i < 3; i++) this.notes.push({ x: x + i * 22, y: y - i * 10, t: -i * .15, ch: i % 2 ? '🎵' : '🎶' }); },
    poke(x, y) {
      const a = this.api, G = this.G;
      let best = null, bd = 64;
      for (const id of G.plass) { if (['rod', 'gull', 'stov'].includes(id)) continue; const [ax, ay] = onScr(anchor(id, G)); const d = Math.hypot(ax - x, ay - y); if (d < bd) { bd = d; best = id; } }
      if (!best && this.has('setet') && x > 190 && x < 590 && y > 410 && y < 520) best = 'setet';
      if (best) { this.act[best] = this.t; return this.toy(best, ...onScr(anchor(best, G))); }
      if (Math.abs(x - 1105) < 75 && y > 380 && y < 620) { this.jump = 1; this.say('HO HO HO!', 'hoho'); return; }
      if (Math.abs(x - 95) < 60 && y > 400 && y < 620) { this.nils = 1; a.sfx('boing'); return; }
      if (x > 850 && x < 1030 && y > 380 && y < 570) { this.fireBoost = 1; a.sfx('puff'); a.fx.burst(940, 520, { kind: 'spark', n: 20, speed: 320, up: 200, colors: ['#ffcf2e', '#ff8a1e', '#ff5a3a'] }); return; }
      if (x > 735 && x < 850 && y > 540 && y < 610) { this.cat = 1; a.sfx('mjau'); this.notes.push({ x: 800, y: 530, t: 0, ch: '❤️' }); return; }
      if (x > 50 && x < 250 && y > 90 && y < 290) { a.sfx('bells'); a.fx.burst(x, y, { kind: 'puff', n: 8, speed: 120 }); return; }
      if (x < 80 && y > 540 && y < 610) { this.mouse.on = 2.5; a.sfx('pip'); return; }
      a.fx.burst(x, y, { kind: 'spark', n: 5, speed: 100 });
    },
    toy(id, x, y) {
      const a = this.api, fx = a.fx;
      if (id === 'horn') { a.sfx('tut'); fx.ring(x - 40, y, '#ffcf2e', 110); this.note(x - 60, y - 30); this.jump = .6; }
      else if (id === 'bjelleklang' || id === 'reinbjelle') { a.sfx('bells'); this.note(x, y - 40); if (id === 'reinbjelle') this.reinWant = !this.reinWant; }
      else if (id === 'lykt') { this.darkWant = !this.darkWant; a.sfx('tick'); }
      else if (id === 'kompass') { a.sfx('skru'); fx.ring(x, y, '#8fd3ff', 60); }
      else if (id === 'kart') { a.sfx('puff'); this.mapT = 2.6; }
      else if (id === 'stjerne') { a.sfx('glitter'); fx.burst(x, y, { kind: 'star', n: 26, speed: 420 }); }
      else if (id === 'flagg') { a.sfx('happy'); fx.burst(x, y, { kind: 'confetti', n: 30, speed: 380 }); this.jump = .8; }
      else if (id === 'sekk') { a.sfx('pop'); const em = MG.pick(['🧸', '🚂', '⚽', '🪁', '🎨', '🦖', '🚒', '🪀', '🎺', '🤖']); this.toss.push({ em, x, y: y - 60, tx: 1105, ty: 430, t: 0, arc: 1, take: 1 }); }
      else if (id === 'pute' || id === 'teppe') { a.sfx('boing'); fx.burst(x, y, { kind: 'puff', n: 10, speed: 160 }); if (id === 'pute') { this.sit = !this.sit; this.nils = 1; } }
      else if (id === 'setet' || id === 'fot') { this.sit = !this.sit; this.nils = 1; a.sfx('boing'); }
      else if (id === 'nokkel') { a.sfx('motor'); this.shake = 1; fx.burst(SX - 250, SY + 10, { kind: 'puff', n: 14, speed: 240, dir: Math.PI }); }
      else if (id === 'tommer' || id === 'sele') { this.reinWant = !this.reinWant; a.sfx('bells'); }
      else { this.slide = 1; a.sfx('whoosh'); fx.burst(x, y, { kind: 'spark', n: 12, speed: 240 }); }
    },
    tell(p) {
      const G = this.G, own = G.deler.includes(p.id), wait = G.venter.includes(p.id), nm = cap(p.name);
      const how = p.kind === 'buy' ? `Den kan du kjøpe her for ${p.price} kroner.` : p.kind === 'gold' ? `Den får du for topp 5 i ${JUL.GAME_NAME[p.game]}, eller hvis du spiller det 3 ganger.` : `Den er gjemt ${p.where}.`;
      this.say((own ? (this.has(p.id) ? `${nm}. Den sitter på sleden!` : `${nm}. Den ligger på benken!`) : wait ? `${nm}. Den venter hos meg til neste luke åpnes.` : `${nm}. ${how}`).toUpperCase(), 'tick');
      if (this.has(p.id)) { const [x, y] = onScr(anchor(p.id, G)); this.api.fx.ring(x, y, '#ffcf2e', 80); this.api.fx.burst(x, y, { kind: 'star', n: 10, speed: 200 }); }
    },
    // ---------- tid ----------
    update(dt) {
      this.t += dt; this.shown += dt * 45;
      const ease = (v, to, k) => v + (to - v) * Math.min(1, dt * k);
      this.jump = Math.max(0, this.jump - dt * 1.3); this.nils = Math.max(0, this.nils - dt * 1.5); this.shake = Math.max(0, this.shake - dt); this.slide = Math.max(0, this.slide - dt * .8); this.cat = Math.max(0, this.cat - dt * .8); this.fireBoost = Math.max(0, this.fireBoost - dt * .7); this.mouse.on = Math.max(0, this.mouse.on - dt); this.mapT = Math.max(0, (this.mapT || 0) - dt);
      this.rein = ease(this.rein, this.reinWant && (this.has('tommer') || this.has('sele') || this.has('reinbjelle')) ? 1 : 0, 4); this.dark = ease(this.dark, this.darkWant ? 1 : 0, 6); this.sitK = ease(this.sitK || 0, this.sit && this.has('setet') ? 1 : 0, 7);
      for (const id in this.drop) { this.drop[id] += dt * 1.6; if (this.drop[id] >= 1) delete this.drop[id]; }
      for (const q of this.notes) q.t += dt; this.notes = this.notes.filter(q => q.t < 1.4);
      for (const q of this.toss) { q.t += dt * (q.arc ? 1.4 : 3); if (q.t >= 1 && !q.hit) { q.hit = 1; if (q.take) { this.jump = .8; this.api.sfx('good'); this.api.fx.burst(q.tx, q.ty, { kind: 'star', n: 10, speed: 200 }); } else if (q.arc) { this.api.sfx('pop'); this.api.fx.burst(q.tx, q.ty, { kind: 'spark', n: 8, speed: 180 }); } } }
      this.toss = this.toss.filter(q => q.t < 1);
      if (this.snap) { this.snap.t += dt * 5; if (this.snap.t >= 1) { const id = this.snap.id; this.snap = null; this.startWork(id); } }
      const w = this.work; if (w) { w.t += dt; w.swing = Math.max(0, w.swing - dt * 5); if (w.end) { w.end -= dt; if (w.end <= 0) this.finishPart(w.id); } }
    },
    // ---------- tegning ----------
    // en del alene, med midten i (x, y). fit: største størrelse på skjermen, ellers samme mål som på sleden
    part(g, id, x, y, fit) {
      const I = INFO[id], s = fit ? Math.min(SS, fit / 2 / I.r) : SS;
      if (id === 'rod' || id === 'gull' || id === 'stov') { this.bucket(g, id, x, y, fit ? fit / 110 : 1.15); return; }
      const [ax, ay] = id === 'stjerne' ? [-204, -196] : I.a;
      g.save(); g.translate(x - ax * s, y - ay * s); g.scale(s, s); sled(g, 0, 0, 1, q => q === id, { only: true, t: this.t, reinsX: 300, reinsY: -60 }); g.restore();
    },
    bucket(g, id, x, y, s) {
      const D = this.api.D, c = { rod: '#d23a2c', gull: '#f2c230', stov: '#8fb6ff' }[id];
      g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round';
      if (id === 'stov') {
        g.fillStyle = '#5b7fd6'; g.strokeStyle = K; g.lineWidth = 4; g.beginPath(); g.moveTo(-24, -14); g.quadraticCurveTo(-40, 34, 0, 36); g.quadraticCurveTo(40, 34, 24, -14); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = '#e8d39e'; g.beginPath(); g.ellipse(0, -15, 26, 8, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#ffe36b'; star(g, 0, 12, 14);
        for (let i = 0; i < 5; i++) { g.fillStyle = `rgba(255,236,150,${.5 + .5 * Math.sin(this.t * 5 + i * 2)})`; star(g, -24 + i * 12, -32 - (i % 2) * 9, 6); }
      } else {
        g.strokeStyle = '#555'; g.lineWidth = 3; g.beginPath(); g.arc(0, -12, 27, Math.PI, 0); g.stroke();
        g.fillStyle = '#c9ced6'; g.strokeStyle = K; g.lineWidth = 4; g.beginPath(); g.moveTo(-28, -14); g.lineTo(-22, 34); g.lineTo(22, 34); g.lineTo(28, -14); g.closePath(); g.fill(); g.stroke();
        g.fillStyle = c; g.beginPath(); g.ellipse(0, -14, 28, 9, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-18, -10); g.lineTo(-18, 10); g.arc(-13, 10, 5, Math.PI, 0, true); g.lineTo(-8, -6); g.fill();
        g.save(); g.translate(18, -22); g.rotate(.6); g.fillStyle = '#a06c3a'; g.fillRect(-4, -34, 8, 34); g.strokeRect(-4, -34, 8, 34); g.restore();
      }
      g.restore();
    },
    room(g) {
      const D = this.api.D, t = this.t;
      D.img(D.tex('verksted2', 1200, 800, (c, W, H, R) => {
        // vegg av tømmer med varmt lys
        const gr = c.createLinearGradient(0, 0, 0, 560); gr.addColorStop(0, '#6a3d20'); gr.addColorStop(1, '#8a5530'); c.fillStyle = gr; c.fillRect(0, 0, W, 560);
        for (let y = 0; y < 560; y += 56) { const l = c.createLinearGradient(0, y, 0, y + 56); l.addColorStop(0, 'rgba(255,220,170,.16)'); l.addColorStop(.35, 'rgba(255,220,170,.03)'); l.addColorStop(1, 'rgba(30,10,0,.34)'); c.fillStyle = l; c.fillRect(0, y, W, 56); for (let i = 0; i < 9; i++) { c.strokeStyle = 'rgba(50,24,8,.22)'; c.lineWidth = 1.5; const x = R() * W, yy = y + 12 + R() * 34, w = 60 + R() * 160; c.beginPath(); c.moveTo(x, yy); c.quadraticCurveTo(x + w / 2, yy + R() * 6 - 3, x + w, yy); c.stroke(); } }
        for (let i = 0; i < 12; i++) { const x = R() * W, y = Math.floor(R() * 10) * 56 + 28; c.fillStyle = 'rgba(50,24,8,.4)'; c.beginPath(); c.ellipse(x, y, 9, 6, 0, 0, 7); c.fill(); }
        // gulv
        const fg = c.createLinearGradient(0, 560, 0, H); fg.addColorStop(0, '#a5703f'); fg.addColorStop(1, '#6b4122'); c.fillStyle = fg; c.fillRect(0, 560, W, 240);
        c.strokeStyle = 'rgba(40,18,4,.35)'; c.lineWidth = 2.5; for (let i = -9; i <= 9; i++) { c.beginPath(); c.moveTo(600 + i * 78, 560); c.lineTo(600 + i * 150, H); c.stroke(); }
        c.fillStyle = '#4a2810'; c.fillRect(0, 552, W, 14); c.fillStyle = 'rgba(255,220,170,.18)'; c.fillRect(0, 552, W, 3);
        // teppe under sleden
        c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(440, 566, 372, 40, 0, 0, 7); c.fill(); c.fillStyle = '#8e2430'; c.beginPath(); c.ellipse(440, 560, 368, 38, 0, 0, 7); c.fill(); c.strokeStyle = '#f2d16b'; c.lineWidth = 5; c.beginPath(); c.ellipse(440, 560, 346, 31, 0, 0, 7); c.stroke(); c.fillStyle = '#2e6b4a'; c.beginPath(); c.ellipse(440, 560, 300, 23, 0, 0, 7); c.fill();
        // verktøytavle
        c.fillStyle = '#5a3418'; c.strokeStyle = '#2f1808'; c.lineWidth = 5; c.beginPath(); c.roundRect(640, 190, 190, 130, 8); c.fill(); c.stroke();
        c.lineCap = 'round'; c.lineJoin = 'round';
        c.strokeStyle = '#c9965a'; c.lineWidth = 9; c.beginPath(); c.moveTo(675, 230); c.lineTo(675, 300); c.stroke(); c.fillStyle = '#9aa3ad'; c.fillRect(655, 212, 40, 20);
        c.fillStyle = '#c4ccd6'; c.beginPath(); c.moveTo(716, 212); c.lineTo(786, 212); c.lineTo(786, 226); c.lineTo(716, 240); c.closePath(); c.fill(); c.fillStyle = '#c9965a'; c.beginPath(); c.roundRect(784, 206, 26, 28, 6); c.fill();
        c.strokeStyle = '#aab4c2'; c.lineWidth = 8; c.beginPath(); c.moveTo(728, 268); c.lineTo(792, 300); c.stroke(); c.beginPath(); c.arc(722, 265, 10, .9, 5.6); c.stroke();
        // peis av stein
        c.fillStyle = '#6f6a66'; c.beginPath(); c.roundRect(846, 350, 190, 214, 10); c.fill();
        for (let y = 354; y < 560; y += 30) for (let x = 850 + (y % 60 ? 0 : 18) - 18; x < 1030; x += 42) { const cx = Math.max(850, x), w = Math.min(1032, x + 38) - cx; if (w < 8) continue; c.fillStyle = ['#8d8781', '#9b958e', '#7f7974'][Math.floor(R() * 3)]; c.beginPath(); c.roundRect(cx, y, w, 26, 6); c.fill(); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(cx + 4, y + 3, w - 8, 3); }
        c.fillStyle = '#1c100a'; c.beginPath(); c.moveTo(876, 562); c.lineTo(876, 448); c.quadraticCurveTo(941, 396, 1006, 448); c.lineTo(1006, 562); c.fill();
        c.fillStyle = '#4a2810'; c.beginPath(); c.roundRect(832, 338, 218, 20, 6); c.fill(); c.fillStyle = 'rgba(255,255,255,.2)'; c.fillRect(836, 340, 210, 4);
        for (const [x, col] of [[868, '#c8302a'], [930, '#2e7d32'], [992, '#c8302a']]) { c.fillStyle = col; c.strokeStyle = K; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 358); c.lineTo(x + 22, 358); c.lineTo(x + 22, 388); c.lineTo(x + 36, 396); c.quadraticCurveTo(x + 36, 408, x + 24, 408); c.lineTo(x + 8, 404); c.quadraticCurveTo(x, 400, x, 390); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(x - 3, 354, 28, 11, 5); c.fill(); c.stroke(); }
        // musehull
        c.fillStyle = '#1c0e06'; c.beginPath(); c.arc(36, 552, 20, Math.PI, 0); c.fill();
        // juletreet i hjørnet bak nissen
        for (let i = 0; i < 5; i++) { const y = 360 + i * 44, w = 24 + i * 15; c.fillStyle = i % 2 ? '#23613a' : '#2b7446'; c.beginPath(); c.moveTo(1142, y - 46); c.lineTo(1142 - w, y + 18); c.quadraticCurveTo(1142, y + 30, 1142 + w, y + 18); c.closePath(); c.fill(); }
        c.fillStyle = '#5a3418'; c.fillRect(1132, 552, 20, 22);
        const vg = c.createRadialGradient(440, 330, 60, 520, 360, 760); vg.addColorStop(0, 'rgba(255,214,130,.34)'); vg.addColorStop(.55, 'rgba(255,214,130,0)'); vg.addColorStop(1, 'rgba(20,6,0,.42)'); c.fillStyle = vg; c.fillRect(0, 0, W, H);
      }), 0, 0, 1200, 800);
      // vinduet: natt og snø
      g.save(); g.beginPath(); g.roundRect(60, 96, 180, 190, 12); g.clip(); D.img(U.nightSky(D, 1200, 800, true), -560, 60, 900, 600); g.fillStyle = '#e8eefc'; g.beginPath(); g.ellipse(150, 300, 140, 40, 0, 0, 7); g.fill();
      g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); for (let i = 0; i < 22; i++) { const x = 60 + (i * 47 + Math.sin(t + i) * 12 + 400) % 180, y = 96 + (i * 31 + t * (22 + i % 5 * 6)) % 190; g.moveTo(x + 3, y); g.arc(x, y, 1.6 + i % 3, 0, 7); } g.fill(); g.restore();
      g.strokeStyle = '#4a2810'; g.lineWidth = 12; g.beginPath(); g.roundRect(60, 96, 180, 190, 12); g.stroke(); g.lineWidth = 8; g.beginPath(); g.moveTo(150, 96); g.lineTo(150, 286); g.moveTo(60, 190); g.lineTo(240, 190); g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.roundRect(52, 282, 196, 14, 7); g.fill();
      // lyslenke
      for (let i = 0; i < 15; i++) { const x = 10 + i * 62, y = 66 + Math.sin(i * .9) * 9; const c = ['#ffcf2e', '#ff5a5a', '#7ee081', '#8fd3ff'][i % 4]; D.circ(x, y, 7, c); if (Math.sin(t * 3 + i * 1.7) > .2) { g.globalAlpha = .28; D.circ(x, y, 16, c); g.globalAlpha = 1; } }
      for (let i = 0; i < 9; i++) { const a = [[1142, 330], [1126, 372], [1160, 380], [1110, 424], [1146, 420], [1176, 430], [1098, 468], [1136, 470], [1184, 478]][i]; D.circ(a[0], a[1], i ? 6 : 1, ['#ffcf2e', '#ff5a5a', '#8fd3ff'][(i + Math.floor(t * 1.5)) % 3]); } g.fillStyle = '#ffe36b'; star(g, 1142, 312, 17);
      // ilden i peisen
      const fb = 1 + this.fireBoost * .7; g.save(); g.beginPath(); g.moveTo(876, 562); g.lineTo(876, 448); g.quadraticCurveTo(941, 396, 1006, 448); g.lineTo(1006, 562); g.clip();
      for (const [col, k] of [['#ff5a1e', 1], ['#ff9a1e', .72], ['#ffe36b', .42]]) { g.fillStyle = col; g.beginPath(); g.moveTo(894, 556); for (let i = 0; i <= 6; i++) { const x = 894 + i * 15.6, h = (34 + 34 * Math.sin(i / 6 * Math.PI)) * k * fb * (.8 + .25 * Math.sin(t * 9 + i * 2.1 + k * 5)); g.quadraticCurveTo(x - 10, 556 - h * .3, x - 4, 556 - h); g.quadraticCurveTo(x, 556 - h * .4, x + 4, 556); } g.fill(); }
      g.fillStyle = '#5a3418'; g.beginPath(); g.roundRect(890, 546, 102, 15, 7); g.fill(); g.restore();
      const gl = g.createRadialGradient(941, 520, 10, 941, 520, 190); gl.addColorStop(0, `rgba(255,160,60,${.3 + .06 * Math.sin(t * 8)})`); gl.addColorStop(1, 'rgba(255,160,60,0)'); g.fillStyle = gl; g.fillRect(750, 330, 390, 300);
      // musa
      if (this.mouse.on > 0) { const k = Math.min(1, (2.5 - this.mouse.on) * 4, this.mouse.on * 3); MG.emo(g, '🐭', 22 + 26 * k, 556, 36); }
      // katten som sover foran peisen
      const ct = this.cat, br = Math.sin(t * 2) * 1.5; g.save(); g.translate(795, 582 - Math.abs(Math.sin(ct * 9)) * ct * 14); g.lineJoin = 'round'; g.strokeStyle = K; g.lineWidth = 3.5; g.fillStyle = '#e0913a';
      g.beginPath(); g.moveTo(-40, 4); g.quadraticCurveTo(-62, -2, -52, -22 + Math.sin(t * 2.4) * 5); g.lineWidth = 11; g.stroke(); g.strokeStyle = '#e0913a'; g.lineWidth = 6; g.stroke(); g.strokeStyle = K; g.lineWidth = 3.5;
      g.beginPath(); g.ellipse(-6, 0, 40, 20 + br, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(18, -14); g.lineTo(20, -32); g.lineTo(32, -20); g.lineTo(42, -20); g.lineTo(52, -32); g.lineTo(54, -12); g.quadraticCurveTo(54, 8, 36, 8); g.quadraticCurveTo(18, 8, 18, -14); g.fill(); g.stroke();
      g.lineWidth = 2.5; g.beginPath(); if (ct > 0) { g.fillStyle = K; g.arc(29, -9, 2.8, 0, 7); g.arc(43, -9, 2.8, 0, 7); g.fill(); } else { g.moveTo(25, -9); g.quadraticCurveTo(29, -5, 33, -9); g.moveTo(39, -9); g.quadraticCurveTo(43, -5, 47, -9); g.stroke(); } D.circ(36, -3, 2.5, '#f08a9a');
      g.strokeStyle = 'rgba(120,60,10,.5)'; g.lineWidth = 4; g.beginPath(); g.moveTo(-22, -18); g.lineTo(-20, -8); g.moveTo(-8, -20); g.lineTo(-6, -10); g.stroke(); g.restore();
      if (!ct) { const z = (t * .6) % 1; g.globalAlpha = 1 - z; D.text('Z', 846 + z * 12, 552 - z * 30, 16 + z * 10, '#fff'); g.globalAlpha = 1; }
    },
    draw(g) {
      const D = this.api.D, t = this.t, G = this.G, w = this.work, dr = this.drag;
      this.room(g);
      // sleden: gynger og sklir når man leker med den
      const sx = Math.sin(this.slide * 9) * this.slide * 40 + (this.shake > 0 ? Math.sin(t * 70) * 5 * Math.min(1, this.shake * 3) : 0), rot = Math.sin(this.slide * 12) * this.slide * .06;
      const bounce = Math.max(...['pute', 'setet', 'teppe'].map(k => this.act[k] != null ? Math.max(0, 1 - (t - this.act[k]) * 1.6) : 0));
      const own = id => this.has(id) || (w && w.id === id && w.w !== 'maling' && w.w !== 'stov');
      D.shadow(SX, SY + 66, 290, 20, .35);
      const rk = this.rein; if (rk > .02) { for (const [dx, nose, ph] of [[130, true, 0]]) { const rx = 1290 - (1290 - (SX + 395 + dx * 0)) * rk; reindeer(g, rx, SY - 4 + (rk < .96 ? Math.abs(Math.sin(t * 12)) * -14 : Math.sin(t * 2) * 2), 1.0, rk < .96 ? t * 12 : 0, nose); } }
      const pull = { only: false, t, reinsX: rk > .5 ? 350 : 300, reinsY: -50 };
      g.save(); g.translate(SX + sx, SY - Math.abs(Math.sin(bounce * 6)) * bounce * 24); g.rotate(rot); g.scale(SS, SS);
      const sq = 1 + Math.sin(bounce * 14) * bounce * .05; g.scale(1 / sq, sq);
      // Nils sitter i sleden, bak kassa
      const sk = this.sitK || 0;
      if (sk > .02) { g.save(); g.beginPath(); g.rect(-400, -700, 900, 660); g.clip(); D.nils(-60, -4 + (1 - sk) * -120, .56, { coat: '#b3242a' }); g.restore(); }
      sled(g, 0, 0, 1, own, pull);
      g.restore();
      // malingen som kommer fram, penselen og prikkene som mangler
      if (this.paintLayer) { const L = this.paintLayer; g.drawImage(L.out, 0, 120, 1200, 480); for (const q of L.pts) if (!q.on) { g.globalAlpha = .55 + .4 * Math.sin(t * 6 + q.p[0]); D.circ(q.p[0], q.p[1], 13, L.col, '#fff', 3); g.globalAlpha = 1; } }
      // der delen skal være, lyser det
      const tid = dr ? dr.id : null;
      if (tid) {
        const [ax, ay] = onScr(anchor(tid, G)), a = .45 + .35 * Math.sin(t * 7);
        const gr = g.createRadialGradient(ax, ay, 10, ax, ay, 150); gr.addColorStop(0, `rgba(255,236,140,${.45 + a * .3})`); gr.addColorStop(1, 'rgba(255,236,140,0)'); g.fillStyle = gr; g.fillRect(ax - 150, ay - 150, 300, 300);
        if (!['rod', 'gull', 'stov'].includes(tid)) { g.globalAlpha = a; g.save(); g.translate(SX, SY); g.scale(SS, SS); if (tid === 'stjerne') { g.fillStyle = '#ffe36b'; star(g, -204, starY(G), 20); } else sled(g, 0, 0, 1, q => q === tid || (tid === 'stjerne' && q === 'flagg' && this.has('flagg')), { only: true, t, reinsX: 300, reinsY: -60 }); g.restore(); g.globalAlpha = 1; }
        const by = ay - 92 + Math.sin(t * 8) * 10; g.fillStyle = '#ffcf2e'; g.strokeStyle = K; g.lineWidth = 4; g.beginPath(); g.moveTo(ax - 14, by - 34); g.lineTo(ax + 14, by - 34); g.lineTo(ax + 14, by - 8); g.lineTo(ax + 30, by - 8); g.lineTo(ax, by + 22); g.lineTo(ax - 30, by - 8); g.lineTo(ax - 14, by - 8); g.closePath(); g.fill(); g.stroke();
      }
      // Nils og julenissen
      if (sk < .5) D.nils(95, 606 - Math.sin(Math.min(1, this.nils) * Math.PI) * 50, .62, { coat: '#b3242a' });
      julenisse(g, 1095, 614 - Math.sin(Math.min(1, this.jump) * Math.PI) * 46, .58, { mood: 'glad', t, wave: this.jump > 0 || (t % 9) < 1.2, armsUp: this.jump > .2 });
      if (G.venter.length) { for (let i = 0; i < Math.min(3, G.venter.length); i++) MG.emo(g, '🎁', 1000 + i * 26, 590 - (i % 2) * 10, 40); D.label(`${G.venter.length} VENTER`, 1020, 628, 16, '#e0457b'); }
      if (this.dark > .02) this.drawDark(g);
      if (w) this.drawWork(g);
      // benken
      this.drawBench(g);
      // deler som flyr
      for (const q of this.toss) { const k = q.t, x = q.x + (q.tx - q.x) * k, y = q.y + (q.ty - q.y) * k - (q.arc ? Math.sin(k * Math.PI) * 170 : 0); if (q.em) { g.save(); g.translate(x, y); g.rotate(k * 6); MG.emo(g, q.em, 0, 0, 52); g.restore(); } else this.part(g, q.id, x, y, 150 - 46 * k); }
      if (this.snap) { const q = this.snap, k = q.t * q.t; this.part(g, q.id, q.x + (q.tx - q.x) * k, q.y + (q.ty - q.y) * k); }
      if (dr) { g.save(); g.translate(dr.x, dr.y - 30); g.rotate(Math.sin(t * 6) * .04); this.part(g, dr.id, 0, 0); g.restore(); }
      for (const q of this.notes) if (q.t > 0) { g.globalAlpha = Math.max(0, 1 - q.t / 1.4); MG.emo(g, q.ch, q.x + Math.sin(q.t * 6) * 14, q.y - q.t * 110, 40); g.globalAlpha = 1; }
      if (this.mapT > 0) this.drawMap(g);
      // øverst: antall deler, snakkebobla og knappene
      D.label(`🛷 ${G.plass.length}/24`, 152, 36, 32, '#121736', '#ffcf2e');
      U.bubble(g, D, this.msg, Math.floor(this.shown), 262, 14, 620, 25, null);
      for (const b of this.buttons()) this.drawBtn(g, b);
      D.vignette(.22);
    },
    drawBtn(g, b) {
      const D = this.api.D, p = b.pulse ? 1 + Math.sin(this.t * 5) * .035 : 1, off = this.work ? .45 : 1;
      g.save(); g.globalAlpha = off; g.translate(b.x + b.w / 2, b.y + b.h / 2); g.scale(p, p); g.translate(-b.w / 2, -b.h / 2);
      D.rr(0, 6, b.w, b.h, 18, 'rgba(0,0,0,.4)'); D.rr(0, 0, b.w, b.h, 18, b.col, K, 4); D.gloss(2, 2, b.w - 4, b.h - 4, 16, .3);
      let s = b.size; g.font = `900 ${s}px "Trebuchet MS", system-ui, sans-serif`; while (g.measureText(b.txt).width > b.w - 22 && s > 11) { s--; g.font = `900 ${s}px "Trebuchet MS", system-ui, sans-serif`; }
      D.text(b.txt, b.w / 2, b.h / 2 + 1, s, '#121736'); g.restore();
    },
    drawBench(g) {
      const D = this.api.D, t = this.t, G = this.G;
      D.img(D.tex('benk', 1200, 190, (c, W, H, R) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#c58f55'); gr.addColorStop(.1, '#a97541'); gr.addColorStop(.11, '#7c4f28'); gr.addColorStop(1, '#5b3517'); c.fillStyle = gr; c.beginPath(); c.roundRect(14, 4, W - 28, H + 30, 18); c.fill(); for (let i = 0; i < 26; i++) { c.strokeStyle = 'rgba(40,18,4,.25)'; c.lineWidth = 2; const x = 30 + R() * 1080, y = 30 + R() * 150; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 40 + R() * 120, y + R() * 4); c.stroke(); } }), 0, 612, 1200, 190);
      const cards = this.cards();
      if (cards.length && !this.info) {
        cards.forEach((c, i) => {
          const d = this.drop[c.id], oy = d != null ? -Math.abs(Math.sin(d * Math.PI * 2)) * (1 - d) * 120 : 0, held = this.drag && this.drag.id === c.id, busy = this.work && this.work.id === c.id;
          g.save(); g.translate(c.x, c.y + oy + Math.sin(t * 2.5 + i) * 2); if (held || busy || this.snap) g.globalAlpha = held || busy ? .25 : 1;
          D.rr(-58, -74, 116, 152, 18, 'rgba(0,0,0,.3)'); D.rr(-60, -80, 116, 152, 18, '#fff6d6', '#ffcf2e', 5);
          if (!held) { g.save(); g.beginPath(); g.roundRect(-57, -77, 110, 112, 14); g.clip(); this.part(g, c.id, -2, -22, 100); g.restore(); }
          const nm = PART[c.id].name.toUpperCase().split(' '); let s = 17; g.font = `900 ${s}px "Trebuchet MS", system-ui, sans-serif`; const long = nm.length > 2 ? [nm.slice(0, -2).join(' '), nm.slice(-2).join(' ')] : [nm.join(' ')]; for (const l of long) while (g.font = `900 ${s}px "Trebuchet MS", system-ui, sans-serif`, g.measureText(l).width > 104 && s > 9) s--;
          long.forEach((l, k) => D.text(l, -2, (long.length > 1 ? 44 : 52) + k * (s + 2), s, '#121736')); g.restore();
        });
        const more = this.todo().length - cards.length; if (more > 0) D.label(`+${more}`, 1150, 636, 22, '#e0457b');
        if (!this.drag && !this.work && G.plass.length < 3) { const k = (t * .7) % 1, c = cards[0], [ax, ay] = onScr(anchor(c.id, G)); g.globalAlpha = k < .85 ? 1 : (1 - k) / .15; MG.emo(g, '👆', c.x + (ax - c.x) * Math.min(1, k * 1.2) + 14, c.y + (ay - c.y) * Math.min(1, k * 1.2) + 34, 60); g.globalAlpha = 1; }
        return;
      }
      for (const tl of this.tiles()) {
        const id = tl.p.id, got = G.deler.includes(id), wait = G.venter.includes(id);
        D.rr(tl.x - 39, tl.y - 35, 78, 70, 13, got ? '#fff6d6' : 'rgba(255,255,255,.16)', got ? '#ffcf2e' : 'rgba(255,255,255,.28)', 3);
        if (got) this.part(g, id, tl.x, tl.y, 62); else { g.globalAlpha = wait ? .85 : .32; this.part(g, id, tl.x, tl.y, 62); g.globalAlpha = 1; }
        if (wait) MG.emo(g, '🎁', tl.x + 26, tl.y - 22, 24); else if (!got) MG.emo(g, tl.p.kind === 'buy' ? '🛒' : tl.p.kind === 'gold' ? '🏆' : '🔍', tl.x + 27, tl.y + 22, 20);
      }
    },
    drawWork(g) {
      const D = this.api.D, t = this.t, w = this.work;
      if (w.n) w.n.forEach((n, i) => {
        const [x, y] = n.p, nxt = n.k < 1, b = nxt ? Math.sin(t * 7 + i) * 4 : 0;
        if (nxt) { g.strokeStyle = `rgba(255,207,46,${.6 + .4 * Math.sin(t * 7 + i)})`; g.lineWidth = 6; g.beginPath(); g.arc(x, y, 34 + b, 0, 7); g.stroke(); }
        if (w.w === 'spiker') { const h = 30 * (1 - n.k); g.strokeStyle = K; g.lineWidth = 9; g.beginPath(); g.moveTo(x, y - h); g.lineTo(x, y); g.stroke(); g.strokeStyle = '#c4ccd6'; g.lineWidth = 5; g.stroke(); D.rr(x - 12, y - h - 6, 24, 8, 4, '#dfe5ec', K, 3); }
        else if (w.w === 'knute') { if (nxt) MG.emo(g, '🎀', x, y + b, 48); else D.circ(x, y, 9, '#e0453a', K, 3); }
        else if (w.w === 'gaver') { if (nxt) MG.emo(g, '🎁', x, y + b - 10, 66); }
        else if (nxt) MG.emo(g, '✋', x, y - 8 + b * 2, 46);
      });
      if (w.w === 'spiker' && w.at) { const [x, y] = w.at; g.save(); g.translate(x + 46, y - 14); g.rotate(-.5 + (w.swing > .5 ? -1 : 0) * .1 - (1 - w.swing) * .7); g.fillStyle = '#c9965a'; g.strokeStyle = K; g.lineWidth = 4; g.beginPath(); g.roundRect(-6, -10, 78, 14, 6); g.fill(); g.stroke(); g.fillStyle = '#8d97a5'; g.beginPath(); g.roundRect(-34, -26, 34, 46, 6); g.fill(); g.stroke(); g.restore(); }
      if (w.w === 'skru') {
        const [x, y] = onScr(anchor(w.id, this.G)), R = 88;
        g.lineCap = 'round'; g.lineWidth = 20; g.strokeStyle = 'rgba(18,23,54,.6)'; g.beginPath(); g.arc(x, y, R, 0, 7); g.stroke(); g.strokeStyle = '#7ee081'; g.beginPath(); g.arc(x, y, R, -1.57, -1.57 + 6.283 * Math.min(1, w.sum)); g.stroke();
        const a = (w.ang || 0) + t * .9; g.save(); g.translate(x + Math.cos(a) * R, y + Math.sin(a) * R); MG.emo(g, '🔧', 0, 0, 58); g.restore();
      }
      if (w.w === 'stov' || w.w === 'maling') {
        D.rr(260, 566, 360, 26, 13, 'rgba(18,23,54,.75)'); D.rr(264, 570, Math.max(18, 352 * Math.min(1, w.sum)), 18, 9, w.w === 'stov' ? '#ffe36b' : this.paintLayer.col);
        const p = this.press && w.last ? w.last : [440 + Math.sin(t * 3) * 190, 430 + Math.cos(t * 2) * 30]; MG.emo(g, w.w === 'stov' ? '🪄' : '🖌️', p[0] + 22, p[1] - 26, 78);
      }
    },
    // lykta slukker lyset i verkstedet: bare lykta, stjerna og ilden lyser
    drawDark(g) {
      const L = this.darkCv || (this.darkCv = Object.assign(document.createElement('canvas'), { width: 300, height: 200 })), c = L.getContext('2d');
      c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, 300, 200); c.fillStyle = `rgba(8,8,34,${.84 * this.dark})`; c.fillRect(0, 0, 300, 153); c.globalCompositeOperation = 'destination-out';
      const hole = (x, y, r) => { const q = c.createRadialGradient(x / 4, y / 4, 2, x / 4, y / 4, r / 4); q.addColorStop(0, 'rgba(0,0,0,1)'); q.addColorStop(.5, 'rgba(0,0,0,.8)'); q.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = q; c.fillRect(0, 0, 300, 200); };
      const [lx, ly] = onScr([178, -84]); hole(lx, ly, 240 + Math.sin(this.t * 5) * 8); hole(941, 520, 190); if (this.has('stjerne')) hole(...onScr([-204, starY(this.G)]), 150);
      g.drawImage(L, 0, 0, 1200, 800);
    },
    drawMap(g) {
      const D = this.api.D, k = Math.min(1, (2.6 - this.mapT) * 5, this.mapT * 5); g.save(); g.translate(440, 320); g.scale(k, k);
      D.rr(-210, -130, 420, 260, 16, '#f3e2b4', '#8a5a2a', 6); g.fillStyle = '#9fd0ee'; g.fillRect(-196, -116, 392, 232); g.fillStyle = '#8cc56a'; for (const [x, y, a, b] of [[-120, -40, 60, 50], [-90, 60, 34, 44], [20, -50, 50, 34], [40, 40, 50, 60], [130, -40, 60, 44], [140, 70, 40, 26]]) { g.beginPath(); g.ellipse(x, y, a, b, .3, 0, 7); g.fill(); }
      g.setLineDash([12, 10]); g.strokeStyle = '#e0453a'; g.lineWidth = 5; g.beginPath(); g.moveTo(10, -60); g.quadraticCurveTo(-60, 0, -90, 60); g.quadraticCurveTo(0, 90, 130, -30); g.stroke(); g.setLineDash([]); MG.emo(g, '🏠', 10, -66, 34); MG.emo(g, '🎅', 130, -36, 44); g.restore();
    }
  };
})();
