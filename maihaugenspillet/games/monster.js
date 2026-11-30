// Energisenteret: Mønsterrommet. «Hva kommer etter?» med farger, former og tall i rekke.
// Starter med ABAB og går til tallrekker som 2, 4, 6. Hvert riktige svar gir 20 energi.
// Feil svar gir et nytt forsøk på samme oppgave, deretter en ny oppgave. Nivået tilpasser seg spilleren.
(() => {
  const COLS = [['#e0453a', 'RØD'], ['#2f6fd6', 'BLÅ'], ['#3e9a41', 'GRØNN'], ['#ffcf2e', 'GUL'], ['#8e4fd6', 'LILLA'], ['#ff8a1e', 'ORANSJE']];
  const SHAPES = ['sirkel', 'firkant', 'trekant', 'stjerne', 'hjerte'];
  const MAX_TASKS = 5, GAIN = 20;
  const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const same = (a, b) => a.k === b.k && a.c === b.c && a.s === b.s && a.v === b.v;

  function makeTask(l) {
    l = Math.max(1, Math.min(6, l || 1));
    if (l <= 4) {
      // mønster av farger og former
      const unit = l === 1 ? 'AB' : l === 2 ? MG.pick(['ABC', 'AAB', 'ABB']) : l === 3 ? MG.pick(['ABC', 'ABB', 'AABB']) : MG.pick(['ABCB', 'AABB', 'ABCD', 'ABAC']);
      const useShape = l >= 3, col = MG.pick(COLS)[0];
      const pool = shuffle(useShape ? SHAPES.slice() : COLS.map(c => c[0]));
      const mk = ch => { const i = ch.charCodeAt(0) - 65; return useShape ? { k: 's', s: pool[i], c: l >= 4 ? COLS[i % COLS.length][0] : col } : { k: 's', s: 'sirkel', c: pool[i] }; };
      const len = Math.max(unit.length * 2 + (l === 1 ? 1 : 0), 5), seq = [];
      const start = l >= 3 ? MG.ri(0, unit.length - 1) : 0;
      for (let i = 0; i < len + 1; i++) seq.push(mk(unit[(start + i) % unit.length]));
      const ans = seq.pop();
      const opts = [ans]; const all = new Set(unit.split(''));
      for (const ch of all) { const o = mk(ch); if (!opts.some(x => same(x, o))) opts.push(o); }
      while (opts.length < (l >= 3 ? 4 : 3)) { const o = useShape ? { k: 's', s: MG.pick(SHAPES), c: l >= 4 ? MG.pick(COLS)[0] : col } : { k: 's', s: 'sirkel', c: MG.pick(COLS)[0] }; if (!opts.some(x => same(x, o))) opts.push(o); }
      return { seq, ans, opts: shuffle(opts.slice(0, l >= 3 ? 4 : 3)), say: 'Hva kommer etter? Se på mønsteret.' };
    }
    // tallrekker
    const step = l === 5 ? MG.pick([1, 2, 2, 10]) : MG.pick([2, 3, 5, 10, -1, -2]);
    const n = 4, a0 = step > 0 ? MG.ri(step === 10 ? 1 : 0, step === 10 ? 4 : 6) * (step === 10 ? 10 : 1) + (step === 2 ? MG.pick([0, 2]) : 0) : MG.ri(8, 15);
    const seq = []; for (let i = 0; i < n; i++) seq.push({ k: 'n', v: a0 + i * step });
    const av = a0 + n * step, ans = { k: 'n', v: av };
    const set = new Set([av]); const opts = [ans];
    for (const d of shuffle([1, -1, step, -step, 2, -2, step + 1])) { const v = av + d; if (v >= 0 && !set.has(v) && opts.length < (l >= 6 ? 4 : 3)) { set.add(v); opts.push({ k: 'n', v }); } }
    return { seq, ans, opts: shuffle(opts), say: `${seq.map(x => x.v).join(', ')}. Hvilket tall kommer etter?` };
  }

  function drawItem(g, D, it, x, y, r) {
    if (it.k === 'n') { D.circ(x, y, r, '#fff', '#121736', 4); D.text(String(it.v), x, y + 2, r * 1.0, '#121736'); return; }
    g.save(); g.translate(x, y); g.fillStyle = it.c; g.strokeStyle = '#121736'; g.lineWidth = 4; g.lineJoin = 'round';
    g.beginPath();
    if (it.s === 'sirkel') g.arc(0, 0, r * .8, 0, 7);
    else if (it.s === 'firkant') g.roundRect(-r * .72, -r * .72, r * 1.44, r * 1.44, 8);
    else if (it.s === 'trekant') { g.moveTo(0, -r * .85); g.lineTo(r * .85, r * .65); g.lineTo(-r * .85, r * .65); g.closePath(); }
    else if (it.s === 'stjerne') { for (let j = 0; j < 10; j++) { const rr = j % 2 ? r * .4 : r * .88, a = j * Math.PI / 5 - Math.PI / 2; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); }
    else if (it.s === 'hjerte') { g.moveTo(0, r * .7); g.bezierCurveTo(-r * 1.1, 0, -r * .6, -r * .9, 0, -r * .35); g.bezierCurveTo(r * .6, -r * .9, r * 1.1, 0, 0, r * .7); }
    g.fill(); g.stroke();
    g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(-r * .25, -r * .25, r * .2, 0, 7); g.fill();
    g.restore();
  }
  MG.drawPatternItem = drawItem;
  // en høyttalerknapp nede til venstre over spillet (stemmen leser bare når man trykker)
  MG.sayButton = (api, text) => {
    const el = document.createElement('div'); el.style.cssText = 'position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none';
    const b = document.createElement('button'); b.type = 'button'; b.className = 'sayb'; b.innerHTML = MG.SAY_SVG; b.style.cssText = 'position:absolute;left:16px;bottom:16px;pointer-events:auto';
    b.onclick = e => { e.stopPropagation(); api.say(text()); }; el.appendChild(b); api.layer(el);
  };

  MG.games.monster = {
    title: 'Mønsterrommet',
    init(api) {
      this.t = 0; this.asked = 0; this.right = 0; this.gained = 0; this.flash = null; this.shake = 0; this.shown = api.opts.energy();
      this.state = 'play'; this.next();
      MG.sayButton(api, () => this.task.say);
      api.say('Mønsterrommet! Hva kommer etter? Trykk på riktig svar.');
    },
    next() {
      const a = this.api;
      if (this.asked >= MAX_TASKS || a.opts.energy() >= 100) return this.end();
      this.task = makeTask(a.opts.level()); this.tries = 0; this.state = 'play'; this.reveal = false;
    },
    btns() { const o = this.task.opts, n = o.length, w = 170; return o.map((it, i) => ({ it, x: 600 + (i - (n - 1) / 2) * (w + 30), y: 590, w })); },
    down(x, y) {
      if (this.state !== 'play') return;
      for (const b of this.btns()) if (Math.abs(x - b.x) < b.w / 2 && Math.abs(y - b.y) < b.w / 2) return this.answer(b);
    },
    answer(b) {
      const a = this.api, ok = same(b.it, this.task.ans);
      if (ok) {
        this.asked++; this.right++; this.gained += GAIN; a.opts.addEnergy(GAIN); a.opts.levelResult(true);
        a.sfx('win'); a.say('Riktig!'); this.flash = { txt: `+${GAIN} ⚡`, t: 1.3 }; this.state = 'wait'; this.reveal = true;
        a.fx.burst(b.x, b.y, { kind: 'star', n: 16, speed: 300 }); a.fx.burst(1020, 300, { kind: 'spark', n: 12, speed: 200 });
        setTimeout(() => { if (!this.dead) this.next(); }, 1300);
      } else {
        this.tries++; a.sfx('bad'); this.shake = .5;
        if (this.tries >= 2) { this.asked++; a.opts.levelResult(false); this.reveal = true; this.state = 'wait'; this.flash = { txt: 'SE HER! 👀', t: 1.8 }; a.say('Nesten! Se, det var denne.'); setTimeout(() => { if (!this.dead) this.next(); }, 2200); }
        else { this.flash = { txt: 'PRØV EN GANG TIL', t: 1.2 }; a.say('Prøv en gang til!'); }
      }
    },
    end() {
      if (this.state === 'done') return; this.state = 'done';
      const full = this.api.opts.energy() >= 100;
      this.api.finish({ stars: this.asked ? (this.right / this.asked >= 0.9 ? 3 : this.right / this.asked >= 0.6 ? 2 : 1) : 3, coins: 0,
        text: `DU FIKK +${this.gained} ENERGI ⚡` + (full ? '<br>BAREN ER FULL. NÅ KAN DU SPILLE!' : ''),
        sayText: `Du fikk ${this.gained} energi.` + (full ? ' Baren er full. Nå kan du spille!' : '') });
    },
    update(dt) {
      this.t += dt; this.shake = Math.max(0, this.shake - dt);
      if (this.flash) { this.flash.t -= dt; if (this.flash.t <= 0) this.flash = null; }
      this.shown += (this.api.opts.energy() - this.shown) * Math.min(1, dt * 4);
    },
    draw(g) {
      const D = this.api.D, t = this.t;
      D.img(D.tex('monsterrom', 1200, 800, (c, W, H, R) => {
        const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#3a2a6b'); gr.addColorStop(1, '#5a3f8c'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
        for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,255,255,${.04 + R() * .06})`; const s = 20 + R() * 40; c.save(); c.translate(R() * W, R() * H * .7); c.rotate(R() * 6); c.fillRect(-s / 2, -s / 2, s, s); c.restore(); }
        c.fillStyle = '#4a2e1d'; c.fillRect(0, 680, W, 120);
      }), 0, 0, 1200, 800);
      D.label('HVA KOMMER ETTER?', 600, 70, 44, '#121736', '#ffcf2e');
      // rekka
      const seq = this.task.seq, n = seq.length + 1, r = n > 7 ? 46 : 54, gap = r * 2.4, x0 = 600 - (n - 1) * gap / 2;
      const sx = this.shake ? Math.sin(this.shake * 60) * 10 : 0;
      D.rr(x0 - r - 30, 200, (n - 1) * gap + 2 * r + 60, 2 * r + 80, 30, 'rgba(255,255,255,.92)', '#121736', 5);
      seq.forEach((it, i) => drawItem(g, D, it, x0 + i * gap, 240 + r, r));
      const qx = x0 + seq.length * gap + sx;
      if (this.reveal) drawItem(g, D, this.task.ans, qx, 240 + r, r);
      else { D.circ(qx, 240 + r, r * .9, `rgba(255,207,46,${.6 + .3 * Math.sin(t * 5)})`, '#121736', 4); D.text('?', qx, 242 + r, r * 1.2, '#121736'); }
      // svarene
      for (const b of this.btns()) {
        const win = this.reveal && same(b.it, this.task.ans);
        D.shadow(b.x + 6, b.y + b.w / 2 + 6, b.w / 2, 12, .25);
        D.rr(b.x - b.w / 2, b.y - b.w / 2, b.w, b.w, 26, win ? '#c8f5c9' : '#fff', win ? '#3e9a41' : '#121736', 5);
        D.gloss(b.x - b.w / 2, b.y - b.w / 2, b.w, b.w, 26, .3);
        drawItem(g, D, b.it, b.x, b.y, b.w * .32);
      }
      // energimåler
      const lvl = Math.max(0, Math.min(100, this.shown)) / 100;
      D.rr(1060, 110, 90, 380, 24, '#2b3566', '#121736', 6);
      if (lvl > 0.02) D.rr(1072, 110 + 12 + (356 * (1 - lvl)), 66, 356 * lvl, 16, lvl < .4 ? '#ffb03d' : '#ffcf2e');
      D.text('⚡', 1105, 300, 44, '#fff'); D.text(Math.round(this.shown), 1105, 520, 32, '#fff');
      if (this.flash) D.label(this.flash.txt, 600, 150, 40, this.flash.txt[0] === '+' ? '#3e9a41' : '#e0457b');
      D.vignette(.2);
    }
  };
})();
