// Fiske ved Fiskevollen: kast med kraftmåler, vent på riktig napp, sveiv inn uten at snøret ryker.
(() => {
  const KINDS = {
    abbor: { name: 'ABBOR', value: 5, len: 34, col: '#6f8f3a', win: 0.85, fight: 0.25, pull: 0.75 },
    orret: { name: 'ØRRET', value: 12, len: 50, col: '#8a7a6a', win: 0.7, fight: 0.5, pull: 1.0 },
    gull:  { name: 'GULLFISK', value: 30, len: 40, col: '#f0a81c', win: 0.55, fight: 0.8, pull: 1.25 },
    gjedde: { name: 'STORGJEDDA', value: 50, len: 70, col: '#4f6a2a', win: 0.45, fight: 0.9, pull: 1.4 }
  };
  const DOCK_Y = 650, ROD = { x: 600, y: 690 }, CASTS = 5;
  const rnd = (a, b) => a + Math.random() * (b - a);

  MG.games.fiske = {
    snow: true, title: 'Fiske',
    init(api) {
      this.t = 0; this.aimX = 600; this.state = 'intro'; this.caught = []; this.cast = 0; this.power = 0; this.pdir = 1;
      this.fish = []; for (let i = 0; i < 7; i++) this.fish.push(this.newFish());
      this.bob = null; this.hint = ''; this.flash = null; this.holding = false; this.tension = 0; this.ripples = [];
      this.pads = Array.from({ length: 9 }, () => [rnd(60, 1140), rnd(90, 560), rnd(18, 30)]);
      api.dialog('<div class="row2 sayrow"><h3>FISKE</h3></div><p>1. TRYKK DER DU VIL KASTE. KRAFTEN BESTEMMER HVOR LANGT.<br>2. TRYKK NÅR DUPPEN GÅR HELT UNDER.<br>3. HOLD FOR Å SVEIVE. SLIPP NÅR SNØRET ER RØDT!</p>',
        [['START', 1]], { sayText: 'Fiske. Trykk der du vil kaste. Kraftmåleren bestemmer hvor langt. Trykk når duppen går helt under. Hold for å sveive inn, men slipp når snøret blir rødt!' })
        .then(() => this.toAim());
    },
    newFish() {
      const y = rnd(110, 560), far = 1 - (y - 110) / 450, r = Math.random();
      const kind = r < 0.025 && !(this.fish || []).some(f => f.kind === 'gjedde') ? 'gjedde' : r < 0.06 + far * 0.1 ? 'gull' : r < 0.25 + far * 0.45 ? 'orret' : 'abbor';
      const dir = Math.random() < 0.5 ? -1 : 1;
      return { kind, x: rnd(40, 1160), y, vx: dir * rnd(25, 55), wig: rnd(0, 6), mode: 'swim' };
    },
    toAim() {
      if (this.cast >= CASTS) return this.end();
      this.state = 'aim'; this.power = 0; this.pdir = 1; this.bob = null; this.hooked = null; this.tension = 0;
      this.hint = `KAST ${this.cast + 1} AV ${CASTS}: TRYKK DER DU VIL KASTE!`;
    },
    press(px) {
      const a = this.api;
      if (this.state === 'aim') {
        const ty = DOCK_Y - 40 - this.power * 560;
        if (px != null) this.aimX = Math.max(70, Math.min(1130, px));
        this.state = 'fly'; this.fly = { t: 0, ty, tx: Math.max(60, Math.min(1140, this.aimX + rnd(-20, 20))) }; a.sfx('pop'); this.hint = '';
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
    down(x) { this.press(x); }, up() { this.release(); },
    move(x) { if (this.state === 'aim') this.aimX = Math.max(70, Math.min(1130, x)); },
    key(k, d) { if (d && this.state === 'aim' && (k === 'ArrowLeft' || k === 'ArrowRight')) { this.aimX = Math.max(70, Math.min(1130, this.aimX + (k === 'ArrowLeft' ? -60 : 60))); return; } if (k === ' ' || k === 'Enter') d ? (this.holding || this.press()) : this.release(); },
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
          if (this.holding) { b.x += (600 - b.x) * Math.min(1, dt * 135 / Math.max(30, DOCK_Y - 20 - b.y)); b.y += dt * 135; }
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
          a.sfx('coin'); a.say(`Du fikk en ${K.name.toLowerCase()}! Den er verdt ${K.value} kroner.`); this.hint = ''; this.shown = f.kind; if (f.kind === 'gjedde') { const d = a.opts.data || {}; d.gjedde = (d.gjedde || 0) + 1; this.flash = { txt: `STORGJEDDA! 🏆 NR. ${d.gjedde} TOTALT`, t: 2.4 }; }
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
      if (false) {
        const ok = await a.ask(`FISKEBUA KJØPER FISKEN:<br>${vals.join(' + ')} = ?`, sum, `Fiskebua kjøper fisken. ${vals.join(' pluss ')}. Hvor mye blir det til sammen?`);
        a.mathResult(ok); if (ok) bonus = 2;
      }
      const stars = sum >= 40 ? 3 : sum >= 18 ? 2 : 1;
      a.finish({ stars, coins: sum + bonus, score: sum, text: `DU FIKK ${vals.length} FISK OG SOLGTE DEM FOR ${sum} KR.` + (bonus ? `<br>+2 KR FOR RIKTIG REGNING!` : '') });
    },
    drawFish(g, f, a) {
      const K = KINDS[f.kind], dir = f.vx < 0 ? -1 : 1, D = this.api.D;
      g.save(); g.translate(f.x, f.y); g.scale(dir, 1);
      const L = f.mode === 'hooked' ? K.len * 1.3 : K.len, w = Math.sin(f.wig) * 0.25;
      if (f.mode !== 'hooked') {
        // skygge av fisk under vann
        g.fillStyle = 'rgba(15,40,70,.38)';
        g.beginPath(); g.ellipse(0, 0, L / 2, L / 5, 0, 0, 7); g.fill();
        g.beginPath(); g.moveTo(-L / 2 + 4, 0); g.lineTo(-L / 2 - 12, -10 + w * 20); g.lineTo(-L / 2 - 12, 10 + w * 20); g.closePath(); g.fill();
        g.beginPath(); g.moveTo(-4, -L / 6); g.lineTo(6, -L / 3.2); g.lineTo(10, -L / 6); g.fill();
        g.restore(); return;
      }
      const top = D.shadeCol(K.col, -0.35), belly = f.kind === 'gull' ? '#ffe9a0' : '#f3efe0';
      g.strokeStyle = '#121736'; g.lineWidth = 2.5;
      // hale og finner
      g.fillStyle = D.shadeCol(K.col, -0.15);
      g.beginPath(); g.moveTo(-L / 2 + 4, 0); g.quadraticCurveTo(-L / 2 - 8, -4, -L / 2 - 18, -14 + w * 20); g.quadraticCurveTo(-L / 2 - 12, 0, -L / 2 - 18, 14 + w * 20); g.quadraticCurveTo(-L / 2 - 8, 4, -L / 2 + 4, 0); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(-L / 5, -L / 5.5); g.quadraticCurveTo(0, -L / 2.6, L / 6, -L / 5.5); g.fill(); g.stroke();
      // kropp
      const bg = g.createLinearGradient(0, -L / 4, 0, L / 4); bg.addColorStop(0, top); bg.addColorStop(.5, K.col); bg.addColorStop(1, belly);
      g.fillStyle = bg; g.beginPath(); g.ellipse(0, 0, L / 2, L / 4.2, 0, 0, 7); g.fill(); g.stroke();
      g.save(); g.beginPath(); g.ellipse(0, 0, L / 2, L / 4.2, 0, 0, 7); g.clip();
      if (f.kind === 'abbor') { g.fillStyle = 'rgba(30,50,20,.55)'; for (let k = 0; k < 5; k++) g.fillRect(-L / 3 + k * L / 7, -L / 4, L / 18, L / 3); }
      if (f.kind === 'orret') { for (let k = 0; k < 12; k++) { D.circ(-L / 2.6 + (k * 37 % 100) / 100 * L * .75, -L / 8 + (k * 53 % 100) / 100 * L / 6, 2.2, k % 3 ? '#3a2a1a' : '#e0457b'); } }
      if (f.kind === 'gull') { g.strokeStyle = 'rgba(255,255,255,.45)'; g.lineWidth = 1.5; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(-L / 3 + k * L / 9, 0, L / 12, -1.2, 1.2); g.stroke(); } }
      g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.ellipse(L / 10, -L / 9, L / 3.2, L / 18, -0.1, 0, 7); g.fill();
      g.restore();
      // gjelle, buk-finne og øye
      g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 2; g.beginPath(); g.arc(L / 4, 0, L / 6, -1.2, 1.2); g.stroke();
      g.fillStyle = f.kind === 'abbor' ? '#ff7a3d' : D.shadeCol(K.col, 0.2); g.beginPath(); g.moveTo(L / 10, L / 6); g.lineTo(-L / 12, L / 3); g.lineTo(-L / 10, L / 6); g.fill();
      D.circ(L / 2 - 9, -3, 5, '#fff', '#121736', 1.5); D.circ(L / 2 - 8, -3, 2.6, '#121736'); D.circ(L / 2 - 7, -4, 1, '#fff');
      g.strokeStyle = '#121736'; g.lineWidth = 2; g.beginPath(); g.moveTo(L / 2 - 2, 4); g.lineTo(L / 2 - 8, 6); g.stroke();
      if (f.kind === 'gull' && Math.random() < .1) this.api.fx.burst(f.x + (Math.random() - .5) * L, f.y + (Math.random() - .5) * 20, { kind: 'spark', n: 1, speed: 20 });
      g.restore();
    },
    draw(g) {
      const D = this.api.D;
      // vann, mørkere langt ute
      D.water(0, 40, 1200, DOCK_Y, { top: '#2a65a6', bottom: '#69b8e6' });
      // fjern strand med trær og siv
      D.grass(0, 0, 1200, 46, '#7cb955', { flowers: false });
      for (let i = 0; i < 18; i++) D.bush(i * 72 + (i % 2) * 20, 4 + (i % 3) * 6, 30, i % 2 ? '#3f8a3a' : '#4f9a43');
      g.fillStyle = 'rgba(30,80,40,.25)'; g.fillRect(0, 44, 1200, 18);
      for (let x = 0; x < 1200; x += 11) { const sw = Math.sin(this.t * 1.4 + x) * 2; g.strokeStyle = x % 2 ? '#5f9b3c' : '#4e8a30'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, 58 + (x % 3) * 3); g.lineTo(x + sw, 30 + (x % 5) * 3); g.stroke(); if (x % 77 < 11) { g.fillStyle = '#7a4a2a'; g.beginPath(); g.ellipse(x + sw, 28, 3.5, 8, 0, 0, 7); g.fill(); } }
      for (const [x, y, r] of this.pads) {
        const yy = y + Math.sin(this.t + x) * 1.5;
        g.fillStyle = 'rgba(0,30,60,.25)'; g.beginPath(); g.ellipse(x + 3, yy + 4, r, r * .8, 0, 0, 7); g.fill();
        const pg = g.createRadialGradient(x - r * .3, yy - r * .3, 2, x, yy, r); pg.addColorStop(0, '#6fbf5a'); pg.addColorStop(1, '#3f8a3a');
        g.fillStyle = pg; g.beginPath(); g.moveTo(x, yy); g.arc(x, yy, r, 0.3, 6.0); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(30,70,25,.5)'; g.lineWidth = 1.2; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + Math.cos(k * 1.0 + .6) * r * .9, yy + Math.sin(k * 1.0 + .6) * r * .9); g.stroke(); }
        if (r > 27) { for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#fff' : '#ffd7ea'; g.beginPath(); g.ellipse(x + Math.cos(k * 1.05) * 6, yy + Math.sin(k * 1.05) * 6, 7, 3.5, k * 1.05, 0, 7); g.fill(); } D.circ(x, yy, 3, '#ffcf2e'); }
      }
      for (const r of this.ripples) { g.strokeStyle = `rgba(255,255,255,${1 - r.t / 1.2})`; g.lineWidth = 3; g.beginPath(); g.ellipse(r.x, r.y + 6, 10 + r.t * 50, 4 + r.t * 18, 0, 0, 7); g.stroke(); }
      for (const f of this.fish) if (f.mode !== 'hooked') this.drawFish(g, f);
      // strand foran og brygge på stolper
      g.fillStyle = '#d8c48e'; g.fillRect(0, DOCK_Y + 22, 1200, 14);
      D.grass(0, DOCK_Y + 30, 1200, 200, '#7cb955');
      g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.roundRect(478, DOCK_Y - 2, 260, 200, 6); g.fill();
      for (const px of [478, 712]) { D.rr(px, DOCK_Y - 22, 18, 30, 4, '#6b4a2a', '#3e2c1c', 2); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(px + 9, DOCK_Y + 8, 18, 5, 0, 0, 7); g.fill(); }
      D.wood(470, DOCK_Y - 10, 260, 200, '#a77a4a', 'h', 24);
      g.strokeStyle = '#4d3420'; g.lineWidth = 4; g.strokeRect(470, DOCK_Y - 10, 260, 200);
      g.fillStyle = '#8a8a86'; for (let y = DOCK_Y; y < 800; y += 24) { g.beginPath(); g.arc(480, y + 2, 2, 0, 7); g.arc(720, y + 2, 2, 0, 7); g.fill(); }
      // bøtte med fangsten
      D.shadow(690, 760, 30, 8); D.rr(664, 712, 52, 48, 8, '#9aa3ad', '#4b525a', 3); g.fillStyle = '#4d7fa8'; g.beginPath(); g.ellipse(690, 716, 24, 7, 0, 0, 7); g.fill();
      g.strokeStyle = '#4b525a'; g.lineWidth = 3; g.beginPath(); g.arc(690, 716, 28, Math.PI, 0); g.stroke();
      if (this.caught.length) D.text(String(this.caught.length), 690, 742, 22, '#fff');
      if (this.hooked) this.drawFish(g, this.hooked);
      if (this.bob && !this.bob._sp) { this.bob._sp = 1; this.api.fx.burst(this.bob.x, this.bob.y, { kind: 'splash', n: 10, speed: 150, up: 120 }); }
      if (this.state === 'show' && this._shown !== this.cast) { this._shown = this.cast; this.api.fx.burst(600, 300, { kind: 'confetti', n: 30, speed: 380, up: 200 }); }
      // gutt og fiskestang
      const shirt = this.api.shirt;
      const tgt = this.bob ? this.bob.x : this.state === 'fly' ? this.fly.tx : this.aimX;
      let tipX = ROD.x + 6 + (tgt - 600) * 0.12, tipY = ROD.y - 80;
      if (this.state === 'aim') tipY = ROD.y - 60 - this.power * 30;
      g.lineCap = 'round'; g.strokeStyle = '#121736'; g.lineWidth = 7; g.beginPath(); g.moveTo(ROD.x + 14, ROD.y - 6); g.lineTo(tipX, tipY); g.stroke();
      g.strokeStyle = '#8a5a2a'; g.lineWidth = 4; g.beginPath(); g.moveTo(ROD.x + 14, ROD.y - 6); g.lineTo(tipX, tipY); g.stroke();
      g.strokeStyle = '#2b2b2b'; g.lineWidth = 6; g.beginPath(); g.moveTo(ROD.x + 14, ROD.y - 6); g.lineTo(ROD.x + 12, ROD.y - 26); g.stroke();
      D.circ(ROD.x + 22, ROD.y - 18, 7, '#c0c6cc', '#121736', 2); g.strokeStyle = '#121736'; g.lineWidth = 2; const rr = this.state === 'reel' && this.holding ? this.t * 14 : 0; g.beginPath(); g.moveTo(ROD.x + 22, ROD.y - 18); g.lineTo(ROD.x + 22 + Math.cos(rr) * 9, ROD.y - 18 + Math.sin(rr) * 9); g.stroke();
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
        if (dip < 0.95) { const br = 10 * (1 - dip * 0.5), yy = by + dip * 8; g.strokeStyle = 'rgba(255,255,255,.5)'; g.lineWidth = 2; g.beginPath(); g.ellipse(bx, yy + br * .6, br * 1.8 + Math.sin(this.t * 4) * 2, br * .5, 0, 0, 7); g.stroke(); g.save(); g.beginPath(); g.arc(bx, yy, br, 0, 7); g.clip(); g.fillStyle = '#fff'; g.fillRect(bx - br, yy - br, br * 2, br * 2); g.fillStyle = '#ff3d3d'; g.fillRect(bx - br, yy - br, br * 2, br); g.restore(); D.circ(bx, yy, br, null, '#121736', 2); D.circ(bx - br * .35, yy - br * .4, br * .25, 'rgba(255,255,255,.8)'); g.strokeStyle = '#121736'; g.lineWidth = 2; g.beginPath(); g.moveTo(bx, yy - br); g.lineTo(bx, yy - br - 7); g.stroke(); }
        else { g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.ellipse(bx, by + 4, 14, 5, 0, 0, 7); g.stroke(); }
      }
      // kraftmåler
      if (this.state === 'aim') {
        D.rr(1080, 160, 50, 460, 25, 'rgba(18,23,54,.85)', '#fff', 4);
        const h = this.power * 440; D.rr(1088, 610 - h, 34, h, 17, this.power > 0.7 ? '#ff7a3d' : this.power > 0.35 ? '#ffcf2e' : '#7ee081');
        D.text('KRAFT', 1105, 140, 22, '#fff');
        // sikte: hvor duppen havner
        const ty = DOCK_Y - 40 - this.power * 560; g.setLineDash([8, 8]); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3;
        g.strokeStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.moveTo(40, ty); g.lineTo(1060, ty); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.moveTo(this.aimX - 50, ty); g.lineTo(this.aimX + 50, ty); g.stroke(); g.setLineDash([]);
        g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = 3; g.beginPath(); g.arc(this.aimX, ty, 14, 0, 7); g.stroke();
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
        const K = KINDS[this.shown]; g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.roundRect(388, 240, 440, 200, 30); g.fill(); D.rr(380, 230, 440, 200, 30, '#fff', '#ffcf2e', 6); D.gloss(386, 236, 428, 90, 26, .5);
        this.drawFish(g, { kind: this.shown, x: 600, y: 300, vx: 1, wig: this.t * 3, mode: 'hooked' });
        D.text(K.name, 600, 360, 40); D.text(`${K.value} KR`, 600, 404, 30, '#b5523b');
      }
      // stjerne-teller for kast og fangst
      D.rr(20, 20, 270, 56, 28, 'rgba(18,23,54,.85)'); D.text(`KAST ${Math.min(this.cast + (this.state === 'aim' ? 1 : 0), CASTS)} / ${CASTS}   🐟 ${this.caught.length}`, 155, 49, 26, '#fff');
      if (this.hint) D.label(this.hint, 600, 770, 26);
      if (this.flash) D.label(this.flash.txt, 600, 330, 56, '#e0457b');
      D.vignette(.22);
    }
  };
})();
