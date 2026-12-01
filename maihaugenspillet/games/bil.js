// OL-museet: bilrace med Lynraketten. Ingen regnestykker.
// Før start: sveiv i gang motoren. Motoren er så sterk at bilen stiler seg på bakhjulene,
// og to hjelpere må hoppe på panseret før den kommer ned og suser av gårde. Det skjer ved starten av hver runde.
// Styr ved å dra fingeren i den retningen bilen skal kjøre. Tre runder.
// Alene: tre datamaskinbiler. Med andre: hver kjører på sin egen enhet, og man kan hjelpe de andre ned fra bakhjulene.
(() => {
  const LAPS = 3, HALFW = 62, VMAX = 430, VOFF = 170, ACC = 520, TURN = 3.4, CRANKS = 3, JUMPS = 2;
  const CTRL = [[200, 560], [170, 330], [270, 175], [500, 165], [610, 300], [730, 170], [960, 165], [1070, 300], [960, 450], [1050, 600], [900, 720], [600, 705], [450, 590], [320, 715]];
  const AI = [['🤖', '#8e4fd6'], ['🤖', '#3e9a41'], ['🤖', '#ff8a1e']];
  // banen: glatt kurve gjennom punktene (Catmull-Rom), med lengde langs banen
  const PTS = [], CUM = [0];
  for (let i = 0; i < CTRL.length; i++) {
    const p0 = CTRL[(i - 1 + CTRL.length) % CTRL.length], p1 = CTRL[i], p2 = CTRL[(i + 1) % CTRL.length], p3 = CTRL[(i + 2) % CTRL.length];
    for (let k = 0; k < 24; k++) {
      const t = k / 24, t2 = t * t, t3 = t2 * t;
      PTS.push([0, 1].map(j => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
    }
  }
  for (let i = 1; i <= PTS.length; i++) { const a = PTS[i - 1], b = PTS[i % PTS.length]; CUM.push(CUM[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); }
  const N = PTS.length, LEN = CUM[N];
  // boostfelt og oljeflekker langs banen (andel av banen og sideveis plass)
  const PADS = [[0.18, 'boost', -26], [0.33, 'oil', 24], [0.5, 'boost', 22], [0.64, 'oil', -24], [0.8, 'boost', -20], [0.92, 'oil', 20]].map(([f, kind, side]) => {
    const i = Math.floor(f * N), p = PTS[i], q = PTS[(i + 1) % N], a = Math.atan2(q[1] - p[1], q[0] - p[0]);
    return { kind, a, x: p[0] - Math.sin(a) * side, y: p[1] + Math.cos(a) * side };
  });
  const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
  const wrapA = a => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
  function nearest(x, y, guess) {
    let best = guess, bd = 1e12;
    for (let k = -30; k <= 30; k++) { const i = (guess + k + N) % N, d = (PTS[i][0] - x) ** 2 + (PTS[i][1] - y) ** 2; if (d < bd) { bd = d; best = i; } }
    return [best, Math.sqrt(bd)];
  }

  MG.games.bil = {
    snow: true, title: 'Bilrace med Lynraketten',
    init(api) {
      this.t = 0; this.duel = api.opts.duel || null; this.sel = new Set(); this.btns = []; this.flash = null; this.smoke = []; this.joy = null; this.keys = {};
      this.remote = {}; this.sentT = 0; this.helpsUsed = 0; this.myHelp = {};
      if (this.duel && this.duel.joinId) { this.state = 'joinwait'; this.joinT = 0; api.say('Bilrace! Vent til løpet starter.'); }
      else { this.state = 'lobby'; api.say('Bilrace med Lynraketten! Kjør alene, eller velg noen å kjøre mot.'); }
    },
    // --- biler ---
    makeCar(slot, who, color, ai) {
      const i0 = (N - 6 - slot * 7) % N, i1 = (i0 + 1) % N, a = ang(PTS[i0], PTS[i1]), side = slot % 2 ? 1 : -1;
      const x = PTS[i0][0] + Math.cos(a + Math.PI / 2) * side * 26, y = PTS[i0][1] + Math.sin(a + Math.PI / 2) * side * 26;
      return { who, color, ai, x, y, a, v: 0, idx: i0, lap: -1 + (i0 > N / 2 ? 0 : 1), prog: 0, ph: 'crank', cranks: 0, jumps: 0, jumpAnim: [], rearT: 0, boost: 0, fin: 0, vmax: ai ? MG.rnd(330, 380) : VMAX, aiT: MG.rnd(1.2, 2.4) };
    },
    startRace(players) {
      this.state = 'race'; this.cars = [];
      const me = this.duel ? this.duel.me : 'DU';
      this.me = this.makeCar(0, me, this.duel ? this.duel.shirt(me) : this.api.shirt, false);
      this.cars.push(this.me);
      if (!players) AI.forEach((c, i) => this.cars.push(this.makeCar(i + 1, c[0], c[1], true)));
      this.goAt = this.now() + 5000; this.api.sfx('pop');
      this.api.say('Sveiv i gang motoren! Trykk på skjermen.');
    },
    now() { return this.duel ? this.duel.now() : Date.now(); },
    cur() { const d = this.duel && this.duel.cur(); return d && d.kind === 'bil' ? d : null; },
    joined(d) { return (d.players || []).filter(q => d.joined && d.joined[q] && !(d.out && d.out[q])); },
    // --- trykk ---
    down(x, y) {
      for (const b of this.btns) if (x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h) { b.fn(); return; }
      if (this.state !== 'race') return;
      // hjelp en annen spiller ned fra bakhjulene
      for (const q in this.remote) { const r = this.remote[q]; if (r.ph === 'rear' && Math.hypot(x - r.x, y - (r.y - 50)) < 55) { this.myHelp[q] = (this.myHelp[q] || 0) + 1; this.api.sfx('pop'); this.flash = { txt: `DU HJALP ${q}! 💪`, t: 1 }; this.sendNow = true; return; } }
      const c = this.me;
      if (c.ph === 'crank') { this.crank(); return; }
      if (c.ph === 'rear' && this.now() >= this.goAt) { this.jump(c); return; }
      this.joy = { x0: x, y0: y, x, y };
    },
    move(x, y) { if (this.joy) { this.joy.x = x; this.joy.y = y; } },
    up() { this.joy = null; },
    key(k, d) {
      this.keys[k] = d;
      if (d && (k === ' ' || k === 'Enter') && this.state === 'race') { if (this.me.ph === 'crank') this.crank(); else if (this.me.ph === 'rear' && this.now() >= this.goAt) this.jump(this.me); }
    },
    crank() {
      const c = this.me; c.cranks++; this.api.sfx('tick');
      if (c.cranks >= CRANKS) { c.ph = 'ready'; this.api.sfx('win'); this.api.say('Brrrom! Motoren går!'); }
    },
    rear(c) {
      c.ph = 'rear'; c.v = 0; c.jumps = 0; c.rearT = 0; c.jumpAnim = [];
      if (!c.ai) { this.api.sfx('bad'); this.api.say(MG.pick(['Oi! Bilen stiler seg! Trykk for å hoppe på panseret!', 'Den stiler seg igjen! Hopp på panseret!'])); }
    },
    jump(c) {
      if (c.ph !== 'rear' || c.jumps >= JUMPS) return;
      c.jumps++; c.jumpAnim.push(0); if (!c.ai) this.api.sfx('pop');
      if (c.jumps >= JUMPS) setTimeout(() => { if (this.dead || c.ph !== 'rear') return; c.ph = 'drive'; c.boost = 1.6; if (!c.ai) { this.api.sfx('win'); this.api.say('Wroom!'); } }, 450);
    },
    // --- oppdatering ---
    update(dt) {
      this.t += dt;
      if (this.flash) { this.flash.t -= dt; if (this.flash.t <= 0) this.flash = null; }
      this.smoke = this.smoke.filter(s => (s.t += dt) < 0.8);
      const d = this.cur();
      if (this.state === 'wait') {
        this.waitT += dt;
        if (d && d.st === 'play') { this.goPlayers(d); }
        else if (d && (d.st === 'no' || d.st === 'quit')) { this.flash = { txt: 'INGEN KUNNE KJØRE', t: 2 }; this.duel.leave(d.id); this.state = 'lobby'; }
        else if (this.waitT > 75) { if (d) this.duel.leave(d.id); this.state = 'lobby'; this.flash = { txt: 'INGEN SVARTE', t: 2 }; }
      } else if (this.state === 'joinwait') {
        this.joinT += dt;
        if (d && d.st === 'play') this.goPlayers(d);
        else if ((d && d.st === 'quit') || this.joinT > 90) { this.flash = { txt: 'LØPET BLE AVLYST', t: 2 }; this.state = 'lobby'; }
      }
      if (this.state !== 'race') return;
      const now = this.now();
      for (const c of this.cars) this.step(c, dt, now);
      if (d) this.net(d, dt);
      // ferdig: alle i mål, eller en stund etter at jeg kom i mål
      if (!this.ended) {
        const others = this.cars.filter(c => c !== this.me).map(c => c.fin).concat(Object.values(this.remote).map(r => r.fin));
        const all = this.me.fin && others.every(f => f);
        if (all || (this.me.fin && now - this.me.fin > 25000)) this.end();
        // alle de andre er i mål: vent litt på meg, og avslutt så (jeg blir sist)
        else if (!this.me.fin && others.length && others.every(f => f)) { this.lastT = (this.lastT || 0) + dt; if (this.lastT > 30) this.end(); }
      }
    },
    step(c, dt, now) {
      if (c.fin) { c.v *= 0.96; c.x += Math.cos(c.a) * c.v * dt; c.y += Math.sin(c.a) * c.v * dt; return; }
      if (c.ph === 'crank') { if (c.ai && now > this.goAt - 3000) c.ph = 'ready'; if (now >= this.goAt && !c.ai) { c.cranks = CRANKS; c.ph = 'ready'; } return; }
      if (c.ph === 'ready') { if (now >= this.goAt) this.rear(c); return; }
      if (!c.ai && c.ph !== 'rear') this.helpsUsed = this.helpsFor(c.who);   // hjelp som kom for sent, spares ikke til neste gang
      if (c.ph === 'rear') {
        c.rearT += dt; c.jumpAnim = c.jumpAnim.map(j => Math.min(1, j + dt / 0.4));
        if (Math.random() < dt * 14) this.smoke.push({ x: c.x - Math.cos(c.a) * 34, y: c.y - Math.sin(c.a) * 34, t: 0 });
        if (c.ai && c.rearT > c.aiT && c.jumps < JUMPS && c.rearT > c.aiT + c.jumps * 0.5) this.jump(c);
        if (!c.ai) { const h = this.helpsFor(c.who); while (this.helpsUsed < h) { this.helpsUsed++; this.jump(c); } }
        return;
      }
      // kjøring
      let want = null;
      if (c.ai) { const tgt = PTS[(c.idx + 14) % N]; want = Math.atan2(tgt[1] - c.y, tgt[0] - c.x); }
      else if (this.joy) { const jx = this.joy.x - this.joy.x0, jy = this.joy.y - this.joy.y0; if (Math.hypot(jx, jy) > 18) want = Math.atan2(jy, jx); }
      if (!c.ai) { if (this.keys.ArrowLeft) c.a -= TURN * dt; if (this.keys.ArrowRight) c.a += TURN * dt; }
      if (want !== null) { const da = wrapA(want - c.a); c.a += Math.sign(da) * Math.min(Math.abs(da), TURN * dt); }
      const [idx, dist] = nearest(c.x, c.y, c.idx);
      // boostfelt gir fart, olje får bilen til å skli
      for (const pd of PADS) if (Math.hypot(c.x - pd.x, c.y - pd.y) < 34 && (c.padT || 0) <= 0) {
        c.padT = 0.8;
        if (pd.kind === 'boost') { c.boost = Math.max(c.boost, 0.9); if (!c.ai) { this.api.sfx('coin'); this.flash = { txt: 'BOOST! ⚡', t: 0.8 }; } }
        else { c.slip = 0.9; if (!c.ai) { this.api.sfx('bad'); this.flash = { txt: 'OLJE! 🛢️ BILEN SKLIR', t: 0.9 }; } }
      }
      if (c.padT > 0) c.padT -= dt;
      if (c.slip > 0) { c.slip -= dt; c.a += Math.sin(this.t * 18) * 2.4 * dt; }
      const off = dist > HALFW, top = (c.boost > 0 ? VMAX * 1.45 : off ? VOFF : c.vmax) * (c.slip > 0 ? 0.6 : 1);
      if (c.boost > 0) c.boost -= dt;
      c.v += (c.v < top ? ACC : -ACC * 1.6) * dt; c.v = Math.max(0, c.v);
      c.x += Math.cos(c.a) * c.v * dt; c.y += Math.sin(c.a) * c.v * dt;
      c.x = Math.max(20, Math.min(1180, c.x)); c.y = Math.max(100, Math.min(785, c.y));
      // runder: over mållinja forover gir ny runde, bakover trekker fra
      if (c.idx > N * 0.85 && idx < N * 0.15) { c.lap++; this.newLap(c); }
      else if (c.idx < N * 0.15 && idx > N * 0.85) c.lap--;
      c.idx = idx; c.prog = c.lap * LEN + CUM[idx];
      if (off && !c.ai && Math.random() < dt * 8) this.smoke.push({ x: c.x, y: c.y, t: 0, dust: true });
    },
    newLap(c) {
      if (c.lap >= LAPS) { c.fin = this.now(); if (!c.ai) { this.api.sfx('win'); this.api.say('I mål!'); this.sendNow = true; } return; }
      if (c.lap >= 1) { this.rear(c); if (!c.ai) { this.flash = { txt: `RUNDE ${c.lap + 1} AV ${LAPS}`, t: 1.5 }; this.sendNow = true; } }
    },
    // --- nett: send min bil, les de andre ---
    goPlayers(d) {
      this.id = d.id; this.startRace(this.joined(d));
      this.goAt = (d.t0 || this.now()) + 6000;
      this.peers = this.joined(d).filter(q => q !== this.duel.me);
    },
    helpsFor(me) { let n = 0; for (const q in this.remote) n += (this.remote[q].help && this.remote[q].help[me]) || 0; return n; },
    net(d, dt) {
      this.sentT += dt;
      const c = this.me;
      if (this.sentT > 0.45 || this.sendNow) {
        this.sentT = 0; this.sendNow = false;
        this.duel.set(this.id, { x: Math.round(c.x), y: Math.round(c.y), a: +c.a.toFixed(2), p: Math.round(c.prog), lap: c.lap, ph: c.ph, fin: c.fin || 0, help: this.myHelp });
      }
      for (const q of this.peers) {
        const v = d.data && d.data[q], gone = d.out && d.out[q];
        if (!v) continue;
        const r = this.remote[q] || (this.remote[q] = { x: v.x, y: v.y, a: v.a, color: this.duel.shirt(q) });
        const k = Math.min(1, dt * 7); r.x += (v.x - r.x) * k; r.y += (v.y - r.y) * k; r.a += wrapA(v.a - r.a) * k;
        Object.assign(r, { p: v.p, lap: v.lap, ph: v.ph, fin: v.fin || (gone ? -1 : 0), help: v.help });
      }
    },
    standings() {
      const list = this.cars.map(c => ({ who: c.who, color: c.color, p: c.prog, fin: c.fin, me: c === this.me }));
      for (const q in this.remote) { const r = this.remote[q]; if (r.fin !== -1) list.push({ who: q, color: r.color, p: r.p || 0, fin: r.fin }); }
      return list.sort((a, b) => (a.fin && b.fin) ? a.fin - b.fin : a.fin ? -1 : b.fin ? 1 : b.p - a.p);
    },
    end() {
      this.ended = true; this.state = 'done';
      const st = this.standings(), place = st.findIndex(s => s.me) + 1, coins = [15, 10, 7, 5, 5, 5][place - 1] || 5;
      if (this.id) this.duel.leave(this.id);
      // poeng: tida på tre runder i tideler (lavest er best). Ble man ikke ferdig, teller det ikke.
      const tid = this.me.fin ? Math.round((this.me.fin - this.goAt) / 100) : null;
      this.api.finish({ stars: place === 1 ? 3 : place === 2 ? 2 : 1, coins, score: tid, raceAi: this.cars.filter(c => c.ai && c.fin).map(c => Math.round((c.fin - this.goAt) / 100)),
        text: `${place === 1 ? 'DU VANT! 🏆' : `DU KOM PÅ ${place}. PLASS!`}<br>${st.map((s, i) => `${i + 1}. ${s.me ? 'DU' : s.who}`).join('  ')}<br>DU FÅR ${coins} KR.`,
        sayText: (place === 1 ? 'Du vant bilracet!' : `Du kom på ${place}. plass!`) + ` Du får ${coins} kroner.` });
    },
    // --- tegning ---
    drawTrack(g) {
      const D = this.api.D;
      D.grass(0, 0, 1200, 800, '#7fbf5a');
      D.img(D.tex('bilbane', 1200, 800, (c, W, H, R) => {
        const path = () => { c.beginPath(); PTS.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
        c.lineJoin = 'round';
        // skygge og gruskant
        c.save(); c.translate(6, 8); path(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = HALFW * 2 + 22; c.stroke(); c.restore();
        path(); c.strokeStyle = '#c9b27a'; c.lineWidth = HALFW * 2 + 40; c.globalAlpha = .55; c.stroke(); c.globalAlpha = 1;
        path(); c.strokeStyle = '#e0453a'; c.lineWidth = HALFW * 2 + 16; c.stroke();
        path(); c.strokeStyle = '#fff'; c.setLineDash([22, 22]); c.stroke(); c.setLineDash([]);
        path(); c.strokeStyle = '#555a66'; c.lineWidth = HALFW * 2; c.stroke();
        // asfaltkorn og bremsespor
        path(); c.strokeStyle = 'rgba(255,255,255,.05)'; c.lineWidth = HALFW * 1.2; c.stroke();
        c.save(); path(); c.lineWidth = HALFW * 2; c.strokeStyle = '#000'; c.globalCompositeOperation = 'source-over';
        for (let i = 0; i < 2500; i++) { const p = PTS[Math.floor(R() * PTS.length)], ox = (R() - .5) * HALFW * 2, oy = (R() - .5) * HALFW * 2; c.fillStyle = R() < .5 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.18)'; c.fillRect(p[0] + ox, p[1] + oy, 2, 2); }
        c.restore();
        path(); c.strokeStyle = 'rgba(30,30,30,.18)'; c.lineWidth = 6; c.setLineDash([60, 140]); c.lineDashOffset = 20; c.stroke(); c.setLineDash([]);
        path(); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 4; c.setLineDash([26, 30]); c.stroke(); c.setLineDash([]);
      }), 0, 0, 1200, 800);
      // mållinje
      const a = ang(PTS[0], PTS[1]) + Math.PI / 2;
      g.save(); g.translate(PTS[0][0], PTS[0][1]); g.rotate(a);
      for (let i = -4; i < 4; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#121736' : '#fff'; g.fillRect(i * 15.5, -10 + j * 10, 15.5, 10); }
      g.restore();
      MG.emo(g, '🏁', PTS[0][0] - 95, PTS[0][1], 44);
      // tilskuere og trær
      D.bush(620, 470, 34, '#2f6f3a'); D.bush(380, 420, 30, '#2f6f3a'); D.bush(820, 330, 38); D.bush(860, 360, 24); MG.emo(g, '🏟️', 610, 560, 70);
      // flagg langs banen som vaier
      for (const [fx, fy, col] of [[560, 470, '#e0457b'], [660, 470, '#ffcf2e'], [700, 560, '#3fa9f5']]) { g.strokeStyle = '#4b5361'; g.lineWidth = 3; g.beginPath(); g.moveTo(fx, fy); g.lineTo(fx, fy - 40); g.stroke(); g.fillStyle = col; g.beginPath(); g.moveTo(fx, fy - 40); g.quadraticCurveTo(fx + 12, fy - 36 + Math.sin(MG.t * 6 + fx) * 3, fx + 24, fy - 34); g.lineTo(fx, fy - 26); g.fill(); }
    },
    drawCar(g, c, isMe) {
      const D = this.api.D, rear = c.ph === 'rear';
      g.save(); g.translate(c.x, c.y); g.rotate(c.a);
      const L = rear ? 44 : 64, lift = rear ? 26 : 0;
      g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(-4 + lift * 0.6, 6, 36, 20, 0, 0, 7); g.fill();
      g.translate(-lift * 0.5, -lift * 0.3);
      // bakhjul store, forhjul små
      D.rr(-L / 2 - 4, -24, 20, 12, 4, '#121736'); D.rr(-L / 2 - 4, 12, 20, 12, 4, '#121736');
      if (!rear) { D.rr(L / 2 - 18, -21, 14, 8, 3, '#121736'); D.rr(L / 2 - 18, 13, 14, 8, 3, '#121736'); }
      const bg = g.createLinearGradient(0, -16, 0, 16); bg.addColorStop(0, D.shadeCol(c.color, 0.35)); bg.addColorStop(.45, c.color); bg.addColorStop(1, D.shadeCol(c.color, -0.35));
      D.rr(-L / 2, -16, L, 32, 12, bg, '#121736', 3);
      g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(-L / 2 + 6, -3, L - 30, 6);
      g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.roundRect(-L / 2 + 4, -14, L - 12, 6, 3); g.fill();
      D.rr(L / 2 - 22, -11, 12, 22, 5, '#a8dcff', '#121736', 2); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(L / 2 - 20, -9, 3, 10);
      D.circ(L / 2 - 2, -10, 3, '#fff6a8'); D.circ(L / 2 - 2, 10, 3, '#fff6a8');
      D.rr(-L / 2 - 10, -7, 12, 14, 4, '#9aa3ad', '#4b5361', 2);
      D.rr(-L / 2 - 12, -18, 8, 36, 3, D.shadeCol(c.color, -0.2), '#121736', 2);
      if (c.boost > 0 || (c.ph === 'drive' && c.v > 300)) { g.fillStyle = c.boost > 0 ? '#ffcf2e' : '#ff8a1e'; g.beginPath(); g.moveTo(-L / 2 - 10, -6); g.lineTo(-L / 2 - 30 - Math.random() * 14, 0); g.lineTo(-L / 2 - 10, 6); g.fill(); }
      g.rotate(-c.a);
      D.text(c.who === 'DU' ? 'L' : c.who, 0, 0, c.who.length > 1 ? 18 : 20, '#fff');
      g.restore();
      if (isMe) { const by = c.y - 46 + Math.sin(MG.t * 6) * 3; g.fillStyle = '#ffcf2e'; g.strokeStyle = '#121736'; g.lineWidth = 2; g.beginPath(); g.moveTo(c.x - 8, by - 6); g.lineTo(c.x + 8, by - 6); g.lineTo(c.x, by + 6); g.closePath(); g.fill(); g.stroke(); }
      if (c.ph === 'drive' && c.v > 200 && Math.random() < .2) this.api.fx.burst(c.x - Math.cos(c.a) * 40, c.y - Math.sin(c.a) * 40, { kind: 'puff', n: 1, speed: 20, colors: ['rgba(220,220,220,.6)'], size: .5, life: .5 });
      // hjelpere: står ved siden av og hopper opp på panseret
      if (rear) {
        for (let h = 0; h < JUMPS; h++) {
          const j = c.jumpAnim[h], side = h ? 1 : -1;
          const sx = c.x + Math.cos(c.a + side * 1.6) * 52, sy = c.y + Math.sin(c.a + side * 1.6) * 52;
          const hx = c.x + Math.cos(c.a) * 14, hy = c.y + Math.sin(c.a) * 14 - 18;
          const p = j == null ? 0 : j, x = sx + (hx - sx) * p, y = sy + (hy - sy) * p - Math.sin(p * Math.PI) * 40;
          D.circ(x, y + 10, 11, h ? '#2f6fd6' : '#ffcf2e', '#121736', 2); D.circ(x, y - 6, 8, '#f2c29b', '#121736', 2);
        }
      }
    },
    drawRemote(g, q, r) {
      if (r.fin === -1) return;
      this.drawCar(g, { x: r.x, y: r.y, a: r.a, ph: r.ph, who: q, color: r.color, jumpAnim: [], v: 0, boost: 0 }, false);
      if (r.ph === 'rear') { this.api.D.label('HJELP! 💪', r.x, r.y - 52, 18, '#e0457b'); }
    },
    button(x, y, w, h, txt, fn, col) {
      const D = this.api.D; D.rr(x, y + 6, w, h, h / 2, 'rgba(0,0,0,.3)'); D.rr(x, y, w, h, h / 2, col || '#7ee081', '#121736', 4); D.gloss(x + 4, y + 4, w - 8, h - 8, h / 2 - 4, .5); D.text(txt, x + w / 2, y + h / 2 + 2, Math.min(30, h * 0.45), '#121736');
      this.btns.push({ x, y, w, h, fn });
    },
    drawLobby(g) {
      const D = this.api.D, d = this.duel;
      this.drawTrack(g); g.fillStyle = 'rgba(18,23,54,.35)'; g.fillRect(0, 0, 1200, 800); D.rr(240, 90, 720, 140, 30, 'rgba(255,255,255,.92)');
      D.text('🏎️ BILRACE MED LYNRAKETTEN', 600, 140, 50, '#121736');
      D.text('STYR VED Å DRA FINGEREN DIT BILEN SKAL KJØRE', 600, 200, 24, '#121736');
      this.button(380, 260, 440, 90, 'KJØR ALENE 🏁', () => this.startRace(null));
      const list = d ? d.list() : [];
      if (list.length) {
        D.text('ELLER VELG HVEM DU VIL KJØRE MOT:', 600, 420, 26, '#fff');
        list.forEach((q, i) => {
          const x = 600 + (i - (list.length - 1) / 2) * 140, on = this.sel.has(q);
          D.circ(x, 510, 52, d.shirt(q), on ? '#ffcf2e' : '#fff', on ? 10 : 5); D.text(q, x, 512, 44, '#fff');
          this.btns.push({ x: x - 55, y: 455, w: 110, h: 110, fn: () => { on ? this.sel.delete(q) : this.sel.add(q); this.api.sfx('tick'); } });
        });
        if (this.sel.size) this.button(420, 610, 360, 80, 'INVITER 📨', () => {
          this.duel.invite([...this.sel]); this.state = 'wait'; this.waitT = 0; this.api.say('Nå spør vi de andre.');
        }, '#ffcf2e');
      } else D.text('INGEN ANDRE SPILLER AKKURAT NÅ', 600, 450, 24, '#fff');
    },
    drawWait(g) {
      const D = this.api.D, d = this.cur();
      this.drawTrack(g); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(0, 0, 1200, 800);
      if (this.state === 'joinwait') { D.text('VENTER PÅ AT LØPET STARTER... ⏳', 600, 360, 40, '#121736'); return; }
      const j = d ? this.joined(d).filter(q => q !== this.duel.me) : [];
      D.text('VENTER PÅ SVAR... ⏳', 600, 220, 42, '#121736');
      D.text(j.length ? `MED: ${j.join(', ')}` : 'INGEN HAR SVART ENNÅ', 600, 300, 32, '#121736');
      if (j.length && d && d.st === 'inv') this.button(420, 380, 360, 90, 'START LØPET! 🏁', () => { this.duel.start(d.id); this.api.sfx('win'); });
    },
    draw(g) {
      const D = this.api.D; this.btns = [];
      if (this.state === 'lobby') return this.drawLobby(g);
      if (this.state === 'wait' || this.state === 'joinwait') return this.drawWait(g);
      this.drawTrack(g);
      for (const pd of PADS) {
        g.save(); g.translate(pd.x, pd.y); g.rotate(pd.a);
        if (pd.kind === 'boost') { this.api.D.rr(-34, -20, 68, 40, 8, '#ffcf2e', '#c48a10', 3); g.fillStyle = '#e0453a'; for (let k = -1; k <= 1; k++) { const o = ((this.t * 60) % 24) - 12 + k * 20; g.beginPath(); g.moveTo(o - 6, -12); g.lineTo(o + 6, 0); g.lineTo(o - 6, 12); g.lineTo(o - 1, 0); g.closePath(); g.fill(); } }
        else { g.fillStyle = 'rgba(20,20,30,.85)'; g.beginPath(); g.ellipse(0, 0, 34, 22, 0, 0, 7); g.ellipse(18, 10, 14, 10, 0, 0, 7); g.ellipse(-20, -8, 12, 9, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(160,120,255,.35)'; g.beginPath(); g.ellipse(-8, -6, 12, 5, -0.3, 0, 7); g.fill(); }
        g.restore();
      }
      for (const s of this.smoke) { g.fillStyle = s.dust ? `rgba(150,120,70,${0.5 - s.t * 0.6})` : `rgba(230,230,230,${0.7 - s.t * 0.8})`; g.beginPath(); g.arc(s.x, s.y, 10 + s.t * 30, 0, 7); g.fill(); }
      for (const q in this.remote) this.drawRemote(g, q, this.remote[q]);
      for (const c of this.cars) if (c !== this.me) this.drawCar(g, c, false);
      this.drawCar(g, this.me, true);
      // styrespak der fingeren er
      if (this.joy) { D.circ(this.joy.x0, this.joy.y0, 50, null, 'rgba(255,255,255,.6)', 4); D.circ(this.joy.x, this.joy.y, 18, 'rgba(255,255,255,.7)'); }
      // topp: runde og plassering
      const st = this.standings(), place = st.findIndex(s => s.me) + 1, c = this.me, now = this.now();
      D.rr(14, 14, 330, 56, 28, 'rgba(18,23,54,.85)'); D.text(`RUNDE ${Math.max(1, Math.min(LAPS, c.lap + 1))} AV ${LAPS}   ${place}. PLASS`, 179, 43, 24, '#fff');
      D.rr(860, 14, 326, 56, 28, 'rgba(18,23,54,.85)');
      st.slice(0, 6).forEach((s, i) => { D.circ(892 + i * 52, 42, 20, s.color, s.me ? '#ffcf2e' : '#fff', s.me ? 5 : 3); D.text(s.me ? 'DU' : s.who, 892 + i * 52, 43, s.who.length > 1 || s.me ? 13 : 18, '#fff'); });
      if (c.ph === 'crank') D.label(`TRYKK FOR Å SVEIVE! ${'🔧'.repeat(c.cranks)}${'⚪'.repeat(CRANKS - c.cranks)}`, 600, 400, 34, '#e0457b');
      else if (c.ph === 'ready') D.label(`MOTOREN GÅR! START OM ${Math.max(1, Math.ceil((this.goAt - now) / 1000))}`, 600, 400, 34);
      else if (c.ph === 'rear') D.label(`BILEN STILER SEG! TRYKK FOR Å HOPPE PÅ PANSERET! ${c.jumps}/${JUMPS}`, 600, 400, 28, '#e0457b');
      else if (c.fin) D.label(`I MÅL! ${place}. PLASS 🏁`, 600, 400, 40, '#3e9a41');
      if (this.flash) D.label(this.flash.txt, 600, 340, 32, '#2f6fd6');
      D.vignette(.2);
    }
  };
})();
