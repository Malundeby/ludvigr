// Skolestua: Regnekamp mot en annen spiller på sin egen enhet. Ti stykker hver, på hvert sitt nivå.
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
      g.fillStyle = '#f3e3c3'; g.fillRect(0, 0, 1200, 800);
      D.rr(140, 80, 920, 420, 16, '#2f4a3a', '#7a4a2a', 14);
      g.fillStyle = '#7a4a2a'; g.fillRect(120, 500, 960, 20);
      g.fillStyle = '#a77a4a'; g.fillRect(0, 620, 1200, 180);
      const chalk = (s, x, y, size) => D.text(s, x, y, size, 'rgba(255,255,255,.9)');
      if (this.state === 'lobby') {
        chalk('REGNEKAMP', 600, 150, 54);
        const b = this.btns();
        if (!b.length) { chalk('INGEN ANDRE SPILLER AKKURAT NÅ.', 600, 300, 30); chalk('BE NOEN ÅPNE MAIHAUGENSPILLET PÅ SIN ENHET.', 600, 350, 24); }
        else {
          chalk('HVEM VIL DU UTFORDRE?', 600, 250, 32);
          for (const x of b) { D.circ(x.x, x.y, 70, this.duel.shirt(x.p), '#fff', 6); D.text(x.p, x.x, x.y + 2, 60, '#fff'); }
        }
      } else if (this.state === 'wait' || this.state === 'join') {
        chalk(this.state === 'wait' ? `VENTER PÅ SVAR FRA ${this.opp}...` : 'KAMPEN STARTER...', 600, 260, 40);
        chalk('⏳', 600, 350, 60);
      } else {
        const d = this.cur(), [me, op, n] = this.score(d);
        chalk(`DU ${me}`, 380, 200, 60); chalk(`${this.opp || ''} ${op}`, 820, 200, 60);
        chalk(`DU HAR SVART PÅ ${this.mine.length} AV ${N}`, 600, 330, 28);
        chalk(`${this.opp || ''} HAR SVART PÅ ${n} AV ${N}`, 600, 380, 28);
        if (this.state === 'waitOpp') chalk(`VENTER PÅ ${this.opp}... ${Math.max(0, Math.ceil(WAIT - this.waitT))}`, 600, 450, 30);
      }
      if (this.flash) D.label(this.flash.txt, 600, 580, 34, '#e0457b');
    }
  };
})();
