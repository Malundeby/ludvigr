// Energisenteret: Regnekamp mot en annen spiller på sin egen enhet. Ti stykker hver, på hvert sitt nivå.
// For hvert stykke får den som svarte riktig raskest, poenget. Tiden måles på hver enhet.
(() => {
  const N = 10, WAIT = 120;

  MG.games.regn = {
    title: 'Regnekamp',
    init(api) {
      this.t = 0; this.mine = []; this.flash = null; this.duel = api.opts.duel; this.busy = false;
      if (this.duel.joinId) { this.state = 'join'; this.joinT = 0; api.say('Regnekamp! Gjør deg klar.'); }
      else this.toLobby(true);
    },
    toLobby(first) {
      this.state = 'lobby'; this.waitT = 0;
      if (first) this.api.say('Regnekamp! Trykk på den du vil utfordre.');
    },
    others() { return this.duel.list(); },
    btns() { const l = this.others(); return l.map((p, i) => ({ p, x: 600 + (i - (l.length - 1) / 2) * 200, y: 430 })); },
    down(x, y) {
      if (this.state !== 'lobby') return;
      for (const b of this.btns()) if (Math.hypot(x - b.x, y - b.y) < 80) {
        this.opp = b.p; this.state = 'wait'; this.waitT = 0; this.duel.invite(b.p); this.api.sfx('pop');
        this.api.say(`Nå spør vi ${b.p} om å være med.`); return;
      }
    },
    cur() { const d = this.duel.cur(); return d && d.kind === 'regn' ? d : null; },
    update(dt) {
      this.t += dt; if (this.flash) { this.flash.t -= dt; if (this.flash.t <= 0) this.flash = null; }
      const d = this.cur();
      if (this.state === 'wait') {
        this.waitT += dt;
        if (d && d.st === 'play' && d.from === this.duel.me) { this.id = d.id; this.opp = d.to; this.begin(); }
        else if (d && d.st === 'no') { this.flash = { txt: `${this.opp} SA NEI DENNE GANGEN`, t: 2.5 }; this.api.say(`${this.opp} kan ikke akkurat nå.`); this.duel.leave(d.id); this.toLobby(); }
        else if (this.waitT > 75) { this.flash = { txt: 'INGEN SVAR', t: 2.5 }; if (d) this.duel.leave(d.id); this.toLobby(); }
      } else if (this.state === 'join') {
        this.joinT += dt;
        if (d && d.id === this.duel.joinId && d.st === 'play') { this.id = d.id; this.opp = d.from; this.begin(); }
        else if (this.joinT > 15) { this.flash = { txt: 'FANT IKKE KAMPEN', t: 2 }; this.toLobby(); }
      } else if (this.state === 'waitOpp') {
        this.waitT += dt;
        const o = d && d.data && d.data[this.opp], done = o && o.a && o.a.length >= N;
        if (done || (d && d.st === 'quit') || (d && d.st === 'done') || this.waitT > WAIT || !d) this.result(d);
      }
    },
    async begin() {
      if (this.busy) return; this.busy = true;
      const a = this.api; this.state = 'play'; a.sfx('win');
      await a.dialog(`<div class="row2 sayrow"><h3>REGNEKAMP MOT ${this.opp}! 🧮</h3></div><p>TI STYKKER. DEN SOM SVARER RIKTIG RASKEST, FÅR POENGET!</p>`, [['START!', 1]],
        { sayText: `Regnekamp mot ${this.opp}! Ti stykker. Den som svarer riktig raskest, får poenget.` });
      for (let i = 0; i < N; i++) {
        if (this.dead) return;
        const d = this.cur(); if (d && d.st === 'quit') break;
        const t = MG.task(a.math()), t0 = performance.now();
        const ok = await a.ask(`STYKKE ${i + 1} AV ${N}<br>${t.a} ${t.op} ${t.b} = ?`, t.ans, `Hva er ${t.a} ${t.op === '+' ? 'pluss' : 'minus'} ${t.b}?`);
        if (ok === null) return;
        a.mathResult(ok);
        // Regnekampen står i energisenteret: hvert riktige svar gir 20 energi
        if (ok && a.opts.addEnergy) { a.opts.addEnergy(20); this.flash = { txt: '+20 ⚡', t: 1 }; }
        this.mine.push(ok ? Math.round(performance.now() - t0) : -1);
        this.duel.set(this.id, { a: this.mine });
      }
      this.state = 'waitOpp'; this.waitT = 0;
      a.say(`Ferdig! Nå venter vi på ${this.opp}.`);
    },
    score(d, final) {
      const o = (d && d.data && d.data[this.opp] && d.data[this.opp].a) || [];
      let me = 0, op = 0;
      // underveis telles bare stykkene begge har svart på
      for (let i = 0, n = final ? N : Math.min(this.mine.length, o.length); i < n; i++) {
        const x = this.mine[i] == null ? -1 : this.mine[i], y = o[i] == null ? -1 : o[i];
        if (x >= 0 && (y < 0 || x < y)) me++; else if (y >= 0 && (x < 0 || y < x)) op++;
      }
      return [me, op, o.length];
    },
    async result(d) {
      if (this.state === 'end') return; this.state = 'end';
      const a = this.api, [me, op, n] = this.score(d, true), quit = d && d.st === 'quit' && d.quit === this.opp;
      if (d && d.st === 'play') this.duel.set(this.id, { a: this.mine }, 'done');
      const win = me > op, tie = me === op;
      const coins = me + (win ? 5 : 0);
      let head = win ? `DU VANT ${me}–${op}! 🏆` : tie ? `UAVGJORT ${me}–${op}!` : `${this.opp} VANT ${op}–${me}`;
      if (quit || n < N) head += `<br><small>${this.opp} BLE IKKE FERDIG</small>`;
      a.finish({ stars: win ? 3 : tie ? 2 : 1, coins, text: `${head}<br>DU FÅR ${coins} KR.`, sayText: (win ? 'Du vant regnekampen!' : tie ? 'Det ble uavgjort!' : `${this.opp} vant denne gangen. Godt kjempet!`) + ` Du får ${coins} kroner.` });
    },
    draw(g) {
      const D = this.api.D;
      D.img(D.tex('skolestue', 1200, 800, (c, W, H, R) => {
        // tømmervegg i skolestua
        for (let y = 0; y < 620; y += 40) { const lg = c.createLinearGradient(0, y, 0, y + 40); lg.addColorStop(0, '#d9b27a'); lg.addColorStop(.5, '#c49a62'); lg.addColorStop(1, '#8a6238'); c.fillStyle = lg; c.fillRect(0, y, W, 40); c.strokeStyle = 'rgba(90,58,26,.35)'; c.lineWidth = 1.5; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(0, y + 10 + k * 9); for (let x = 0; x < W; x += 60) c.quadraticCurveTo(x + 30, y + 8 + k * 9 + (R() - .5) * 5, x + 60, y + 10 + k * 9); c.stroke(); } }
        // tavle med ramme og krittstøv
        c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(132, 82, 936, 436);
        c.fillStyle = '#7a4a2a'; c.fillRect(126, 66, 948, 448);
        const bg = c.createRadialGradient(600, 290, 50, 600, 290, 520); bg.addColorStop(0, '#3a5c48'); bg.addColorStop(1, '#22382b'); c.fillStyle = bg; c.fillRect(140, 80, 920, 420);
        for (let i = 0; i < 60; i++) { c.fillStyle = `rgba(255,255,255,${.02 + R() * .04})`; c.beginPath(); c.ellipse(150 + R() * 900, 90 + R() * 400, 20 + R() * 80, 6 + R() * 16, R() * 3, 0, 7); c.fill(); }
        // krittlist med kritt og svamp
        c.fillStyle = '#5a3418'; c.fillRect(120, 500, 960, 20); c.fillStyle = 'rgba(255,255,255,.15)'; c.fillRect(120, 500, 960, 3);
        for (const [x, col] of [[300, '#fff'], [340, '#ffd7ea'], [370, '#fff6a8']]) { c.fillStyle = col; c.fillRect(x, 492, 26, 8); }
        c.fillStyle = '#c9a36b'; c.fillRect(880, 486, 70, 16); c.fillStyle = '#4a4a4a'; c.fillRect(880, 496, 70, 6);
        // gulv og pult
        for (let x = 0; x < W; x += 70) { c.fillStyle = D.shadeCol('#a77a4a', ((x * 7) % 10) / 100 - .05); c.fillRect(x, 620, 68, 180); }
        c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(0, 620, W, 14);
        // abc-plakat og globus
        c.fillStyle = '#fff6d6'; c.fillRect(20, 120, 90, 120); c.fillStyle = '#e0453a'; c.font = '900 28px Trebuchet MS'; c.textAlign = 'center'; c.fillText('A B', 65, 165); c.fillStyle = '#2f6fd6'; c.fillText('C D', 65, 210);
        c.fillStyle = '#fff6d6'; c.fillRect(1090, 120, 90, 120); c.fillStyle = '#3e9a41'; c.fillText('1 2', 1135, 165); c.fillStyle = '#e0457b'; c.fillText('3 4', 1135, 210);
        c.fillStyle = '#6b4422'; c.fillRect(1110, 560, 50, 60); c.fillStyle = '#3f9ad6'; c.beginPath(); c.arc(1135, 530, 34, 0, 7); c.fill(); c.fillStyle = '#7ec45a'; c.beginPath(); c.ellipse(1125, 520, 14, 10, .5, 0, 7); c.ellipse(1146, 542, 10, 7, -.3, 0, 7); c.fill(); c.strokeStyle = '#d4a017'; c.lineWidth = 3; c.beginPath(); c.arc(1135, 530, 40, -2, 1.3); c.stroke();
      }), 0, 0, 1200, 800);
      const chalk = (s, x, y, size) => { g.save(); g.shadowColor = 'rgba(255,255,255,.5)'; g.shadowBlur = 6; D.text(s, x, y, size, 'rgba(255,255,255,.92)'); g.restore(); };
      if (this.state === 'lobby') {
        chalk('REGNEKAMP', 600, 150, 54);
        const b = this.btns();
        if (!b.length) { chalk('INGEN ANDRE SPILLER AKKURAT NÅ.', 600, 300, 30); chalk('BE NOEN ÅPNE MAIHAUGENSPILLET PÅ SIN ENHET.', 600, 350, 24); }
        else {
          chalk('HVEM VIL DU UTFORDRE?', 600, 250, 32);
          for (const x of b) { const pulse = 1 + Math.sin(this.t * 3 + x.x) * .03; D.shadow(x.x + 6, x.y + 78, 60, 10, .3); D.circ(x.x, x.y, 70 * pulse, this.duel.shirt(x.p), '#fff', 6); D.gloss(x.x - 60, x.y - 62, 120, 120, 60, .35); D.text(x.p, x.x, x.y + 2, 60, '#fff'); }
        }
      } else if (this.state === 'wait' || this.state === 'join') {
        chalk(this.state === 'wait' ? `VENTER PÅ SVAR FRA ${this.opp}...` : 'KAMPEN STARTER...', 600, 260, 40);
        for (let k = 0; k < 3; k++) D.circ(560 + k * 40, 350, 10 + Math.max(0, Math.sin(this.t * 5 - k)) * 6, 'rgba(255,255,255,.85)');
      } else {
        const d = this.cur(), [me, op, n] = this.score(d);
        chalk(`DU ${me}`, 380, 200, 60); chalk(`${this.opp || ''} ${op}`, 820, 200, 60);
        chalk(`DU HAR SVART PÅ ${this.mine.length} AV ${N}`, 600, 330, 28);
        chalk(`${this.opp || ''} HAR SVART PÅ ${n} AV ${N}`, 600, 380, 28);
        if (this.state === 'waitOpp') chalk(`VENTER PÅ ${this.opp}... ${Math.max(0, Math.ceil(WAIT - this.waitT))}`, 600, 450, 30);
      }
      if (this.flash) D.label(this.flash.txt, 600, 580, 34, '#e0457b');
      D.vignette(.2);
    }
  };
})();
