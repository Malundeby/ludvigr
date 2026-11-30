// Breisjøen: ro om kapp. Trykk venstre og høyre åre om hverandre. Ved hver bøye kommer et stykke, og riktig svar gir fart.
(() => {
  const GOAL = 3000, BUOYS = [750, 1500, 2250], LANE_ME = 560, LANE_CPU = 360;

  MG.games.ro = {
    title: 'Ro om kapp',
    init(api) {
      this.t = 0; this.state = 'intro'; this.me = 0; this.cpu = 0; this.v = 0; this.last = 0; this.boost = 0; this.misses = 0; this.correct = 0;
      this.nextBuoy = 0; this.oar = [0, 0]; this.wob = 0; this.splashes = []; this.flash = null; this.count = 0; this.lead = 0; this.leadT = 0;
      this.cpuV = 150 + api.math() * 6;
      api.dialog('<div class="row2 sayrow"><h3>RO OM KAPP 🚣</h3></div><p>RO OM KAPP MOT BESTEMOR!<br>TRYKK PÅ VENSTRE OG HØYRE ÅRE OM HVERANDRE.<br>VED HVER BØYE KOMMER ET STYKKE.<br>RIKTIG SVAR GIR EKSTRA FART!</p>',
        [['KLAR!', 1]], { sayText: 'Ro om kapp mot bestemor. Trykk på venstre og høyre åre om hverandre. Ved hver bøye kommer et stykke, og riktig svar gir ekstra fart!' })
        .then(() => { this.state = 'count'; this.count = 3; this.api.say('Klar, ferdig, gå!'); });
    },
    stroke(side) {
      if (this.state !== 'race') return;
      const alt = side !== this.last;
      this.v += alt ? 95 : 25; this.last = side; this.oar[side] = 0.35;
      if (!alt) this.wob = 0.4;
      this.splashes.push({ x: side ? 60 : -60, t: 0 }); this.api.sfx('splash');
    },
    down(x, y) { if (y > 600) this.stroke(x < 600 ? 0 : 1); else this.stroke(this.last ? 0 : 1); },
    key(k, d) { if (!d) return; if (k === 'ArrowLeft' || k === 'a') this.stroke(0); if (k === 'ArrowRight' || k === 'd') this.stroke(1); },
    async buoy() {
      const a = this.api; this.state = 'ask';
      const t = MG.task(a.math());
      const ok = await a.ask(`BØYE ${this.nextBuoy + 1}: ${t.a} ${t.op} ${t.b} = ?`, t.ans, `Bøye ${this.nextBuoy + 1}. Hva er ${t.a} ${t.op === '+' ? 'pluss' : 'minus'} ${t.b}?`);
      a.mathResult(ok); if (!ok || !a.firstTry()) this.misses++;
      if (this.dead) return;
      if (ok) { this.correct++; this.boost = 2.5; this.flash = { txt: 'EKSTRA FART! 🚀', t: 1.5 }; }
      this.nextBuoy++; this.state = 'race';
    },
    update(dt) {
      this.t += dt;
      if (this.flash) { this.flash.t -= dt; if (this.flash.t <= 0) this.flash = null; }
      this.oar = this.oar.map(o => Math.max(0, o - dt)); if (this.wob > 0) this.wob -= dt;
      this.splashes = this.splashes.filter(s => (s.t += dt) < 0.6);
      if (this.state === 'count') { this.count -= dt; if (this.count <= 0) { this.state = 'race'; this.api.sfx('win'); } return; }
      if (this.state !== 'race') return;
      if (this.boost > 0) { this.boost -= dt; this.v = Math.max(this.v, 360); }
      this.v = Math.min(480, this.v); this.v -= this.v * 1.15 * dt;
      this.me += this.v * dt; this.cpu += this.cpuV * dt * (1 + Math.sin(this.t * 0.7) * 0.08);
      // kommentar når ledelsen skifter
      const ld = this.me > this.cpu + 40 ? 1 : this.me < this.cpu - 40 ? -1 : this.lead; this.leadT -= dt;
      if (ld !== this.lead && this.leadT <= 0) { this.lead = ld; this.leadT = 3; this.api.say(ld > 0 ? 'Du er foran!' : 'Bestemor er foran! Ro fortere!'); }
      if (this.nextBuoy < BUOYS.length && this.me >= BUOYS[this.nextBuoy]) return this.buoy();
      if (this.me >= GOAL || this.cpu >= GOAL) this.end(this.me >= GOAL && this.me - GOAL >= this.cpu - GOAL);
    },
    end(win) {
      this.state = 'done';
      const coins = (win ? 15 : 5) + this.correct * 2;
      if (win) this.api.sfx('win');
      this.api.finish({ stars: win ? MG.starsFor(this.misses) : 1, coins, text: (win ? 'DU VANT OVER BESTEMOR! 🏆' : 'BESTEMOR VANT, MEN DU KOM I MÅL!') + `<br>DU TJENTE ${coins} KR.` });
    },
    boat(g, x, y, col, who, oars) {
      const D = this.api.D;
      g.save(); g.translate(x, y); if (who && this.wob > 0) g.rotate(Math.sin(this.t * 30) * 0.05);
      g.fillStyle = 'rgba(10,50,90,.3)'; g.beginPath(); g.ellipse(0, 40, 115, 10, 0, 0, 7); g.fill();
      const hull = () => { g.beginPath(); g.moveTo(-110, -10); g.lineTo(110, -10); g.quadraticCurveTo(100, 30, 60, 34); g.lineTo(-80, 34); g.quadraticCurveTo(-110, 20, -110, -10); g.closePath(); };
      const hg = g.createLinearGradient(0, -10, 0, 34); hg.addColorStop(0, D.shadeCol(col, 0.3)); hg.addColorStop(.5, col); hg.addColorStop(1, D.shadeCol(col, -0.35));
      hull(); g.fillStyle = hg; g.fill();
      g.save(); hull(); g.clip(); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(-112, 0 + k * 9); g.quadraticCurveTo(0, 4 + k * 10, 112, -2 + k * 8); g.stroke(); } g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(-112, 10, 224, 5); g.restore();
      hull(); g.strokeStyle = '#121736'; g.lineWidth = 4; g.stroke();
      D.rr(-100, -16, 200, 10, 5, '#e0bd84', '#7a5a34', 2); g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(-96, -14, 192, 2);
      g.fillStyle = 'rgba(120,200,240,.5)'; g.beginPath(); g.ellipse(-10, 34, 100, 5, 0, 0, Math.PI); g.fill();
      for (const s of [0, 1]) {
        const a = (oars ? oars[s] : (Math.sin(this.t * 6 + s) + 1) * 0.15) * 2;
        g.save(); g.translate(0, -12); g.rotate((s ? 1 : -1) * (0.9 - a)); g.fillStyle = '#7a5a34'; g.fillRect(-4, 0, 8, 110); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-3, 0, 2, 100); D.rr(-12, 90, 24, 40, 8, '#c08a50', '#6b4422', 2); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-8, 94, 4, 30); g.restore();
      }
      if (who) D.boy(0, -24, Math.PI / 2, 0.8, this.api.shirt, this.t * 8); else { D.rr(-20, -18, 40, 22, 10, '#e0457b', '#121736', 3); D.circ(0, -34, 22, '#f2c29b', '#121736', 3); g.fillStyle = '#e8e8e8'; g.beginPath(); g.arc(0, -38, 22, Math.PI * 1.05, Math.PI * 1.95); g.fill(); D.circ(-6, -60, 12, '#e8e8e8', '#121736', 2); g.fillStyle = 'rgba(230,120,120,.4)'; g.beginPath(); g.arc(-12, -26, 4, 0, 7); g.arc(12, -26, 4, 0, 7); g.fill(); g.strokeStyle = '#121736'; g.lineWidth = 2; g.beginPath(); g.arc(-7, -34, 6, 0, 7); g.arc(8, -34, 6, 0, 7); g.moveTo(-1, -34); g.lineTo(2, -34); g.stroke(); D.circ(-7, -34, 2, '#121736'); D.circ(8, -34, 2, '#121736'); g.beginPath(); g.arc(0, -24, 6, .3, Math.PI - .3); g.stroke(); }
      g.restore();
    },
    draw(g) {
      const D = this.api.D, cam = this.me - 350;
      D.sky(0, 0, 1200, 270, { n: 4 });
      // fjell og skog langt borte, beveger seg sakte
      const mo = ((cam * 0.1) % 1200 + 1200) % 1200;
      g.save(); g.translate(-mo, 0); D.mountains(90, 160, ['#9fb7d0', '#7fa0bc'], 21); g.translate(1200, 0); D.mountains(90, 160, ['#9fb7d0', '#7fa0bc'], 21); g.restore();
      const so = ((cam * 0.4) % 80 + 80) % 80;
      g.fillStyle = '#3f8a3a'; g.fillRect(0, 222, 1200, 40);
      for (let i = -1; i < 17; i++) { const tx = i * 80 - so; D.tree(tx, 248 + (i % 2) * 4, .45 + ((i + Math.floor(cam * 0.4 / 80)) % 3) * .06, 'gran'); }
      // vann som glir forbi
      g.save(); g.beginPath(); g.rect(0, 258, 1200, 542); g.clip();
      const wo = ((cam * 0.9) % 300 + 300) % 300;
      g.translate(-wo, 0); D.water(0, 258, 1500, 542, { top: '#3f8cc4', bottom: '#79c6ef' }); g.restore();
      g.fillStyle = 'rgba(30,80,40,.25)'; g.fillRect(0, 258, 1200, 16);
      for (let i = 0; i < 30; i++) { const x = ((i * 137 - cam * 0.9) % 1300 + 1300) % 1300 - 50, y = 290 + (i * 53) % 480; g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(x + 20, y, 22, 2.5, 0, 0, 7); g.fill(); }
      const sx = p => 350 + p - cam;
      // mål
      g.fillStyle = '#fff'; for (let y = 270; y < 800; y += 40) { g.fillStyle = (y / 40) % 2 ? '#121736' : '#fff'; g.fillRect(sx(GOAL), y, 14, 40); }
      MG.emo(g, '🏁', sx(GOAL) + 20, 250, 50);
      // bøyer
      BUOYS.forEach((b, i) => { const x = sx(b), by = LANE_ME + 70 + Math.sin(this.t * 3 + i) * 3; if (x > -50 && x < 1250) { const col = i < this.nextBuoy ? '#7ee081' : '#ff8a1e'; g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, LANE_ME + 88, 30, 7, 0, 0, 7); g.stroke(); const bg = g.createRadialGradient(x - 7, by - 8, 2, x, by, 24); bg.addColorStop(0, D.shadeCol(col, .5)); bg.addColorStop(1, D.shadeCol(col, -.2)); D.circ(x, by, 22, bg, '#121736', 3); g.fillStyle = '#fff'; g.fillRect(x - 21, by - 3, 42, 6); D.text(String(i + 1), x, by + 1, 20, '#121736'); } });
      // kjølvann bak båtene
      for (const [p, lane, v] of [[this.me, LANE_ME, this.v], [this.cpu, LANE_CPU, this.cpuV]]) {
        const x = sx(p) - 115, n = Math.min(6, Math.floor(v / 60));
        g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 4;
        for (let i = 0; i < n; i++) { const o = ((this.t * 300 + i * 40) % 240); g.beginPath(); g.moveTo(x - o, lane + 20 - o * 0.15); g.lineTo(x - o - 30, lane + 20 - o * 0.15); g.moveTo(x - o, lane + 36 + o * 0.15); g.lineTo(x - o - 30, lane + 36 + o * 0.15); g.stroke(); }
      }
      if (this.boost > 0) MG.emo(g, '🔥', sx(this.me) - 150, LANE_ME + 10, 50 + Math.sin(this.t * 30) * 6);
      this.boat(g, sx(this.cpu), LANE_CPU, '#8e4fd6', false);
      D.label('BESTEMOR', sx(this.cpu), LANE_CPU - 75, 18, '#8e4fd6');
      this.boat(g, sx(this.me), LANE_ME, '#e0453a', true, this.oar);
      for (const s of this.splashes) { if (!s.fx) { s.fx = 1; this.api.fx.burst(sx(this.me) - 30, LANE_ME + 60 + (s.x > 0 ? 30 : -30), { kind: 'splash', n: 9, speed: 150, up: 140 }); } g.fillStyle = `rgba(255,255,255,${1 - s.t / 0.6})`; g.beginPath(); g.arc(sx(this.me) - 30, LANE_ME + 60 + (s.x > 0 ? 30 : -30), 10 + s.t * 40, 0, 7); g.fill(); }
      // fremdrift
      D.rr(300, 20, 600, 30, 15, 'rgba(18,23,54,.7)');
      D.circ(300 + 600 * Math.min(1, this.cpu / GOAL), 35, 12, '#8e4fd6', '#fff', 3); D.circ(300 + 600 * Math.min(1, this.me / GOAL), 35, 14, '#e0453a', '#fff', 3);
      // åreknapper
      if (this.state === 'race' || this.state === 'count') {
        for (const s of [0, 1]) { const x = s ? 1000 : 200; if (this.last !== s) D.rr(x - 150, 668, 300, 110, 30, '#a07c1c'); D.rr(x - 150, this.last === s ? 668 : 660, 300, 110, 30, this.last === s ? 'rgba(255,255,255,.35)' : '#ffcf2e', '#121736', 4); if (this.last !== s) D.gloss(x - 146, 664, 292, 102, 26, .5); D.text(s ? 'HØYRE ÅRE ➡' : '⬅ VENSTRE ÅRE', x, 716, 30, '#121736'); }
      }
      D.vignette(.2);
      if (this.state === 'count') D.label(String(Math.ceil(this.count)), 600, 200, 90, '#e0457b');
      else if (this.flash) D.label(this.flash.txt, 600, 150, 40, '#3e9a41');
      else if (this.state === 'race' && this.t < 8) D.label('VENSTRE, HØYRE, VENSTRE, HØYRE!', 600, 150, 28);
    }
  };
})();
