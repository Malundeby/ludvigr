// Hogg ved på Åseng: trykk når markøren er midt på kubben. Ti biter blir én sekk. Selg sekkene og regn riktig.
(() => {
  const TIME = 60, PER_SACK = 10;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const PRICE = [5, 5, 6, 8, 10, 12];

  MG.games.ved = {
    snow: true, title: 'Hogg ved',
    init(api) {
      this.t = 0; this.left = TIME; this.state = 'intro'; this.pieces = 0; this.logs = 0;
      this.data = api.opts.data || {}; this.data.biter = this.data.biter || 0;
      this.mx = 0; this.mdir = 1; this.speed = 0.9 + api.level() * 0.1; this.zone = 0.3 - api.level() * 0.03; this.combo = 0; this.comboKr = 0; this.swing = 0; this.stuck = 0; this.flyers = []; this.flash = null;
      this.newLog();
      const extra = this.data.biter ? ` Du har ${this.data.biter} biter fra sist.` : '';
      api.dialog('<div class="row2 sayrow"><h3>HOGG VED</h3></div><p>TRYKK NÅR PILEN ER PÅ DET GRØNNE.<br>BOMMER DU, SITTER ØKSA FAST. DA MÅ DU TRYKKE FORT!<br>10 BITER = 1 SEKK.</p>',
        [['START', 1]], { sayText: 'Hogg ved. Trykk når pilen er på det grønne. Bommer du, sitter øksa fast, og da må du trykke fort. Ti biter blir én sekk.' + extra })
        .then(() => { this.state = 'play'; });
    },
    newLog() { this.logW = rnd(150, 200); this.logH = rnd(150, 190); this.center = rnd(-0.15, 0.15); this.split = 0; },
    press() {
      const a = this.api;
      if (this.state !== 'play') return;
      if (this.stuck > 0) { this.stuck--; this.wiggle = 0.12; a.sfx('tick'); if (this.stuck === 0) { a.sfx('pop'); this.flash = { txt: 'LØS!', t: 0.8 }; } return; }
      if (this.swing > 0 || this.split > 0) return;
      this.swing = 0.18; this.hitPos = this.mx;
    },
    down() { this.press(); }, key(k, d) { if (d && (k === ' ' || k === 'Enter')) this.press(); },
    update(dt) {
      const a = this.api; this.t += dt;
      if (this.flash) { this.flash.t -= dt; if (this.flash.t <= 0) this.flash = null; }
      if (this.wiggle > 0) this.wiggle -= dt;
      this.flyers = this.flyers.filter(f => { f.t += dt; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 1400 * dt; f.r += f.vr * dt; return f.t < 1.2; });
      if (this.state !== 'play') return;
      this.left -= dt;
      if (this.left <= 0) { this.left = 0; this.state = 'done'; return this.end(); }
      if (this.stuck === 0 && this.swing <= 0 && this.split <= 0) {
        this.mx += this.mdir * dt * this.speed * 2; if (this.mx > 1) { this.mx = 1; this.mdir = -1; } if (this.mx < -1) { this.mx = -1; this.mdir = 1; }
      }
      if (this.swing > 0) {
        this.swing -= dt;
        if (this.swing <= 0) {
          if (Math.abs(this.hitPos - this.center) <= this.zone) {
            this.split = 0.45; a.sfx('chop'); this.pieces += 2; this.logs++;
            for (const s of [-1, 1]) this.flyers.push({ x: 600 + s * 30, y: 420, vx: s * rnd(250, 380), vy: -rnd(450, 650), r: 0, vr: s * 9, t: 0, w: this.logW / 2, h: this.logH });
            this.speed = Math.min(2.1, this.speed + 0.07); this.zone = Math.max(0.13, this.zone - 0.012);
            // treff på rad: hver femte gir 1 kr ekstra
            this.combo++; if (this.combo % 5 === 0) { this.comboKr++; a.sfx('coin'); this.flash = { txt: `${this.combo} PÅ RAD! +1 KR 🔥`, t: 1.2 }; }
          } else {
            this.stuck = 5 + Math.floor(this.logs / 5); this.combo = 0; a.sfx('bad'); this.flash = { txt: 'ØKSA SITTER FAST! TRYKK FORT!', t: 1.6 }; a.say('Øksa sitter fast! Trykk fort!');
          }
        }
      }
      if (this.split > 0) { this.split -= dt; if (this.split <= 0) this.newLog(); }
    },
    async end() {
      const a = this.api;
      this.data.biter += this.pieces;
      const sacks = Math.floor(this.data.biter / PER_SACK);
      this.data.biter -= sacks * PER_SACK;
      const stars = sacks >= 4 ? 3 : sacks >= 2 ? 2 : sacks >= 1 ? 1 : 0;
      if (!sacks) return a.finish({ stars: 0, coins: this.comboKr, score: this.logs, text: `DU HOGG ${this.pieces} BITER. DU TRENGER 10 FOR EN SEKK. BITENE TAS VARE PÅ TIL NESTE GANG!` });
      await a.dialog(`<div class="row2 sayrow"><h3>DU FYLTE ${sacks} ${sacks === 1 ? 'SEKK' : 'SEKKER'}!</h3></div><p style="font-size:44px">${'🪵'.repeat(Math.min(sacks, 8))}</p><p>NÅ KOMMER KUNDENE.</p>`,
        [['SELG', 1]], { sayText: `Du fylte ${sacks} ${sacks === 1 ? 'sekk' : 'sekker'}. Nå kommer kundene.` });
      let left = sacks, earned = 0, unsold = 0;
      const lvl = a.math();
      while (left > 0) {
        const n = Math.min(left, Math.max(1, Math.floor(rnd(1, Math.min(4, left + 1))))); left -= n;
        const p = PRICE[Math.min(PRICE.length - 1, lvl)] + (lvl > 2 ? Math.floor(rnd(0, 3)) : 0);
        const ok = await a.ask(`KUNDEN VIL HA ${n} ${n === 1 ? 'SEKK' : 'SEKKER'}.<br>EN SEKK KOSTER ${p} KR.<br>HVOR MYE BLIR DET?`, n * p,
          `Kunden vil ha ${n} ${n === 1 ? 'sekk' : 'sekker'}. En sekk koster ${p} kroner. Hvor mye blir det?`);
        a.mathResult(ok);
        if (ok) { earned += n * p; a.sfx('coin'); } else unsold += n;
      }
      this.data.biter += unsold * PER_SACK;
      let text = `DU SOLGTE VED FOR ${earned} KR.`;
      if (unsold) text += `<br>${unsold} ${unsold === 1 ? 'SEKK' : 'SEKKER'} BLE IKKE SOLGT. DE TAS VARE PÅ TIL NESTE GANG.`;
      a.finish({ stars, coins: earned + this.comboKr, score: this.logs, text: text + (this.comboKr ? `<br>+${this.comboKr} KR FOR TREFF PÅ RAD 🔥` : '') });
    },
    draw(g) {
      const D = this.api.D;
      D.sky(0, 0, 1200, 400, { n: 4 });
      D.mountains(170, 240, ['#a9c0d8', '#7aa76f', '#5f8f4a'], 9);
      // låve i bakgrunnen
      g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(70, 300, 270, 130);
      D.wood(60, 290, 260, 140, '#a8433a', 'v', 26); g.strokeStyle = '#5a2018'; g.lineWidth = 4; g.strokeRect(60, 290, 260, 140);
      g.fillStyle = '#4a3624'; g.beginPath(); g.moveTo(40, 296); g.lineTo(190, 210); g.lineTo(340, 296); g.closePath(); g.fill();
      D.rr(150, 340, 80, 90, 4, '#5a2018'); g.strokeStyle = '#f4efe2'; g.lineWidth = 5; g.beginPath(); g.moveTo(150, 340); g.lineTo(230, 430); g.moveTo(230, 340); g.lineTo(150, 430); g.stroke(); g.strokeRect(150, 340, 80, 90);
      D.tree(420, 440, .9, 'gran'); D.tree(1120, 430, .8);
      D.grass(0, 420, 1200, 380, '#8fcc66');
      // vedstabel under tak
      g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(808, 548, 360, 14);
      D.rr(790, 360, 380, 16, 4, '#5a3a20'); g.fillStyle = '#4a3624'; g.beginPath(); g.moveTo(780, 364); g.lineTo(980, 330); g.lineTo(1180, 364); g.closePath(); g.fill();
      g.fillStyle = '#6b4a2a'; g.fillRect(800, 370, 12, 180); g.fillRect(1150, 370, 12, 180);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 9 - r; c++) { const x = 820 + c * 38 + r * 19, y = 520 - r * 34; const lg = g.createRadialGradient(x - 4, y - 4, 2, x, y, 18); lg.addColorStop(0, '#ecc890'); lg.addColorStop(1, '#b0804a'); D.circ(x, y, 18, lg, '#6b4a2a', 3); D.circ(x, y, 11, null, 'rgba(160,124,74,.6)', 1.5); D.circ(x, y, 5, null, 'rgba(160,124,74,.6)', 1.5); g.strokeStyle = 'rgba(107,74,42,.5)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 12, y - 10); g.stroke(); }
      D.rr(800, 540, 360, 18, 4, '#7a5a34');
      // hoggestabbe med bark og årringer
      D.shadow(610, 664, 110, 18, .3);
      const sg = g.createLinearGradient(520, 0, 680, 0); sg.addColorStop(0, '#5a3a20'); sg.addColorStop(.35, '#8a6238'); sg.addColorStop(1, '#4a2e18');
      g.fillStyle = sg; g.fillRect(520, 520, 160, 140); g.beginPath(); g.ellipse(600, 660, 80, 22, 0, 0, 7); g.fill();
      g.strokeStyle = 'rgba(40,22,10,.5)'; g.lineWidth = 2; for (let k = 0; k < 9; k++) { g.beginPath(); g.moveTo(528 + k * 18, 530); g.bezierCurveTo(524 + k * 18, 580, 532 + k * 18, 620, 526 + k * 18, 676 - Math.abs(k - 4) * 3); g.stroke(); }
      g.fillStyle = '#d8ad72'; g.beginPath(); g.ellipse(600, 520, 80, 22, 0, 0, 7); g.fill(); g.strokeStyle = '#7a5a34'; g.lineWidth = 3; g.stroke();
      g.strokeStyle = 'rgba(122,90,52,.45)'; g.lineWidth = 1.5; for (let k = 1; k < 5; k++) { g.beginPath(); g.ellipse(600, 520, k * 15, k * 4.2, 0, 0, 7); g.stroke(); }
      g.strokeStyle = 'rgba(80,50,20,.6)'; g.lineWidth = 2; for (const [cx1, cy1, cx2, cy2] of [[560, 516, 590, 524], [620, 512, 650, 526], [585, 528, 610, 532]]) { g.beginPath(); g.moveTo(cx1, cy1); g.lineTo(cx2, cy2); g.stroke(); }
      // flis på bakken
      for (let i = 0; i < 18; i++) { g.fillStyle = i % 2 ? '#e0bd84' : '#c79a5a'; g.save(); g.translate(480 + (i * 67) % 260, 668 + (i * 31) % 70); g.rotate(i); g.fillRect(-8, -3, 16, 6); g.restore(); }
      // kubben
      if (this.split <= 0 && this.state !== 'intro' || this.state === 'intro') {
        const w = this.logW, h = this.logH, x = 600 - w / 2, y = 520 - h;
        const kg = g.createLinearGradient(x, 0, x + w, 0); kg.addColorStop(0, '#6b4a2a'); kg.addColorStop(.35, '#a8824e'); kg.addColorStop(1, '#5a3a20');
        g.fillStyle = kg; g.fillRect(x, y, w, h); g.strokeStyle = '#4d3420'; g.lineWidth = 3; g.strokeRect(x, y, w, h);
        g.strokeStyle = 'rgba(40,22,10,.45)'; g.lineWidth = 2; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(x + i * w / 8, y + 4); g.bezierCurveTo(x + i * w / 8 - 3, y + h * .4, x + i * w / 8 + 4, y + h * .7, x + i * w / 8, y + h - 4); g.stroke(); }
        g.fillStyle = 'rgba(60,90,30,.5)'; g.beginPath(); g.ellipse(x + w * .25, y + h * .6, 10, 6, 0, 0, 7); g.fill();
        g.fillStyle = '#ecc890'; g.beginPath(); g.ellipse(600, y, w / 2, 18, 0, 0, 7); g.fill(); g.strokeStyle = '#6b4a2a'; g.lineWidth = 3; g.stroke();
        g.strokeStyle = 'rgba(160,124,74,.6)'; g.lineWidth = 1.5; for (let k = 1; k < 5; k++) { g.beginPath(); g.ellipse(600, y, w / 2 * k / 5, 18 * k / 5, 0, 0, 7); g.stroke(); }
        // treffsone og markør
        const zx = 600 + this.center * w / 2, zw = this.zone * w;
        D.rr(x - 10, y - 70, w + 20, 26, 13, 'rgba(18,23,54,.8)');
        D.rr(zx - zw / 2, y - 66, zw, 18, 9, '#7ee081');
        const mx = 600 + this.mx * w / 2;
        g.fillStyle = '#ffcf2e'; g.strokeStyle = '#121736'; g.lineWidth = 3;
        g.beginPath(); g.moveTo(mx, y - 40); g.lineTo(mx - 14, y - 16); g.lineTo(mx + 14, y - 16); g.closePath(); g.fill(); g.stroke();
        g.fillRect(mx - 3, y - 72, 6, 32);
        this.axeTop = y; this.axeX = this.stuck ? 600 + (this.hitPos || 0) * w / 2 : mx;
      }
      for (const f of this.flyers) { if (!f.fx) { f.fx = 1; this.api.fx.burst(f.x, f.y, { kind: 'chip', n: 4, speed: 240, up: 160 }); } g.save(); g.translate(f.x, f.y); g.rotate(f.r); g.fillStyle = '#a07c4a'; g.strokeStyle = '#6b4a2a'; g.lineWidth = 3; g.fillRect(-f.w / 2, -f.h / 2, f.w, f.h); g.strokeRect(-f.w / 2, -f.h / 2, f.w, f.h); g.fillStyle = '#ecc890'; g.fillRect(-f.w / 2 + 3, -f.h / 2 + 3, f.w * .4, f.h - 6); g.restore(); }
      // øksa
      const top = this.axeTop || 340, ax = this.axeX || 600;
      let ang = -1.1;
      if (this.swing > 0) ang = -1.1 + (1 - this.swing / 0.18) * 1.1; else if (this.stuck) ang = (this.wiggle > 0 ? Math.sin(this.t * 60) * 0.08 : 0);
      const gripX = ax + 150, gripY = top - 10 + (this.stuck || this.swing > 0 ? 0 : -60);
      D.nils(gripX + 95, 690, 1.05, { coat: this.api.shirt, hands: [gripX + 4, gripY] });
      g.save(); g.translate(gripX, gripY); g.rotate(ang);
      const sk = g.createLinearGradient(0, -7, 0, 7); sk.addColorStop(0, '#c08a50'); sk.addColorStop(1, '#6b4422'); g.fillStyle = sk; g.beginPath(); g.roundRect(-160, -7, 175, 14, 6); g.fill(); g.strokeStyle = '#4a2e18'; g.lineWidth = 2; g.stroke();
      g.strokeStyle = '#2b1a10'; g.lineWidth = 2; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(-10 - k * 6, -7); g.lineTo(-14 - k * 6, 7); g.stroke(); }
      const bl = g.createLinearGradient(-182, 0, -140, 0); bl.addColorStop(0, '#f4f6fa'); bl.addColorStop(.3, '#b8bec8'); bl.addColorStop(1, '#5a626e'); g.fillStyle = bl; g.strokeStyle = '#3b4250'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(-170, -26); g.lineTo(-140, -20); g.lineTo(-140, 20); g.lineTo(-170, 30); g.quadraticCurveTo(-182, 2, -170, -26); g.fill(); g.stroke();
      g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(-172, -20); g.quadraticCurveTo(-180, 2, -172, 24); g.stroke();
      g.restore();
      // hud
      D.rr(20, 20, 330, 56, 28, 'rgba(18,23,54,.85)');
      const total = (this.data.biter || 0) + this.pieces;
      D.text(`⏱ ${Math.ceil(this.left)}   🪵 ${total} BITER`, 185, 49, 26, '#fff');
      if (this.state === 'play') { if (this.combo >= 2) D.label(`🔥 ${this.combo} PÅ RAD`, 600, 100, 24, '#e0763a'); this.api.bestBadge(600, 40, this.logs); }
      // sekk-måler
      D.rr(20, 90, 330, 30, 15, 'rgba(18,23,54,.6)'); D.rr(24, 94, 322 * ((total % PER_SACK) / PER_SACK), 22, 11, '#ffcf2e');
      D.text(`SEKKER: ${Math.floor(total / PER_SACK)}`, 185, 106, 18, '#fff');
      D.vignette(.2);
      if (this.stuck) D.label(`TRYKK FORT! ${this.stuck}`, 600, 120, 44, '#e0457b');
      else if (this.flash) D.label(this.flash.txt, 600, 120, 40, '#e0457b');
      else if (this.state === 'play') D.label('TRYKK NÅR PILEN ER PÅ DET GRØNNE!', 600, 770, 26);
    }
  };
})();
