// Fiske ved Fiskevollen: kast med kraftmåler, vent på riktig napp, sveiv inn uten at snøret ryker.
(() => {
  const KINDS = {
    abbor: { name: 'ABBOR', value: 5, len: 34, col: '#6f8f3a', win: 0.85, fight: 0.25, pull: 0.75 },
    orret: { name: 'ØRRET', value: 12, len: 50, col: '#8a7a6a', win: 0.7, fight: 0.5, pull: 1.0 },
    gull:  { name: 'GULLFISK', value: 30, len: 40, col: '#f0a81c', win: 0.55, fight: 0.8, pull: 1.25 }
  };
  const DOCK_Y = 650, ROD = { x: 600, y: 690 }, CASTS = 5;
  const rnd = (a, b) => a + Math.random() * (b - a);

  MG.games.fiske = {
    title: 'Fiske',
    init(api) {
      this.t = 0; this.state = 'intro'; this.caught = []; this.cast = 0; this.power = 0; this.pdir = 1;
      this.fish = []; for (let i = 0; i < 7; i++) this.fish.push(this.newFish());
      this.bob = null; this.hint = ''; this.flash = null; this.holding = false; this.tension = 0; this.ripples = [];
      this.pads = Array.from({ length: 9 }, () => [rnd(60, 1140), rnd(90, 560), rnd(18, 30)]);
      api.dialog('<div class="row2 sayrow"><h3>FISKE</h3></div><p>1. TRYKK FOR Å KASTE DER FISKEN ER.<br>2. TRYKK NÅR DUPPEN GÅR HELT UNDER.<br>3. HOLD FOR Å SVEIVE. SLIPP NÅR SNØRET ER RØDT!</p>',
        [['START', 1]], { sayText: 'Fiske. Trykk for å kaste der fisken er. Trykk når duppen går helt under. Hold for å sveive inn, men slipp når snøret blir rødt!' })
        .then(() => this.toAim());
    },
    newFish() {
      const y = rnd(110, 560), far = 1 - (y - 110) / 450, r = Math.random();
      const kind = r < 0.06 + far * 0.1 ? 'gull' : r < 0.25 + far * 0.45 ? 'orret' : 'abbor';
      const dir = Math.random() < 0.5 ? -1 : 1;
      return { kind, x: rnd(40, 1160), y, vx: dir * rnd(25, 55), wig: rnd(0, 6), mode: 'swim' };
    },
    toAim() {
      if (this.cast >= CASTS) return this.end();
      this.state = 'aim'; this.power = 0; this.pdir = 1; this.bob = null; this.hooked = null; this.tension = 0;
      this.hint = `KAST ${this.cast + 1} AV ${CASTS}: TRYKK FOR Å KASTE!`;
    },
    press() {
      const a = this.api;
      if (this.state === 'aim') {
        const ty = DOCK_Y - 40 - this.power * 560;
        this.state = 'fly'; this.fly = { t: 0, ty, tx: 600 + rnd(-30, 30) }; a.sfx('pop'); this.hint = '';
      } else if (this.state === 'wait') {
        const f = this.biter;
        if (f && this.phase === 'bite') {
          this.state = 'reel'; this.hooked = f; f.mode = 'hooked'; this.nextFight = rnd(0.6, 1.4); this.fighting = 0; this.tension = 0;
          this.hint = 'HOLD FOR Å SVEIVE. SLIPP NÅR SNØRET ER RØDT!'; a.sfx('good'); a.say('Hold for å sveive!');
          this.holding = true;
        } else if (f) {
          this.flee(f); this.say2('FOR TIDLIG!', 'For tidlig! Vent til duppen går helt under.'); this.cast++; setTimeout(() => this.toAim(), 1400); this.state = 'pause';
        } else {
          if (this.coming) { this.coming.mode = 'swim'; this.coming = null; }
          this.say2('DU SVEIVET INN', 'Du sveivet inn. Prøv å kaste nærmere en fisk.'); setTimeout(() => this.toAim(), 900); this.state = 'pause';
        }
      } else if (this.state === 'reel') this.holding = true;
    },
    release() { this.holding = false; },
    down() { this.press(); }, up() { this.release(); },
    key(k, d) { if (k === ' ' || k === 'Enter') d ? (this.holding || this.press()) : this.release(); },
    say2(txt, sp) { this.flash = { txt, t: 1.4 }; this.api.say(sp || txt); },
    flee(f) { f.mode = 'flee'; f.vx = (f.x < 600 ? -1 : 1) * 160; },
    update(dt) {
      const a = this.api; this.t += dt;
      if (this.flash) { this.flash.t -= dt; if (this.flash.t <= 0) this.flash = null; }
      this.ripples = this.ripples.filter(r => (r.t += dt) < 1.2);
      for (const f of this.fish) {
        f.wig += dt * 8;
        if (f.mode === 'swim') { f.x += f.vx * dt; if (f.x < 30 || f.x > 1170) f.vx *= -1; }
        else if (f.mode === 'flee') { f.x += f.vx * dt; if (f.x < -80 || f.x > 1280) Object.assign(f, this.newFish(), { x: f.vx < 0 ? 1250 : -50 }); }
        else if (f.mode === 'come' && this.bob) {
          const dx = this.bob.x - f.x, dy = this.bob.y + 14 - f.y, d = Math.hypot(dx, dy);
          if (d > 6) { f.x += dx / d * 70 * dt; f.y += dy / d * 70 * dt; f.vx = dx; }
        }
      }
      if (this.state === 'aim') {
        this.power += this.pdir * dt * 0.85; if (this.power > 1) { this.power = 1; this.pdir = -1; } if (this.power < 0) { this.power = 0; this.pdir = 1; }
      } else if (this.state === 'fly') {
        this.fly.t += dt / 0.6;
        if (this.fly.t >= 1) {
          this.bob = { x: this.fly.tx, y: this.fly.ty, dip: 0 }; this.ripples.push({ x: this.bob.x, y: this.bob.y, t: 0 }); a.sfx('splash');
          // nærmeste fisk i samme «fil» svømmer bort til duppen
          let best = null, bd = 1e9;
          for (const f of this.fish) if (f.mode === 'swim') { const dy = Math.abs(f.y - this.bob.y), dx = Math.abs(f.x - this.bob.x); if (dy < 75 && dx < 420 && dx + dy * 3 < bd) { bd = dx + dy * 3; best = f; } }
          this.state = 'wait'; this.biter = null; this.phase = 'none'; this.waitT = 0;
          if (best) { best.mode = 'come'; this.coming = best; this.hint = 'VENT... TRYKK NÅR DUPPEN GÅR HELT UNDER!'; }
          else { this.coming = null; this.hint = 'INGEN FISK HER. TRYKK FOR Å SVEIVE INN.'; a.say('Ingen fisk her. Trykk for å sveive inn og prøv igjen.'); }
        }
      } else if (this.state === 'wait') {
        this.waitT += dt; const b = this.bob;
        // ingen fisk i nærheten, eller fisken kommer aldri fram: sveiv inn av seg selv, så man ikke blir stående og vente
        if (!this.biter && ((!this.coming && this.waitT > 3.5) || this.waitT > 15)) { if (this.coming) { this.coming.mode = 'swim'; this.coming = null; } this.press(); return; }
        if (this.coming && !this.biter) {
          const f = this.coming;
          if (Math.hypot(f.x - b.x, f.y - b.y - 14) < 10) { this.biter = f; this.phase = 'gap'; this.pt = rnd(0.5, 1.1); this.nibbles = Math.floor(rnd(1, 4)); }
        }
        if (this.biter) {
          const K = KINDS[this.biter.kind];
          this.pt -= dt;
          if (this.phase === 'gap' && this.pt <= 0) {
            if (this.nibbles > 0) { this.nibbles--; this.phase = 'nibble'; this.pt = 0.28; a.sfx('tick'); }
            else { this.phase = 'bite'; this.pt = K.win; a.sfx('splash'); this.ripples.push({ x: b.x, y: b.y, t: 0 }); }
          } else if (this.phase === 'nibble' && this.pt <= 0) { this.phase = 'gap'; this.pt = rnd(0.5, 1.2); }
          else if (this.phase === 'bite' && this.pt <= 0) {
            this.flee(this.biter); this.biter = null; this.cast++; this.state = 'pause';
            this.say2('FOR SEINT!', 'For seint! Fisken tok agnet.'); setTimeout(() => this.toAim(), 1400);
          }
          b.dip = this.phase === 'bite' ? 1 : this.phase === 'nibble' ? 0.35 * Math.sin((0.28 - this.pt) / 0.28 * Math.PI) : 0;
        }
      } else if (this.state === 'reel') {
        const f = this.hooked, K = KINDS[f.kind], b = this.bob;
        if (this.fighting > 0) {
          this.fighting -= dt;
          if (this.holding) this.tension += dt * (0.75 + K.pull * 0.45); else { this.tension -= dt * 0.5; b.y -= dt * 25 * K.pull; }
          if (this.fighting <= 0) this.nextFight = rnd(0.7, 1.8) / (0.6 + K.fight);
        } else {
          this.nextFight -= dt; this.tension = Math.max(0, this.tension - dt * 0.45);
          if (this.holding) b.y += dt * 135;
          if (this.nextFight <= 0) { this.fighting = rnd(0.8, 1.5) * (0.7 + K.fight * 0.5); a.sfx('splash'); this.ripples.push({ x: b.x, y: b.y, t: 0 }); }
        }
        this.tension = Math.max(0, this.tension);
        b.y = Math.max(80, b.y); b.x += Math.sin(this.t * (this.fighting > 0 ? 14 : 3)) * (this.fighting > 0 ? 3 : 0.5);
        f.x = b.x; f.y = b.y + 16;
        if (this.tension >= 1) {
          this.flee(f); this.hooked = null; this.cast++; this.state = 'pause'; a.sfx('bad');
          this.say2('SNØRET RØK!', 'Å nei, snøret røk! Husk å slippe når snøret er rødt.'); setTimeout(() => this.toAim(), 1600);
        } else if (b.y >= DOCK_Y - 20) {
          this.caught.push(f.kind); this.cast++; this.state = 'show'; this.showT = 2;
          const i = this.fish.indexOf(f); this.fish[i] = Object.assign(this.newFish(), { x: Math.random() < 0.5 ? -40 : 1240 });
          a.sfx('coin'); a.say(`Du fikk en ${K.name.toLowerCase()}! Den er verdt ${K.value} kroner.`); this.hint = ''; this.shown = f.kind;
        }
      } else if (this.state === 'show') {
        this.showT -= dt; if (this.showT <= 0) this.toAim();
      }
    },
    async end() {
      this.state = 'done'; this.hint = '';
      const a = this.api, vals = this.caught.map(k => KINDS[k].value), sum = vals.reduce((s, v) => s + v, 0);
      if (!vals.length) return a.finish({ stars: 0, coins: 0, text: 'INGEN FISK I DAG. PRØV IGJEN!' });
      let bonus = 0;
      if (vals.length > 1) {
        const ok = await a.ask(`FISKEBUA KJØPER FISKEN:<br>${vals.join(' + ')} = ?`, sum, `Fiskebua kjøper fisken. ${vals.join(' pluss ')}. Hvor mye blir det til sammen?`);
        a.mathResult(ok); if (ok) bonus = 2;
      }
      const stars = sum >= 40 ? 3 : sum >= 18 ? 2 : 1;
      a.finish({ stars, coins: sum + bonus, text: `DU FIKK ${vals.length} FISK OG SOLGTE DEM FOR ${sum} KR.` + (bonus ? `<br>+2 KR FOR RIKTIG REGNING!` : '') });
    },
    drawFish(g, f, a) {
      const K = KINDS[f.kind], dir = f.vx < 0 ? -1 : 1;
      g.save(); g.translate(f.x, f.y); g.scale(dir, 1); g.globalAlpha = f.mode === 'hooked' ? 1 : 0.55;
      const L = K.len, w = Math.sin(f.wig) * 0.25;
      g.fillStyle = f.mode === 'hooked' ? K.col : 'rgba(20,50,80,.55)';
      g.beginPath(); g.ellipse(0, 0, L / 2, L / 5, 0, 0, 7); g.fill();
      g.beginPath(); g.moveTo(-L / 2 + 4, 0); g.lineTo(-L / 2 - 12, -10 + w * 20); g.lineTo(-L / 2 - 12, 10 + w * 20); g.closePath(); g.fill();
      if (f.mode === 'hooked') { g.fillStyle = '#fff'; g.beginPath(); g.arc(L / 2 - 8, -2, 3, 0, 7); g.fill(); g.fillStyle = '#000'; g.beginPath(); g.arc(L / 2 - 7, -2, 1.5, 0, 7); g.fill(); }
      g.restore();
    },
    draw(g) {
      const D = this.api.D;
      // vann
      const gr = g.createLinearGradient(0, 0, 0, DOCK_Y); gr.addColorStop(0, '#2d6fb0'); gr.addColorStop(1, '#5aa6dd');
      g.fillStyle = gr; g.fillRect(0, 0, 1200, 800);
      g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2;
      for (let i = 0; i < 26; i++) { const x = (i * 97 + this.t * 12) % 1260 - 30, y = 40 + (i * 53) % 560; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y - 5, x + 20, y); g.stroke(); }
      // fjern strand med siv
      g.fillStyle = '#7cb955'; g.fillRect(0, 0, 1200, 40); g.fillStyle = '#5f9b3c';
      for (let x = 0; x < 1200; x += 14) { g.fillRect(x, 26 + (x % 3) * 4, 4, 22); }
      for (const [x, y, r] of this.pads) { D.circ(x, y, r, '#4f9a45'); g.fillStyle = '#5aa6dd'; g.beginPath(); g.moveTo(x, y); g.arc(x, y, r + 1, -0.3, 0.3); g.fill(); }
      for (const r of this.ripples) { g.strokeStyle = `rgba(255,255,255,${1 - r.t / 1.2})`; g.lineWidth = 3; g.beginPath(); g.ellipse(r.x, r.y + 6, 10 + r.t * 50, 4 + r.t * 18, 0, 0, 7); g.stroke(); }
      for (const f of this.fish) if (f.mode !== 'hooked') this.drawFish(g, f);
      // brygge
      g.fillStyle = '#7cb955'; g.fillRect(0, DOCK_Y + 30, 1200, 200);
      D.rr(470, DOCK_Y - 10, 260, 200, 6, '#a77a4a', '#6b4a2a', 4);
      g.strokeStyle = '#6b4a2a'; g.lineWidth = 2; for (let y = DOCK_Y + 14; y < 800; y += 24) { g.beginPath(); g.moveTo(474, y); g.lineTo(726, y); g.stroke(); }
      if (this.hooked) this.drawFish(g, this.hooked);
      // gutt og fiskestang
      const shirt = this.api.shirt;
      let tipX = ROD.x + 6, tipY = ROD.y - 80;
      if (this.state === 'aim') tipY = ROD.y - 60 - this.power * 30;
      g.strokeStyle = '#5a3414'; g.lineWidth = 5; g.beginPath(); g.moveTo(ROD.x + 14, ROD.y - 6); g.lineTo(tipX, tipY); g.stroke();
      D.boy(ROD.x, ROD.y, 0, 1.2, shirt, 0);
      // snøre og dupp
      let bx = null, by = null;
      if (this.state === 'fly') { const p = this.fly.t; bx = tipX + (this.fly.tx - tipX) * p; by = tipY + (this.fly.ty - tipY) * p - Math.sin(p * Math.PI) * 120; }
      else if (this.bob) { bx = this.bob.x; by = this.bob.y; }
      if (bx !== null) {
        const red = this.state === 'reel' && this.fighting > 0;
        g.strokeStyle = red ? '#ff3030' : 'rgba(255,255,255,.85)'; g.lineWidth = red ? 4 : 2;
        g.beginPath(); g.moveTo(tipX, tipY); g.quadraticCurveTo((tipX + bx) / 2, Math.max(tipY, by) + (this.state === 'reel' ? 0 : 30), bx, by); g.stroke();
        const dip = this.bob ? this.bob.dip || 0 : 0;
        if (dip < 0.95) { D.circ(bx, by + dip * 8, 10 * (1 - dip * 0.5), '#ff3d3d', '#fff', 3); D.circ(bx, by - 4 + dip * 8, 4, '#fff'); }
        else { g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.ellipse(bx, by + 4, 14, 5, 0, 0, 7); g.stroke(); }
      }
      // kraftmåler
      if (this.state === 'aim') {
        D.rr(1080, 160, 50, 460, 25, 'rgba(18,23,54,.85)', '#fff', 4);
        const h = this.power * 440; D.rr(1088, 610 - h, 34, h, 17, this.power > 0.7 ? '#ff7a3d' : this.power > 0.35 ? '#ffcf2e' : '#7ee081');
        D.text('KRAFT', 1105, 140, 22, '#fff');
        // sikte: hvor duppen havner
        const ty = DOCK_Y - 40 - this.power * 560; g.setLineDash([8, 8]); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3;
        g.beginPath(); g.moveTo(560, ty); g.lineTo(640, ty); g.stroke(); g.setLineDash([]);
      }
      // strammingsmåler
      if (this.state === 'reel') {
        D.rr(1080, 160, 50, 460, 25, 'rgba(18,23,54,.85)', '#fff', 4);
        const h = Math.min(1, this.tension) * 440; D.rr(1088, 610 - h, 34, h, 17, this.tension > 0.7 ? '#ff3030' : '#ffcf2e');
        D.text('SNØRE', 1105, 140, 22, '#fff');
        if (this.fighting > 0) D.label('SLIPP!', 600, 120, 44, '#ff3030');
        else if (this.holding) D.label('SVEIV!', 600, 120, 36, '#3e9a41');
      }
      if (this.state === 'show') {
        const K = KINDS[this.shown]; D.rr(380, 230, 440, 200, 30, '#fff', '#ffcf2e', 6);
        this.drawFish(g, { kind: this.shown, x: 600, y: 300, vx: 1, wig: this.t * 3, mode: 'hooked' });
        D.text(K.name, 600, 360, 40); D.text(`${K.value} KR`, 600, 404, 30, '#b5523b');
      }
      // stjerne-teller for kast og fangst
      D.rr(20, 20, 270, 56, 28, 'rgba(18,23,54,.85)'); D.text(`KAST ${Math.min(this.cast + (this.state === 'aim' ? 1 : 0), CASTS)} / ${CASTS}   🐟 ${this.caught.length}`, 155, 49, 26, '#fff');
      if (this.hint) D.label(this.hint, 600, 770, 26);
      if (this.flash) D.label(this.flash.txt, 600, 330, 56, '#e0457b');
    }
  };
})();
