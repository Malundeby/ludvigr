// Breisjøen: ro fritt rundt på vannet. Ser du fisk, kan du fiske.
// Styr med venstre og høyre åre (om hverandre går rett fram), eller trykk på vannet der du vil ro.
(() => {
  const WW = 2400, WH = 1600, CX = 1200, CY = 820, RX = 1060, RY = 690;
  const KINDS = {
    abbor: { name: 'ABBOR', value: 5, col: '#6f8f3a', len: 34, win: 0.9 },
    orret: { name: 'ØRRET', value: 12, col: '#8a7a6a', len: 46, win: 0.75 },
    gull:  { name: 'GULLFISK', value: 30, col: '#f0a81c', len: 40, win: 0.6 },
    gjedde: { name: 'STORGJEDDA', value: 60, col: '#4f6a2a', len: 72, win: 0.45 }
  };
  const ISLANDS = [[760, 560, 110], [1620, 980, 140], [1500, 420, 70]];
  const DOCK = { x: 1200, y: 1480 };
  const rnd = (a, b) => a + Math.random() * (b - a);
  // strandkanten: en ujevn ring rundt midten
  const edge = th => 1 + 0.09 * Math.sin(3 * th + 0.6) + 0.06 * Math.cos(5 * th) + 0.04 * Math.sin(8 * th + 1.3);
  function inLake(x, y, m) {
    const dx = (x - CX) / RX, dy = (y - CY) / RY, th = Math.atan2(dy, dx), d = Math.hypot(dx, dy);
    if (d > edge(th) - (m || 0) / RX) return false;
    for (const [ix, iy, ir] of ISLANDS) if (Math.hypot(x - ix, y - iy) < ir + (m || 0)) return false;
    return true;
  }
  const SHORE = []; for (let i = 0; i <= 160; i++) { const th = i / 160 * Math.PI * 2, e = edge(th); SHORE.push([CX + Math.cos(th) * RX * e, CY + Math.sin(th) * RY * e]); }
  const lakePath = g => { g.beginPath(); SHORE.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  // trær rundt vannet
  const TREES = []; for (let i = 0; i < 150; i++) { const th = Math.random() * Math.PI * 2, e = edge(th) * rnd(1.12, 1.6); TREES.push([CX + Math.cos(th) * RX * e, CY + Math.sin(th) * RY * e, rnd(34, 60), Math.random() < .5]); }
  TREES.sort((a, b) => a[1] - b[1]);
  const PADS = []; for (let i = 0; i < 40; i++) { const th = Math.random() * Math.PI * 2, e = edge(th) * rnd(0.82, 0.95), x = CX + Math.cos(th) * RX * e, y = CY + Math.sin(th) * RY * e; if (inLake(x, y, 20)) PADS.push([x, y, rnd(16, 28), Math.random() < .3]); }

  MG.games.ro = {
    snow: true, title: 'Ro på vannet',
    pauseOnDialog: true,
    init(api) {
      this.t = 0; this.state = 'intro'; this.x = DOCK.x; this.y = DOCK.y - 90; this.a = 0; this.v = 0; this.w = 0;
      this.oar = [0, 0]; this.target = null; this.trail = []; this.caught = []; this.flash = null; this.fishing = null; this.keys = {}; this.extra = 0; this.jobs = 0;
      this.bottle = null; this.bottleT = 4; this.guest = null; this.guestT = 8;
      this.schools = []; for (let i = 0; i < 5; i++) this.schools.push(this.newSchool());
      api.dialog('<div class="row2 sayrow"><h3>RO PÅ VANNET 🚣</h3></div><p>RO FRITT RUNDT PÅ BREISJØEN.<br>TRYKK VENSTRE OG HØYRE ÅRE OM HVERANDRE, ELLER TRYKK PÅ VANNET DER DU VIL RO.<br>SER DU FISK, KAN DU FISKE 🎣<br>ABBOR PÅ GRUNNA I NORD, ØRRET PÅ DYPET I SØR, GULLFISK MIDT UTE. KANSKJE FINNER DU STORGJEDDA!<br>HENT FLASKEPOST 🍾 OG RO GJESTER OVER SJØEN 🧑 FOR PENGER.<br>TRYKK FERDIG NÅR DU VIL RO I LAND.</p>',
        [['RO UT!', 1]], { sayText: 'Ro på vannet. Trykk venstre og høyre åre om hverandre, eller trykk på vannet der du vil ro. Ser du fisk, kan du fiske. Abbor er det mest av på grunna i nord, ørret på dypet i sør, og gullfisk midt ute. Kanskje finner du storgjedda! Du kan også hente flaskepost og ro gjester over sjøen for penger. Trykk ferdig når du vil ro i land.' })
        .then(() => { this.state = 'row'; });
    },
    newSchool() {
      let x, y, n = 0;
      do { x = rnd(200, WW - 200); y = rnd(200, WH - 200); n++; } while (n < 50 && (!inLake(x, y, 90) || Math.hypot(x - (this.x || 0), y - (this.y || 0)) < 400));
      // ulike steder gir ulike fisker: abbor på grunna i nord, ørret på dypet i sør, gullfisk midt ute.
      // Storgjedda er sjelden og kan bare være én av gangen.
      const far = Math.hypot((x - CX) / RX, (y - CY) / RY) < 0.45, north = y < CY - 120, south = y > CY + 120, r = Math.random();
      const hasG = (this.schools || []).some(q => q.kind === 'gjedde');
      const kind = !hasG && r < 0.05 ? 'gjedde' : far ? (r < 0.3 ? 'gull' : r < 0.65 ? 'orret' : 'abbor') : north ? (r < 0.8 ? 'abbor' : 'orret') : south ? (r < 0.75 ? 'orret' : 'abbor') : (r < 0.5 ? 'orret' : 'abbor');
      return { x, y, kind, ph: rnd(0, 6), n: kind === 'gjedde' ? 1 : kind === 'gull' ? 2 : 4, vx: rnd(-14, 14), vy: rnd(-10, 10), alpha: 0 };
    },
    // knappene nederst
    btns() { return { l: { x: 30, y: 650, w: 250, h: 120 }, r: { x: 920, y: 650, w: 250, h: 120 }, fish: { x: 470, y: 650, w: 260, h: 120 }, done: { x: 1000, y: 96, w: 180, h: 60 } }; },
    hit(b, x, y) { return x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h; },
    stroke(side) {
      if (this.state !== 'row') return;
      this.v = Math.min(280, this.v + 70); this.w += side ? -0.95 : 0.95; this.oar[side] = 0.45;
      this.api.sfx('splash');
      const sx = this.x + Math.cos(this.a) * (side ? 70 : -70), sy = this.y + Math.sin(this.a) * (side ? 70 : -70);
      this.sp(sx, sy, 6);
    },
    sp(x, y, n) { this.splashQ = this.splashQ || []; this.splashQ.push([x, y, n]); },
    near() { let best = null, bd = 170; for (const s of this.schools) { const d = Math.hypot(s.x - this.x, s.y - this.y); if (d < bd && s.alpha > 0.5) { bd = d; best = s; } } return best; },
    down(x, y) {
      const B = this.btns();
      if (this.hit(B.done, x, y)) return this.end();
      if (this.state === 'fish') return this.fishTap();
      if (this.state !== 'row') return;
      if (this.hit(B.l, x, y)) { this.target = null; return this.stroke(0); }
      if (this.hit(B.r, x, y)) { this.target = null; return this.stroke(1); }
      if (this.hit(B.fish, x, y) && this.near()) return this.startFish(this.near());
      // trykk på vannet: ro dit
      const wx = x + this.camX, wy = y + this.camY;
      if (inLake(wx, wy, 30)) { this.target = { x: wx, y: wy }; this.api.sfx('tick'); }
    },
    key(k, d) {
      if (!d) return;
      if (k === 'ArrowLeft' || k === 'a') { this.target = null; this.stroke(0); }
      if (k === 'ArrowRight' || k === 'd') { this.target = null; this.stroke(1); }
      if (k === ' ' || k === 'Enter') { if (this.state === 'fish') this.fishTap(); else if (this.near()) this.startFish(this.near()); }
    },
    // fisking: kast, vent på napp, trykk når duppen går under, sveiv inn med raske trykk
    startFish(s) {
      this.state = 'fish'; this.target = null; this.v = 0; this.w = 0;
      const ang = Math.atan2(s.y - this.y, s.x - this.x), d = Math.min(150, Math.hypot(s.x - this.x, s.y - this.y));
      this.fishing = { s, phase: 'wait', t: rnd(1.2, 3), bx: this.x + Math.cos(ang) * d, by: this.y + Math.sin(ang) * d, dip: 0, reel: 0 };
      this.sp(this.fishing.bx, this.fishing.by, 8); this.api.sfx('pop'); this.flash = { txt: 'VENT TIL DUPPEN GÅR UNDER...', t: 2 };
    },
    fishTap() {
      const f = this.fishing; if (!f) return;
      if (f.phase === 'wait' || f.phase === 'nibble') { this.flash = { txt: 'FOR TIDLIG! FISKEN SVØMTE VEKK', t: 1.6 }; this.api.sfx('bad'); this.scare(f.s); return this.stopFish(); }
      if (f.phase === 'bite') { f.phase = 'reel'; f.reel = 0; this.flash = { txt: 'TRYKK FORT FOR Å SVEIVE INN!', t: 1.4 }; this.api.sfx('good'); this.sp(f.bx, f.by, 10); return; }
      if (f.phase === 'reel') {
        f.reel++; this.api.sfx('tick');
        const k = Math.min(1, f.reel / 8); f.bx += (this.x - f.bx) * 0.18; f.by += (this.y - f.by) * 0.18;
        if (k >= 1) {
          const K = KINDS[f.s.kind]; this.caught.push(f.s.kind); this.api.sfx('coin');
          this.shown = { kind: f.s.kind, t: 2.2 }; this.api.fx.burst(600, 330, { kind: 'confetti', n: 28, speed: 360, up: 180 });
          this.api.say(`Du fikk en ${K.name.toLowerCase()}! Den er verdt ${K.value} kroner.`);
          if (f.s.kind === 'gjedde') { const d = this.api.opts.data || {}; d.gjedde = (d.gjedde || 0) + 1; this.flash = { txt: `STORGJEDDA! 🏆 DU HAR FANGET ${d.gjedde} TOTALT`, t: 2.6 }; this.api.say('Wow! Du fanget storgjedda!'); }
          const i = this.schools.indexOf(f.s); this.schools[i] = this.newSchool();
          this.stopFish();
        }
      }
    },
    lakeSpot(minD) {
      let x, y, n = 0;
      do { x = rnd(200, WW - 200); y = rnd(200, WH - 200); n++; } while (n < 80 && (!inLake(x, y, 90) || Math.hypot(x - this.x, y - this.y) < (minD || 500)));
      return { x, y };
    },
    shoreSpot(minD, from) {
      // et sted like innenfor strandkanten
      for (let n = 0; n < 80; n++) {
        const th = Math.random() * Math.PI * 2, e = edge(th) * 0.86, x = CX + Math.cos(th) * RX * e, y = CY + Math.sin(th) * RY * e;
        const f = from || this;
        if (inLake(x, y, 40) && Math.hypot(x - f.x, y - f.y) > minD) return { x, y };
      }
      return this.lakeSpot(minD);
    },
    missions(dt) {
      if (this.state !== 'row' && this.state !== 'fish') return;
      if (!this.bottle) { this.bottleT -= dt; if (this.bottleT <= 0) { this.bottle = this.lakeSpot(600); this.flash = { txt: 'FLASKEPOST I VANNET! 🍾', t: 1.6 }; } }
      else if (Math.hypot(this.bottle.x - this.x, this.bottle.y - this.y) < 80) {
        this.bottle = null; this.bottleT = 20; this.extra += 5; this.jobs++; this.api.sfx('coin');
        this.flash = { txt: 'FLASKEPOST! ' + MG.pick(['ET SKATTEKART!', 'EN HILSEN FRA ØYA!', 'ET GAMMELT BREV!']) + ' +5 KR', t: 2.2 }; this.api.say('Du fant flaskepost! Fem kroner.');
      }
      if (!this.guest) { this.guestT -= dt; if (this.guestT <= 0) { const at = this.shoreSpot(500); this.guest = { x: at.x, y: at.y, on: false }; this.flash = { txt: 'EN GJEST VIL OVER SJØEN! 🧑', t: 1.6 }; } }
      else if (!this.guest.on && Math.hypot(this.guest.x - this.x, this.guest.y - this.y) < 120) {
        this.guest.on = true; this.guest.to = this.shoreSpot(900, this.guest); this.api.sfx('good'); this.api.say('Takk! Kan du ro meg til flagget?'); this.flash = { txt: 'RO GJESTEN TIL FLAGGET 🚩', t: 1.8 };
      } else if (this.guest.on && Math.hypot(this.guest.to.x - this.x, this.guest.to.y - this.y) < 120) {
        this.guest = null; this.guestT = 10; this.extra += 8; this.jobs++; this.api.sfx('coin'); this.flash = { txt: 'GJESTEN BETALTE 8 KR! 🪙', t: 1.8 }; this.api.say('Tusen takk for turen! Her er åtte kroner.');
      }
    },
    scare(s) { s.vx = (s.x - this.x) * 0.6; s.vy = (s.y - this.y) * 0.6; s.flee = 2; },
    stopFish() { this.fishing = null; this.state = 'row'; },
    end() {
      if (this.state === 'done' || this.state === 'intro') return;
      this.state = 'done'; this.fishing = null;
      const vals = this.caught.map(k => KINDS[k].value), sum = vals.reduce((s, v) => s + v, 0), n = vals.length;
      const ex = this.extra || 0;
      this.api.finish({ stars: n + this.jobs >= 5 ? 3 : n + this.jobs >= 2 ? 2 : 1, coins: sum + ex, score: sum + ex,
        text: (n ? `DU FIKK ${n} FISK OG SOLGTE DEM FOR ${sum} KR.` : 'EN FIN TUR PÅ VANNET, MEN INGEN FISK I DAG.') + (ex ? `<br>OPPDRAG: +${ex} KR` : ''),
        sayText: n ? `Du fikk ${n} fisk og solgte dem for ${sum} kroner.` : 'En fin tur på vannet, men ingen fisk i dag.' });
    },
    update(dt) {
      this.t += dt;
      if (this.flash) { this.flash.t -= dt; if (this.flash.t <= 0) this.flash = null; }
      if (this.shown) { this.shown.t -= dt; if (this.shown.t <= 0) this.shown = null; }
      this.oar = this.oar.map(o => Math.max(0, o - dt));
      // fiskestimer svømmer rolig, og viser seg sakte
      for (const s of this.schools) {
        s.ph += dt; s.alpha = Math.min(1, s.alpha + dt * 0.5);
        if (s.flee > 0) { s.flee -= dt; s.alpha = Math.max(0, s.alpha - dt * 0.6); if (s.flee <= 0) Object.assign(s, this.newSchool()); }
        const nx = s.x + s.vx * dt, ny = s.y + s.vy * dt;
        if (inLake(nx, ny, 70)) { s.x = nx; s.y = ny; } else { s.vx *= -1; s.vy *= -1; }
        if (Math.random() < dt * 0.3) { s.vx = rnd(-16, 16); s.vy = rnd(-12, 12); }
      }
      if (this.state === 'fish') {
        const f = this.fishing; f.t -= dt;
        if (f.phase === 'wait' && f.t <= 0) { f.phase = 'nibble'; f.t = rnd(0.6, 1.4); }
        else if (f.phase === 'nibble') { f.dip = 0.3 * Math.max(0, Math.sin(this.t * 14)); if (f.t <= 0) { f.phase = 'bite'; f.t = KINDS[f.s.kind].win; f.dip = 1; this.api.sfx('splash'); this.sp(f.bx, f.by, 8); this.flash = { txt: 'NÅ! TRYKK!', t: 0.8 }; } }
        else if (f.phase === 'bite' && f.t <= 0) { this.flash = { txt: 'FOR SEINT! FISKEN TOK AGNET', t: 1.6 }; this.api.sfx('bad'); this.scare(f.s); this.stopFish(); }
        else if (f.phase === 'reel') { f.dip = 0.6; f.bx += Math.sin(this.t * 18) * 1.5; }
      }
      if (this.state === 'row') {
        // ro av seg selv mot punktet man trykket på
        if (this.target) {
          const dx = this.target.x - this.x, dy = this.target.y - this.y, d = Math.hypot(dx, dy);
          if (d < 50) this.target = null;
          else {
            const want = Math.atan2(dx, -dy); let diff = want - this.a; while (diff > Math.PI) diff -= Math.PI * 2; while (diff < -Math.PI) diff += Math.PI * 2;
            this.autoT = (this.autoT || 0) - dt;
            if (this.autoT <= 0) { this.autoT = 0.42; this.stroke(Math.abs(diff) < 0.25 ? (this.lastAuto = 1 - (this.lastAuto || 0)) : diff > 0 ? 0 : 1); }
          }
        }
      }
      this.v *= Math.exp(-0.75 * dt); this.w *= Math.exp(-2.6 * dt); this.a += this.w * dt;
      const nx = this.x + Math.sin(this.a) * this.v * dt, ny = this.y - Math.cos(this.a) * this.v * dt;
      if (inLake(nx, ny, 50)) { this.x = nx; this.y = ny; }
      else if (this.v > 20) { this.v = -this.v * 0.3; this.api.sfx('chop'); this.flash = { txt: 'BONK! LAND I SIKTE', t: 1 }; this.target = null; }
      else this.v = 0;
      if (this.v > 40 && (!this.trail.length || Math.hypot(this.trail[this.trail.length - 1][0] - this.x, this.trail[this.trail.length - 1][1] - this.y) > 14)) this.trail.push([this.x - Math.sin(this.a) * 60, this.y + Math.cos(this.a) * 60, 0]);
      this.trail = this.trail.filter(p => (p[2] += dt) < 1.6);
      // flaskepost og gjester som skal over sjøen
      this.missions(dt);
      // kamera følger båten
      this.camX = Math.max(0, Math.min(WW - 1200, this.x - 600)); this.camY = Math.max(0, Math.min(WH - 800, this.y - 430));
    },
    boat(g) {
      const D = this.api.D;
      g.save(); g.translate(this.x, this.y); g.rotate(this.a);
      g.fillStyle = 'rgba(10,40,80,.3)'; g.beginPath(); g.ellipse(6, 10, 44, 82, 0, 0, 7); g.fill();
      // årer
      for (const side of [0, 1]) {
        const o = this.oar[side], sgn = side ? 1 : -1, sw = o > 0 ? Math.sin((0.45 - o) / 0.45 * Math.PI) * 0.6 : 0;
        g.save(); g.translate(sgn * 30, -4); g.rotate(sgn * (Math.PI / 2) + sgn * (sw - 0.15));
        g.fillStyle = '#7a5a34'; g.fillRect(-3, 0, 6, 86); D.rr(-9, 70, 18, 34, 6, '#c08a50', '#6b4422', 2);
        g.restore();
      }
      const hull = () => { g.beginPath(); g.moveTo(0, -84); g.quadraticCurveTo(38, -50, 36, 20); g.quadraticCurveTo(34, 66, 0, 72); g.quadraticCurveTo(-34, 66, -36, 20); g.quadraticCurveTo(-38, -50, 0, -84); g.closePath(); };
      const hg = g.createLinearGradient(-36, 0, 36, 0); hg.addColorStop(0, '#a5402c'); hg.addColorStop(.5, '#e0563f'); hg.addColorStop(1, '#8a3020');
      hull(); g.fillStyle = hg; g.fill(); g.lineWidth = 4; g.strokeStyle = '#1b1b2f'; g.stroke();
      g.save(); hull(); g.clip(); D.wood(-30, -76, 60, 144, '#c49a62', 'v', 15); g.restore();
      g.lineWidth = 7; g.strokeStyle = '#a5402c'; g.beginPath(); g.moveTo(0, -76); g.quadraticCurveTo(30, -46, 29, 20); g.quadraticCurveTo(27, 60, 0, 64); g.quadraticCurveTo(-27, 60, -29, 20); g.quadraticCurveTo(-30, -46, 0, -76); g.stroke();
      D.wood(-30, -30, 60, 14, '#8a5a30', 'h', 14); D.wood(-26, 36, 52, 12, '#8a5a30', 'h', 12);
      g.restore();
      D.boy(this.x - Math.sin(this.a) * 4, this.y + Math.cos(this.a) * 4, this.a, 0.95, this.api.shirt, this.oar[0] + this.oar[1] > 0 ? this.t * 10 : 0);
    },
    draw(g) {
      const D = this.api.D, t = this.t, cx = this.camX || 0, cy = this.camY || 0;
      if (this.splashQ) { for (const [x, y, n] of this.splashQ) this.api.fx.burst(x - cx, y - cy, { kind: 'splash', n, speed: 130, up: 110 }); this.splashQ = null; }
      g.save(); g.translate(-cx, -cy);
      // gress som fliser
      for (let tx = Math.floor(cx / 600) * 600; tx < cx + 1200; tx += 600) for (let ty = Math.floor(cy / 400) * 400; ty < cy + 800; ty += 400) D.grass(tx, ty, 600, 400, '#86c45e');
      // strand og vann
      g.save(); lakePath(g); g.lineWidth = 46; g.strokeStyle = '#d8c48e'; g.stroke(); g.lineWidth = 20; g.strokeStyle = '#c9b27a'; g.stroke(); g.restore();
      g.save(); lakePath(g); g.clip(); D.water(cx, cy, 1200, 800, { top: '#4f9fd6', bottom: '#2f78b8' });
      // dypere midt ute
      const dg = g.createRadialGradient(CX, CY, 80, CX, CY, RX); dg.addColorStop(0, 'rgba(10,40,90,.35)'); dg.addColorStop(1, 'rgba(10,40,90,0)'); g.fillStyle = dg; g.fillRect(cx, cy, 1200, 800);
      g.restore();
      // øyer
      for (const [ix, iy, ir] of ISLANDS) {
        if (ix + ir + 80 < cx || ix - ir - 80 > cx + 1200 || iy + ir + 80 < cy || iy - ir - 80 > cy + 800) continue;
        D.circ(ix, iy, ir + 20, '#d8c48e'); D.circ(ix + 4, iy + 6, ir, 'rgba(0,0,0,.15)'); D.circ(ix, iy, ir, '#7cb955');
        for (let k = 0; k < Math.floor(ir / 22); k++) { const an = k * 2.4; D.bush(ix + Math.cos(an) * ir * .45, iy + Math.sin(an) * ir * .45, 30 + (k % 3) * 8, k % 2 ? '#3f8a3a' : '#4f9a43'); }
      }
      // nøkkeroser
      for (const [px, py, pr, fl] of PADS) {
        if (px < cx - 40 || px > cx + 1240 || py < cy - 40 || py > cy + 840) continue;
        g.fillStyle = 'rgba(0,30,60,.25)'; g.beginPath(); g.ellipse(px + 3, py + 4, pr, pr * .85, 0, 0, 7); g.fill();
        g.fillStyle = '#4f9a43'; g.beginPath(); g.moveTo(px, py); g.arc(px, py, pr, 0.3, 6.0); g.closePath(); g.fill();
        if (fl) { for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? '#fff' : '#ffd7ea'; g.beginPath(); g.ellipse(px + Math.cos(k * 1.05) * 6, py + Math.sin(k * 1.05) * 6, 7, 3.5, k * 1.05, 0, 7); g.fill(); } D.circ(px, py, 3, '#ffcf2e'); }
      }
      // brygge
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(DOCK.x - 54, DOCK.y - 74, 112, 160);
      D.wood(DOCK.x - 60, DOCK.y - 80, 112, 160, '#a77a4a', 'h', 22); g.strokeStyle = '#4d3420'; g.lineWidth = 4; g.strokeRect(DOCK.x - 60, DOCK.y - 80, 112, 160);
      // fiskestimer
      for (const s of this.schools) {
        if (s.alpha <= 0.02 || s.x < cx - 100 || s.x > cx + 1300 || s.y < cy - 100 || s.y > cy + 900) continue;
        const K = KINDS[s.kind];
        for (let k = 0; k < s.n; k++) {
          const hd = Math.atan2(s.vy || 0.01, s.vx || 0.01), ox = ((k % 2) * 2 - 1) * 22 + Math.sin(s.ph * 2 + k) * 4, oy = (k - (s.n - 1) / 2) * 26;
          const fx = s.x + Math.cos(hd) * oy * 0.6 - Math.sin(hd) * ox, fy = s.y + Math.sin(hd) * oy * 0.6 + Math.cos(hd) * ox;
          g.save(); g.translate(fx, fy); g.rotate(hd + Math.PI / 2 + Math.sin(t * 6 + k) * 0.12); g.globalAlpha = s.alpha * 0.55;
          g.fillStyle = s.kind === 'gull' ? 'rgba(240,168,28,.85)' : s.kind === 'gjedde' ? 'rgba(40,60,20,.9)' : 'rgba(15,40,70,.8)';
          g.beginPath(); g.ellipse(0, 0, K.len / 5, K.len / 2, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(0, K.len / 2 - 4); g.lineTo(-9, K.len / 2 + 10 + Math.sin(t * 8 + k) * 3); g.lineTo(9, K.len / 2 + 10 - Math.sin(t * 8 + k) * 3); g.closePath(); g.fill();
          g.restore();
        }
        g.globalAlpha = s.alpha;
        for (let k = 0; k < 3; k++) { const bt = (t * 0.7 + k / 3 + s.ph) % 1; g.strokeStyle = `rgba(255,255,255,${0.7 * (1 - bt)})`; g.lineWidth = 2; g.beginPath(); g.arc(s.x + (k - 1) * 14, s.y - 6 - bt * 10, 3 + bt * 4, 0, 7); g.stroke(); }
        g.globalAlpha = 1;
      }
      // kjølvann
      for (const [px, py, pt] of this.trail) { g.strokeStyle = `rgba(255,255,255,${0.5 * (1 - pt / 1.6)})`; g.lineWidth = 3; g.beginPath(); g.ellipse(px, py, 10 + pt * 26, 4 + pt * 10, this.a, 0, 7); g.stroke(); }
      // mål når man har trykket på vannet
      if (this.target) { g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(this.target.x, this.target.y, 18 + Math.sin(t * 6) * 4, 0, 7); g.stroke(); }
      // flaskepost
      if (this.bottle) { const b = this.bottle, bob = Math.sin(t * 3) * 4; g.save(); g.translate(b.x, b.y + bob); g.rotate(0.5 + Math.sin(t * 2) * 0.15);
        g.strokeStyle = `rgba(255,255,255,${0.5 + Math.sin(t * 4) * 0.3})`; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 10, 40, 14, 0, 0, 7); g.stroke();
        D.rr(-12, -30, 24, 50, 8, 'rgba(120,200,140,.85)', '#121736', 3); D.rr(-6, -40, 12, 12, 3, '#a77a4a', '#121736', 2); D.rr(-7, -18, 14, 22, 2, '#fff6dc'); g.restore();
        D.label('FLASKEPOST', b.x, b.y - 60, 18, '#2f6fd6'); }
      // gjest som venter, og flagget den skal til
      if (this.guest && !this.guest.on) { MG.emo(g, '🧑', this.guest.x, this.guest.y - 10, 60); D.label('HENT MEG!', this.guest.x, this.guest.y - 60, 18, '#e0457b'); }
      if (this.guest && this.guest.on) { const q = this.guest.to; g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.arc(q.x, q.y, 60 + Math.sin(t * 5) * 6, 0, 7); g.stroke(); MG.emo(g, '🚩', q.x, q.y - 10, 60); }
      this.boat(g);
      if (this.guest && this.guest.on) MG.emo(g, '🧑', this.x - Math.sin(this.a) * 40, this.y + Math.cos(this.a) * 40, 44);
      // snøre og dupp
      if (this.fishing) {
        const f = this.fishing, tx = this.x + Math.cos(this.a) * 46, ty = this.y + Math.sin(this.a) * 46;
        g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo((tx + f.bx) / 2, (ty + f.by) / 2 + 20, f.bx, f.by); g.stroke();
        if (f.dip < 0.95) { const br = 10 * (1 - f.dip * 0.5); g.strokeStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(f.bx, f.by + 6, 18 + Math.sin(t * 4) * 2, 6, 0, 0, 7); g.stroke(); D.circ(f.bx, f.by + f.dip * 6, br, '#ff3d3d', '#fff', 3); }
        else { g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.ellipse(f.bx, f.by + 4, 16 + Math.sin(t * 20) * 3, 6, 0, 0, 7); g.stroke(); }
      }
      g.restore();
      D.vignette(.22);
      // minikart
      const mx = 1000, my = 170, ms = 180 / WW;
      D.rr(mx - 8, my - 8, 196, WH * ms + 16, 14, 'rgba(18,23,54,.7)');
      g.save(); g.translate(mx, my); g.scale(ms, ms); lakePath(g); g.fillStyle = '#4f9fd6'; g.fill();
      for (const [ix, iy, ir] of ISLANDS) { g.fillStyle = '#7cb955'; g.beginPath(); g.arc(ix, iy, ir, 0, 7); g.fill(); }
      for (const s of this.schools) if (s.alpha > 0.5) { g.fillStyle = s.kind === 'gull' ? '#ffcf2e' : s.kind === 'gjedde' ? '#e0453a' : '#121736'; g.beginPath(); g.arc(s.x, s.y, s.kind === 'gjedde' ? 55 : 40, 0, 7); g.fill(); }
      if (this.bottle) { g.fillStyle = '#7ee081'; g.beginPath(); g.arc(this.bottle.x, this.bottle.y, 50, 0, 7); g.fill(); }
      if (this.guest) { const q = this.guest.on ? this.guest.to : this.guest; g.fillStyle = '#fff'; g.beginPath(); g.arc(q.x, q.y, 55, 0, 7); g.fill(); }
      g.fillStyle = '#e0457b'; g.beginPath(); g.arc(this.x, this.y, 60, 0, 7); g.fill(); g.restore();
      // topplinje
      const sum = this.caught.reduce((s, k) => s + KINDS[k].value, 0);
      D.rr(20, 20, 300, 56, 28, 'rgba(18,23,54,.85)'); D.text(`🐟 ${this.caught.length}   ${sum + (this.extra || 0)} KR`, 170, 49, 26, '#fff');
      const B = this.btns();
      if (this.state !== 'intro' && this.state !== 'done') { D.rr(B.done.x, B.done.y + 5, B.done.w, B.done.h, 30, '#3b8ec2'); D.rr(B.done.x, B.done.y, B.done.w, B.done.h, 30, '#8fd3ff'); D.text('FERDIG ⚓', B.done.x + B.done.w / 2, B.done.y + 31, 24, '#08324d'); }
      // åreknapper og fiskeknapp
      if (this.state === 'row') {
        for (const [b, txt] of [[B.l, '⬅ VENSTRE ÅRE'], [B.r, 'HØYRE ÅRE ➡']]) { D.rr(b.x, b.y + 7, b.w, b.h, 30, '#a07c1c'); D.rr(b.x, b.y, b.w, b.h, 30, '#ffcf2e', '#121736', 4); D.gloss(b.x + 4, b.y + 4, b.w - 8, b.h - 8, 26, .5); D.text(txt, b.x + b.w / 2, b.y + b.h / 2, 26, '#121736'); }
        const n = this.near();
        if (n) { const b = B.fish, pu = 1 + Math.sin(t * 6) * 0.04; g.save(); g.translate(b.x + b.w / 2, b.y + b.h / 2); g.scale(pu, pu); D.rr(-b.w / 2, -b.h / 2 + 7, b.w, b.h, 30, '#3e9a41'); D.rr(-b.w / 2, -b.h / 2, b.w, b.h, 30, '#7ee081', '#121736', 4); D.text('🎣 FISK!', 0, 0, 36, '#0d3310'); g.restore(); }
        else if (this.t < 10 || !this.caught.length) D.label('SE ETTER FISK I VANNET 🐟', 600, 140, 26);
      }
      if (this.state === 'fish') { const b = B.fish; D.rr(b.x - 120, b.y, b.w + 240, b.h, 30, this.fishing && this.fishing.phase === 'bite' ? '#e0457b' : '#7ee081', '#121736', 4); D.text(this.fishing && this.fishing.phase === 'reel' ? 'TRYKK FORT! 🎣' : 'TRYKK NÅR DUPPEN GÅR UNDER', 600, b.y + b.h / 2, 28, '#121736'); }
      if (this.shown) {
        const K = KINDS[this.shown.kind];
        g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.roundRect(388, 240, 440, 200, 30); g.fill(); D.rr(380, 230, 440, 200, 30, '#fff', '#ffcf2e', 6);
        g.save(); g.translate(600, 300); const L = K.len * 1.6; const bg = g.createLinearGradient(0, -L / 4, 0, L / 4); bg.addColorStop(0, D.shadeCol(K.col, -0.3)); bg.addColorStop(1, '#f3efe0');
        g.fillStyle = bg; g.strokeStyle = '#121736'; g.lineWidth = 3; g.beginPath(); g.ellipse(0, 0, L / 2, L / 4.2, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-L / 2 + 4, 0); g.lineTo(-L / 2 - 18, -14); g.lineTo(-L / 2 - 18, 14); g.closePath(); g.fill(); g.stroke(); D.circ(L / 2 - 10, -3, 4, '#121736'); g.restore();
        D.text(K.name, 600, 360, 40); D.text(`${K.value} KR`, 600, 404, 30, '#b5523b');
      }
      if (this.flash) D.label(this.flash.txt, 600, 200, 30, '#e0457b');
    }
  };
})();
