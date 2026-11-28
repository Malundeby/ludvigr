// Hogg ved på Åseng: trykk når markøren er midt på kubben. Ti biter blir én sekk. Selg sekkene og regn riktig.
(() => {
  const TIME = 60, PER_SACK = 10;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const PRICE = [5, 5, 6, 8, 10, 12];

  MG.games.ved = {
    title: 'Hogg ved',
    init(api) {
      this.t = 0; this.left = TIME; this.state = 'intro'; this.pieces = 0; this.logs = 0;
      this.data = api.opts.data || {}; this.data.biter = this.data.biter || 0;
      this.mx = 0; this.mdir = 1; this.speed = 0.9; this.zone = 0.3; this.swing = 0; this.stuck = 0; this.flyers = []; this.flash = null;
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
          } else {
            this.stuck = 5 + Math.floor(this.logs / 5); a.sfx('bad'); this.flash = { txt: 'ØKSA SITTER FAST! TRYKK FORT!', t: 1.6 }; a.say('Øksa sitter fast! Trykk fort!');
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
      if (!sacks) return a.finish({ stars: 0, text: `DU HOGG ${this.pieces} BITER. DU TRENGER 10 FOR EN SEKK. BITENE TAS VARE PÅ TIL NESTE GANG!` });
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
      a.finish({ stars, coins: earned, text });
    },
    draw(g) {
      const D = this.api.D;
      g.fillStyle = '#9fd17a'; g.fillRect(0, 0, 1200, 800);
      g.fillStyle = '#86c45e'; g.fillRect(0, 560, 1200, 240);
      // vedstabel bak
      for (let r = 0; r < 4; r++) for (let c = 0; c < 9 - r; c++) { const x = 820 + c * 38 + r * 19, y = 520 - r * 34; D.circ(x, y, 18, '#c79a5a', '#7a5a34', 3); D.circ(x, y, 7, null, '#a07c4a', 2); }
      D.rr(800, 540, 360, 18, 4, '#7a5a34');
      // hoggestabbe
      g.fillStyle = '#7a5a34'; g.fillRect(520, 520, 160, 140); g.beginPath(); g.ellipse(600, 660, 80, 22, 0, 0, 7); g.fill();
      g.fillStyle = '#c79a5a'; g.beginPath(); g.ellipse(600, 520, 80, 22, 0, 0, 7); g.fill(); g.strokeStyle = '#7a5a34'; g.lineWidth = 3; g.stroke();
      // kubben
      if (this.split <= 0 && this.state !== 'intro' || this.state === 'intro') {
        const w = this.logW, h = this.logH, x = 600 - w / 2, y = 520 - h;
        g.fillStyle = '#a07c4a'; g.fillRect(x, y, w, h); g.strokeStyle = '#6b4a2a'; g.lineWidth = 3; g.strokeRect(x, y, w, h);
        for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(x + i * w / 5, y + 6); g.lineTo(x + i * w / 5 + 4, y + h - 6); g.globalAlpha = .3; g.stroke(); g.globalAlpha = 1; }
        g.fillStyle = '#e0bd84'; g.beginPath(); g.ellipse(600, y, w / 2, 18, 0, 0, 7); g.fill(); g.stroke();
        g.beginPath(); g.ellipse(600, y, w / 4, 9, 0, 0, 7); g.globalAlpha = .4; g.stroke(); g.globalAlpha = 1;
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
      for (const f of this.flyers) { g.save(); g.translate(f.x, f.y); g.rotate(f.r); g.fillStyle = '#a07c4a'; g.strokeStyle = '#6b4a2a'; g.lineWidth = 3; g.fillRect(-f.w / 2, -f.h / 2, f.w, f.h); g.strokeRect(-f.w / 2, -f.h / 2, f.w, f.h); g.restore(); }
      // øksa
      const top = this.axeTop || 340, ax = this.axeX || 600;
      let ang = -1.1;
      if (this.swing > 0) ang = -1.1 + (1 - this.swing / 0.18) * 1.1; else if (this.stuck) ang = (this.wiggle > 0 ? Math.sin(this.t * 60) * 0.08 : 0);
      g.save(); g.translate(ax + 150, top - 10 + (this.stuck || this.swing > 0 ? 0 : -60)); g.rotate(ang);
      g.fillStyle = '#8a5a2a'; g.fillRect(-160, -7, 170, 14);
      g.fillStyle = '#9aa3ad'; g.strokeStyle = '#4b5361'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(-170, -26); g.lineTo(-140, -20); g.lineTo(-140, 20); g.lineTo(-170, 30); g.quadraticCurveTo(-182, 2, -170, -26); g.fill(); g.stroke();
      g.restore();
      // hud
      D.rr(20, 20, 330, 56, 28, 'rgba(18,23,54,.85)');
      const total = (this.data.biter || 0) + this.pieces;
      D.text(`⏱ ${Math.ceil(this.left)}   🪵 ${total} BITER`, 185, 49, 26, '#fff');
      // sekk-måler
      D.rr(20, 90, 330, 30, 15, 'rgba(18,23,54,.6)'); D.rr(24, 94, 322 * ((total % PER_SACK) / PER_SACK), 22, 11, '#ffcf2e');
      D.text(`SEKKER: ${Math.floor(total / PER_SACK)}`, 185, 106, 18, '#fff');
      if (this.stuck) D.label(`TRYKK FORT! ${this.stuck}`, 600, 120, 44, '#e0457b');
      else if (this.flash) D.label(this.flash.txt, 600, 120, 40, '#e0457b');
      else if (this.state === 'play') D.label('TRYKK NÅR PILEN ER PÅ DET GRØNNE!', 600, 770, 26);
    }
  };
})();
