// Energi: regn stykker for å fylle energibaren. Hvert minispill koster energi.
(() => {
  const MAX_TASKS = 5, GAIN = 20;

  MG.games.energi = {
    title: 'Regn for energi',
    init(api) {
      this.t = 0; this.gained = 0; this.right = 0; this.asked = 0; this.flash = null; this.shown = api.opts.energy();
      this.run();
    },
    async run() {
      const a = this.api;
      while (this.asked < MAX_TASKS && a.opts.energy() < 100) {
        const t = MG.task(a.math());
        const ok = await a.ask(`⚡ REGN FOR ENERGI<br>${t.a} ${t.op} ${t.b} = ?`, t.ans,
          `${t.a} ${t.op === '+' ? 'pluss' : 'minus'} ${t.b}. Hva blir det?`,
          `<span>${t.a}</span><span class="op">${t.op}</span><span>${t.b}</span><span class="op">=</span><span class="q">?</span>`);
        if (this.dead || ok === null) return;
        a.mathResult(ok); this.asked++;
        // hvert riktige svar gir 20 energi (feil to ganger gir et nytt stykke)
        const gain = ok ? GAIN : 0;
        if (gain) {
          this.right++; this.gained += gain; a.opts.addEnergy(gain);
          this.flash = { txt: `+${gain} ⚡`, t: 1.2 };
          a.fx.burst(840, 420, { kind: 'star', n: 14, speed: 260 }); a.fx.burst(840, 420, { kind: 'spark', n: 10, speed: 180 });
        } else this.flash = { txt: 'PRØV ET NYTT STYKKE', t: 1.2 };
      }
      if (this.dead) return;
      const full = a.opts.energy() >= 100;
      a.finish({ stars: this.asked ? (this.right / this.asked >= 0.9 ? 3 : this.right / this.asked >= 0.6 ? 2 : 1) : 3, coins: 0,
        text: `DU FIKK +${this.gained} ENERGI ⚡` + (full ? '<br>BAREN ER FULL. NÅ KAN DU SPILLE!' : '<br>REGN MER FOR Å FYLLE BAREN.'),
        sayText: `Du fikk ${this.gained} energi.` + (full ? ' Baren er full. Nå kan du spille!' : ' Regn mer for å fylle baren.') });
    },
    update(dt) {
      this.t += dt; if (this.flash) { this.flash.t -= dt; if (this.flash.t <= 0) this.flash = null; }
      const e = this.api.opts.energy(); this.shown += (e - this.shown) * Math.min(1, dt * 4);
    },
    draw(g) {
      const D = this.api.D, t = this.t;
      // kveldshimmel med stjerner
      D.img(D.tex('energibg', 1200, 800, (c, W, H, R) => {
        const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#1d2547'); gr.addColorStop(1, '#3a4a8c'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
        for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,255,255,${.3 + R() * .6})`; c.beginPath(); c.arc(R() * W, R() * H * .7, .8 + R() * 1.6, 0, 7); c.fill(); }
      }), 0, 0, 1200, 800);
      D.grass(0, 640, 1200, 160, '#5f9b3c', { flowers: false });
      // Nils
      D.nils(330, 700, 1.25, { coat: this.api.shirt });
      // stort batteri med energi
      const bx = 700, by = 170, bw = 280, bh = 460, lvl = Math.max(0, Math.min(100, this.shown)) / 100;
      D.rr(bx + bw / 2 - 50, by - 34, 100, 40, 10, '#c9ccd6', '#121736', 5);
      D.rr(bx, by, bw, bh, 36, '#2b3566', '#121736', 8);
      const fh = (bh - 32) * lvl, col = lvl < 0.2 ? '#ff5a5a' : lvl < 0.4 ? '#ffb03d' : '#ffcf2e';
      if (fh > 4) {
        const fg = g.createLinearGradient(bx, 0, bx + bw, 0); fg.addColorStop(0, D.shadeCol(col, 0.3)); fg.addColorStop(1, D.shadeCol(col, -0.15));
        D.rr(bx + 16, by + bh - 16 - fh, bw - 32, fh, 22, fg);
        g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(bx + 30, by + bh - 16 - fh + 8, 18, Math.max(0, fh - 16));
      }
      // lyn i midten
      g.save(); g.translate(bx + bw / 2, by + bh / 2); g.scale(1 + Math.sin(t * 4) * .04, 1 + Math.sin(t * 4) * .04);
      g.fillStyle = '#fff'; g.strokeStyle = '#121736'; g.lineWidth = 6; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(20, -110); g.lineTo(-60, 14); g.lineTo(-6, 14); g.lineTo(-26, 110); g.lineTo(60, -20); g.lineTo(6, -20); g.closePath(); g.fill(); g.stroke();
      g.restore();
      D.label(`${Math.round(this.shown)} / 100 ENERGI`, bx + bw / 2, by + bh + 50, 30, '#121736', '#ffcf2e');
      if (this.flash) D.label(this.flash.txt, 840, 120, 40, this.flash.txt[0] === '+' ? '#3e9a41' : '#e0457b');
      D.vignette(.25);
    }
  };
})();
