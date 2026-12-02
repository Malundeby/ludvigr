// Sledeturen (julespillet, Bjørnstad): Nils låner en slede og kjører ned fjellsida til Maihaugen.
// Man ser fra sleden, over ryggen på to reinsdyr. Styr unna trær, snømenn og steiner, og hopp over kløftene.
// Steiner kan også hoppes over. Samle gaver underveis. Turen tar omtrent 60 sekunder hvis man ikke kræsjer.
// Man kan kræsje tre ganger: sleden starter igjen der man kræsjet. Fjerde kræsj avslutter turen.
// Poeng: antall gaver (flest er best). Spillet blir litt raskere og tettere for hver stjerne.
(() => {
  const HOR = 250, F = 720, CAMH = 2.4, SLOPE = 0.13, SEG = 2, HW = 4.2, PZ = 7;
  const JT = 0.9, JH = 1.7, LANES = [-0.62, 0, 0.62];
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const lett = () => document.body.classList.contains('lett');
  // høyde og sving langs løypa (meter). Høyden går alltid nedover, med små kuler.
  const elev = z => -SLOPE * z + 1.6 * Math.sin(z / 38) + 0.8 * Math.sin(z / 17 + 2);
  const cx = z => 9 * Math.sin(z / 70) + 5 * Math.sin(z / 29 + 1);
  const GIFT = [['#e0453a', '#ffcf2e'], ['#2f6fd6', '#fff'], ['#3e9a41', '#e0453a'], ['#8e4fd6', '#ffcf2e'], ['#ffcf2e', '#e0453a']];

  MG.games.sledetur = {
    snow: true, title: 'Sledeturen', noAutoFx: true,
    init(api) {
      const lv = this.lvl = api.level();
      this.V = [20, 21.5, 23, 24.5][lv];
      this.LEN = Math.round(this.V * 59.4);
      this.t = 0; this.state = 'intro'; this.camZ = 0; this.speed = 0; this.px = 0; this.vx = 0;
      this.jumpT = -1; this.jumpH = 0; this.gifts = 0; this.crashes = 0; this.time = 0; this.inv = 0; this.ct = 0;
      this.flash = null; this.shake = 0; this.white = 0; this.keys = {}; this.ptr = {}; this.hintHole = 0;
      this.build();
      api.dialog(`<div class="row2 sayrow"><h3>SLEDETUREN 🛷</h3></div><p>SLEDEN TIL JULENISSEN ER KNUST, SÅ NILS LÅNER EN SLEDE PÅ TOPPEN AV FJELLET.<br>KJØR NED TIL MAIHAUGEN OG SAMLE GAVER! 🎁<br>◀ ▶ STYR UNNA TRÆR, SNØMENN OG STEINER.<br>⬆ HOPP OVER KLØFTENE. STEINER KAN DU OGSÅ HOPPE OVER.<br>DU KAN KRÆSJE TRE GANGER ❤️❤️❤️</p>`,
        [['START', 1]], { sayText: 'Sledeturen! Sleden til julenissen er knust, så Nils låner en slede på toppen av fjellet. Kjør ned til Maihaugen og samle gaver. Styr unna trær, snømenn og steiner. Hopp over kløftene. Steiner kan du også hoppe over. Du kan kræsje tre ganger.' })
        .then(() => { this.state = 'go'; this.goT = 1.2; this.api.sfx('bells'); this.api.say('Hei hå, nå kjører vi!'); });
    },
    // løypa: hindringer, kløfter, gaver og pynt langs kanten
    build() {
      const lv = this.lvl, L = this.LEN, sp = [30, 27, 24, 21][lv];
      this.obs = []; this.holes = []; this.gs = []; this.deco = [];
      let lastHole = true;
      for (let z = 75; z < L - 90; z += rnd(sp * 0.8, sp * 1.2)) {
        const r = Math.random();
        if (r < 0.24 && !lastHole) {
          const hz = Math.round(z / SEG) * SEG, hl = 6 + 2 * lv;
          this.holes.push({ z: hz, L: hl });
          this.gs.push({ z: hz + hl / 2, x: pick(LANES), air: true });
          for (const s of [-1, 1]) this.deco.push({ z: hz - 5, x: s * 1.22, k: 'flagg' });
          lastHole = true; continue;
        }
        lastHole = false;
        if (r < 0.4) {
          // steiner som kan hoppes over
          const ls = LANES.slice().sort(() => Math.random() - 0.5), n = lv >= 2 && Math.random() < 0.5 ? 2 : 1;
          for (let i = 0; i < n; i++) this.obs.push({ z, x: ls[i], k: 'stein' });
          this.gs.push({ z, x: ls[n], air: false });
          continue;
        }
        const ls = LANES.slice().sort(() => Math.random() - 0.5), n = lv >= 1 && Math.random() < 0.45 ? 2 : 1;
        for (let i = 0; i < n; i++) this.obs.push({ z, x: ls[i] + rnd(-0.05, 0.05), k: Math.random() < 0.6 ? 'gran' : 'snomann' });
        const free = ls[n];
        if (Math.random() < 0.4) for (let k = 0; k < 3; k++) this.gs.push({ z: z - 9 + k * 3.5, x: free, air: false });
        else this.gs.push({ z, x: free, air: false });
      }
      for (const g of this.gs) g.c = pick(GIFT);
      // pynt: graner, brøytestikker og steiner langs løypa
      for (let z = 4; z < L + 200; z += rnd(5, 9)) { const s = Math.random() < 0.5 ? -1 : 1; this.deco.push({ z, x: s * rnd(1.55, 4.5), k: Math.random() < 0.85 ? 'tre' : 'stein', s: rnd(0.8, 1.35) }); }
      for (let z = 10; z < L + 200; z += 16) for (const s of [-1, 1]) this.deco.push({ z, x: s * 1.18, k: 'stikk' });
      this.deco.push({ z: L, x: 0, k: 'maal' });
      this.total = this.gs.length;
    },
    // --- styring ---
    down(x, y, id) {
      if (this.state === 'intro') return;
      const p = this.ptr[id] = { x, y, sy: y, dir: 0, jumped: false };
      if (y > 420) { if (x < 200) p.dir = -1; else if (x < 420) p.dir = 1; else if (x > 860) { this.jump(); p.jumped = true; } }
    },
    move(x, y, id) { const p = this.ptr[id]; if (!p) return; if (!p.jumped && p.sy - y > 60) { this.jump(); p.jumped = true; } if (p.dir) p.dir = y > 380 ? (x < 200 ? -1 : x < 460 ? 1 : 0) : 0; },
    up(x, y, id) { delete this.ptr[id]; },
    key(k, d) { k = k.toLowerCase(); this.keys[k] = d; if (d && (k === ' ' || k === 'arrowup' || k === 'w')) this.jump(); },
    jump() { if (this.state !== 'drive' || this.jumpT >= 0) return; this.jumpT = 0; this.api.sfx('whoosh'); },
    steer() {
      if (this.keys['arrowleft'] || this.keys['a']) return -1; if (this.keys['arrowright'] || this.keys['d']) return 1;
      let s = 0; for (const id in this.ptr) s += this.ptr[id].dir; return Math.max(-1, Math.min(1, s));
    },
    // --- oppdatering ---
    update(dt) {
      if (this.state === 'intro') return;
      this.t += dt;
      if (this.flash) { this.flash.t -= dt; if (this.flash.t <= 0) this.flash = null; }
      if (this.shake > 0) this.shake -= dt;
      if (this.white > 0) this.white = Math.max(0, this.white - dt * 1.5);
      if (this.state === 'go') { this.goT -= dt; if (this.goT <= 0) this.state = 'drive'; }
      if (this.state === 'crash') { this.ct += dt; if (this.ct >= 1.7) this.respawn(); return; }
      if (this.state === 'done') { this.speed *= 1 - dt * 2.5; this.camZ += this.speed * dt; this.ct += dt; return; }
      if (this.state !== 'drive') return;
      this.time += dt;
      if (this.inv > 0) this.inv -= dt;
      // hopp
      if (this.jumpT >= 0) {
        this.jumpT += dt; const u = this.jumpT / JT;
        if (u >= 1) { this.jumpT = -1; this.jumpH = 0; this.api.sfx('pop'); this.puff(10); } else this.jumpH = 4 * JH * u * (1 - u);
      }
      // fart: litt saktere i snøkanten
      const edge = Math.abs(this.px) > 1;
      const target = this.V * (edge ? 0.75 : 1);
      this.speed += (target - this.speed) * Math.min(1, dt * 1.8);
      // styring, med litt drag utover i svingene
      const pz = this.camZ + PZ, dd = cx(pz + 1) - 2 * cx(pz) + cx(pz - 1);
      const tvx = this.steer() * 1.7;
      this.vx += (tvx - this.vx) * Math.min(1, dt * 8);
      this.px += (this.vx - dd * this.speed * this.speed * 0.08) * dt;
      this.px = Math.max(-1.15, Math.min(1.15, this.px));
      if (edge && this.jumpH < 0.1 && Math.random() < 0.4) this.puff(1);
      const z0 = pz;
      this.camZ += this.speed * dt;
      const z1 = this.camZ + PZ;
      // gaver
      for (const g of this.gs) {
        if (g.got || g.z <= z0 - 0.01 || g.z > z1) continue;
        if (Math.abs(g.x - this.px) < 0.42 && (g.air ? this.jumpH > 0.7 : this.jumpH < 1.4)) {
          g.got = true; this.gifts++; this.api.sfx('coin');
          const p = this.teamPos(); this.api.fx.float(p.x + (g.x - this.px) * 180, p.y - 150, '+1 🎁', '#ffcf2e'); this.api.fx.burst(p.x + (g.x - this.px) * 180, p.y - 120, { kind: 'star', n: 6, speed: 160 });
        }
      }
      // hindringer
      if (this.inv <= 0) {
        for (const o of this.obs) {
          if (o.hit || o.z <= z0 - 0.01 || o.z > z1) continue;
          const w = o.k === 'gran' ? 0.4 : o.k === 'stein' ? 0.34 : 0.32, h = o.k === 'stein' ? 0.8 : 9;
          if (Math.abs(o.x - this.px) < w && this.jumpH < h) { o.hit = true; this.crash(o.z, o.k); return; }
        }
        if (this.jumpH < 0.05) for (const h of this.holes) if (z1 > h.z + 0.8 && z1 < h.z + h.L - 0.8) { this.crash(h.z + h.L + 1, 'hull'); return; }
      }
      // hint før kløftene på det letteste nivået
      this.hintHole = 0;
      if (this.lvl === 0) for (const h of this.holes) { const d = h.z - z1; if (d > 0 && d < this.speed * 1.3) this.hintHole = 1; }
      if (z1 >= this.LEN) this.arrive();
    },
    teamPos() {
      const camY = elev(this.camZ) + CAMH;
      return { x: 600 + this.vx * 25, y: Math.max(470, Math.min(640, HOR - (elev(this.camZ + PZ) - camY) * F / PZ)) };
    },
    puff(n) { const p = this.teamPos(); for (const s of [-1, 1]) this.api.fx.burst(p.x + s * 230, 780, { kind: 'puff', n, speed: 120, dir: -Math.PI / 2 - s * 0.5, colors: ['rgba(255,255,255,.85)'], life: .6, size: .8 }); },
    crash(zBack, kind) {
      const a = this.api;
      this.state = 'crash'; this.ct = 0; this.crashKind = kind; this.crashes++; this.backZ = zBack; this.speed = 0; this.jumpT = -1; this.jumpH = 0;
      this.shake = 0.5; a.sfx('crash');
      const p = this.teamPos();
      a.fx.burst(p.x, p.y - 60, { kind: 'puff', n: 16, speed: 320, colors: ['rgba(255,255,255,.95)', 'rgba(220,235,250,.9)'], life: 1, size: 1.4 });
      const lost = Math.min(3, this.gifts); this.gifts -= lost;
      if (lost) { a.fx.burst(p.x, p.y - 100, { kind: 'confetti', n: 12, speed: 380, up: 300, colors: ['#e0453a', '#ffcf2e', '#2f6fd6', '#3e9a41'] }); a.fx.float(p.x, p.y - 190, `−${lost} 🎁`, '#ff7a6b'); }
      this.flash = { txt: kind === 'hull' ? 'PLUMP! NED I KLØFTA!' : 'KRÆSJ!', t: 1.5 };
      const left = 3 - this.crashes;
      a.say(left >= 0 ? (kind === 'hull' ? 'Plump! Husk å hoppe over kløftene.' : 'Kræsj!') + (left > 0 ? ` Du kan kræsje ${left === 1 ? 'én gang' : left + ' ganger'} til.` : ' Nå må du kjøre helt uten å kræsje!') : 'Å nei, sleden tålte ikke mer.');
    },
    respawn() {
      if (this.crashes > 3) { this.state = 'done'; this.end(false); return; }
      this.camZ = this.backZ - PZ; this.speed = 0; this.state = 'go'; this.goT = 0.6; this.inv = 1.6; this.white = 1; this.vx = 0;
      this.api.sfx('bells');
    },
    arrive() { this.state = 'done'; this.ct = 0; this.api.sfx('fanfare'); this.flash = { txt: 'FRAMME PÅ MAIHAUGEN! 🎉', t: 3 }; this.api.say('Framme på Maihaugen!'); setTimeout(() => { if (!this.dead) this.end(true); }, 1500); },
    end(ok) {
      if (this.ended) return; this.ended = true;
      const n = this.gifts, c = this.crashes, coins = n + (ok ? 5 : 0);
      const stars = !ok ? 1 : c === 0 ? 3 : c <= 2 ? 2 : 1;
      const tid = Math.round(this.time);
      this.api.finish({ stars, coins, score: n,
        text: (ok ? `DU KOM HELT NED PÅ ${tid} SEKUNDER${c ? ` OG KRÆSJET ${c} ${c === 1 ? 'GANG' : 'GANGER'}` : ' UTEN Å KRÆSJE'}.` : 'SLEDEN TÅLTE IKKE FLERE KRÆSJ.') + `<br>🎁 DU SAMLET ${n} ${n === 1 ? 'GAVE' : 'GAVER'}.` + (ok ? '<br>+5 KR FOR Å KOMME FRAM!' : '') + `<br>DU TJENTE ${coins} KR.`,
        sayText: (ok ? `Du kom helt ned på ${tid} sekunder.` : 'Sleden tålte ikke flere kræsj.') + ` Du samlet ${n} gaver og tjente ${coins} kroner.` });
    },
    // --- tegning ---
    bg() {
      const D = this.api.D;
      return D.tex('sledetur-bg', 1800, 420, (c, W, H, R) => {
        const sk = c.createLinearGradient(0, 0, 0, HOR + 10); sk.addColorStop(0, '#2b4f9a'); sk.addColorStop(.6, '#7fa6dc'); sk.addColorStop(1, '#f6c9b8');
        c.fillStyle = sk; c.fillRect(0, 0, W, HOR + 10);
        c.fillStyle = 'rgba(255,240,200,.85)'; c.beginPath(); c.arc(1250, HOR - 40, 34, 0, 7); c.fill();
        c.fillStyle = 'rgba(255,230,190,.25)'; c.beginPath(); c.arc(1250, HOR - 40, 70, 0, 7); c.fill();
        // fjell langt borte, med snø på toppene (går i ring)
        const range = (base, amp, col, n, snow) => {
          const pts = []; for (let i = 0; i <= n; i++) pts.push([i * W / n, base - amp * (0.4 + R() * 0.6)]); pts[n][1] = pts[0][1];
          c.fillStyle = col; c.beginPath(); c.moveTo(0, H); for (const [x, y] of pts) c.lineTo(x, y); c.lineTo(W, H); c.fill();
          if (snow) { c.fillStyle = 'rgba(255,255,255,.9)'; for (const [x, y] of pts) { c.beginPath(); c.moveTo(x, y); c.lineTo(x - 22, y + 24); c.lineTo(x - 8, y + 18); c.lineTo(x, y + 28); c.lineTo(x + 10, y + 18); c.lineTo(x + 22, y + 24); c.fill(); } }
        };
        range(HOR + 4, 120, '#9fb3d6', 14, true);
        range(HOR + 8, 70, '#7f97c4', 22, true);
        // dalen langt der nede, med Mjøsa og lys fra husene
        const dg = c.createLinearGradient(0, HOR, 0, H); dg.addColorStop(0, '#b9c9e6'); dg.addColorStop(1, '#dfe8f6');
        c.fillStyle = dg; c.fillRect(0, HOR + 6, W, H - HOR);
        c.fillStyle = 'rgba(120,150,200,.55)'; c.beginPath(); c.ellipse(500, HOR + 40, 420, 14, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(1400, HOR + 52, 300, 10, 0, 0, 7); c.fill();
        for (let i = 0; i < 90; i++) { c.fillStyle = R() < .5 ? 'rgba(255,214,120,.95)' : 'rgba(255,240,200,.8)'; c.fillRect(R() * W, HOR + 24 + R() * 80, 3, 3); }
        for (let i = 0; i < 70; i++) { const x = R() * W, y = HOR + 14 + R() * 90; c.fillStyle = 'rgba(60,90,80,.45)'; c.beginPath(); c.moveTo(x, y - 9); c.lineTo(x - 4, y + 2); c.lineTo(x + 4, y + 2); c.fill(); }
      });
    },
    granTex() {
      return this.api.D.tex('sledetur-gran', 120, 170, (c, W, H, R) => {
        c.fillStyle = '#5a3a22'; c.fillRect(54, 140, 12, 30);
        for (let i = 0; i < 4; i++) {
          const yy = 22 + i * 32, ww = 18 + i * 13;
          c.fillStyle = i % 2 ? '#24583a' : '#2c6a44'; c.beginPath(); c.moveTo(60, yy - 26); c.lineTo(60 - ww, yy + 30); c.quadraticCurveTo(60, yy + 38, 60 + ww, yy + 30); c.fill();
          c.fillStyle = '#f4f8ff'; c.beginPath(); c.moveTo(60, yy - 24); c.lineTo(60 - ww * .8, yy + 22); c.quadraticCurveTo(60 - ww * .3, yy + 14, 60, yy + 20); c.quadraticCurveTo(60 + ww * .3, yy + 12, 60 + ww * .75, yy + 22); c.closePath(); c.fill();
        }
      });
    },
    sprite(g, o, x, y, s) {
      const D = this.api.D;
      if (o.k === 'tre' || o.k === 'gran') { const h = (o.k === 'gran' ? 4.2 : 4.6 * o.s) * s, w = h * 120 / 170; if (h < 2) return; g.drawImage(this.granTex(), x - w / 2, y - h * 0.97, w, h); return; }
      if (o.k === 'stein') {
        const w = (o.s ? 1.6 * o.s : 1.5) * s, h = 0.85 * s; if (w < 2) return;
        g.fillStyle = 'rgba(40,60,100,.18)'; g.beginPath(); g.ellipse(x, y, w * .6, h * .18, 0, 0, 7); g.fill();
        g.fillStyle = '#7d8590'; g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(x - w * .45, y - h, x, y - h); g.quadraticCurveTo(x + w * .45, y - h, x + w / 2, y); g.closePath(); g.fill();
        g.fillStyle = '#f4f8ff'; g.beginPath(); g.moveTo(x - w * .38, y - h * .55); g.quadraticCurveTo(x - w * .3, y - h * 1.08, x, y - h * 1.05); g.quadraticCurveTo(x + w * .3, y - h * 1.08, x + w * .36, y - h * .6); g.quadraticCurveTo(x, y - h * .72, x - w * .38, y - h * .55); g.fill();
        return;
      }
      if (o.k === 'snomann') {
        const r = 0.42 * s; if (r < 1.5) return;
        g.fillStyle = 'rgba(40,60,100,.18)'; g.beginPath(); g.ellipse(x, y, r * 1.4, r * .35, 0, 0, 7); g.fill();
        D.circ(x, y - r, r, '#fbfdff', '#9fb3d6', Math.max(1, s * .04));
        D.circ(x, y - r * 2.55, r * .72, '#fbfdff', '#9fb3d6', Math.max(1, s * .04));
        D.circ(x, y - r * 3.65, r * .5, '#fbfdff', '#9fb3d6', Math.max(1, s * .04));
        g.fillStyle = '#121736'; g.fillRect(x - r * .5, y - r * 4.35, r, r * .12); g.fillRect(x - r * .32, y - r * 4.95, r * .64, r * .62);
        g.fillStyle = '#e0453a'; g.fillRect(x - r * .32, y - r * 4.46, r * .64, r * .12);
        g.fillStyle = '#121736'; for (const dx of [-.18, .18]) { g.beginPath(); g.arc(x + dx * r, y - r * 3.75, r * .07, 0, 7); g.fill(); }
        g.fillStyle = '#ff8a1e'; g.beginPath(); g.moveTo(x, y - r * 3.62); g.lineTo(x + r * .45, y - r * 3.55); g.lineTo(x, y - r * 3.5); g.fill();
        g.fillStyle = '#e0453a'; g.fillRect(x - r * .62, y - r * 3.25, r * 1.24, r * .22);
        return;
      }
      if (o.k === 'stikk' || o.k === 'flagg') {
        const h = 1.6 * s, w = Math.max(1, .09 * s); if (h < 3) return;
        g.fillStyle = o.k === 'flagg' ? '#ff8a1e' : '#e0453a'; g.fillRect(x - w / 2, y - h, w, h);
        if (o.k === 'stikk') { g.fillStyle = '#fff'; for (let i = 0; i < 3; i++) g.fillRect(x - w / 2, y - h + h * (0.15 + i * .3), w, h * .12); }
        else { g.fillStyle = '#ff8a1e'; g.beginPath(); g.moveTo(x + w / 2, y - h); g.lineTo(x + w / 2 + .7 * s * Math.sign(-o.x || 1), y - h * .85); g.lineTo(x + w / 2, y - h * .7); g.fill(); if (s > 30) D.text('⬆', x, y - h - .4 * s, Math.min(60, .6 * s), '#ff8a1e'); }
        return;
      }
      if (o.k === 'gave') {
        const w = 0.75 * s; if (w < 2) return;
        const by = y - (o.air ? 1.5 * s + Math.sin(this.t * 4) * .1 * s : 0);
        if (o.air) { g.fillStyle = 'rgba(255,240,150,.35)'; g.beginPath(); g.arc(x, by - w / 2, w, 0, 7); g.fill(); }
        g.fillStyle = o.c[0]; g.fillRect(x - w / 2, by - w, w, w);
        g.fillStyle = o.c[1]; g.fillRect(x - w * .09, by - w, w * .18, w); g.fillRect(x - w / 2, by - w * .6, w, w * .16);
        g.strokeStyle = o.c[1]; g.lineWidth = Math.max(1, w * .1); g.beginPath(); g.ellipse(x - w * .17, by - w * 1.08, w * .17, w * .1, -.4, 0, 7); g.ellipse(x + w * .17, by - w * 1.08, w * .17, w * .1, .4, 0, 7); g.stroke();
        return;
      }
      if (o.k === 'maal') {
        const w = HW * 1.15 * s, h = 3.6 * s;
        g.fillStyle = '#7a4a2a'; g.fillRect(x - w - .1 * s, y - h, .2 * s, h); g.fillRect(x + w - .1 * s, y - h, .2 * s, h);
        g.fillStyle = '#e0453a'; g.fillRect(x - w, y - h, w * 2, .9 * s);
        if (s > 6) D.text('MAIHAUGEN · MÅL', x, y - h + .45 * s, Math.min(80, .6 * s), '#fff');
      }
    },
    draw(g) {
      const D = this.api.D, lt = lett();
      const N = lt ? 80 : 115;
      const camZ = this.camZ, pz = camZ + PZ, camJ = this.jumpH * 0.6 - (this.state === 'crash' && this.crashKind === 'hull' ? Math.min(1, this.ct) * 2.5 : 0);
      const camX = cx(pz) + this.px * HW, camY = elev(camZ) + CAMH + camJ;
      g.save();
      if (this.shake > 0) g.translate(rnd(-8, 8), rnd(-6, 6));
      // himmel, fjell og dal (flytter seg litt i svingene)
      const dir = (cx(pz + 6) - cx(pz - 6)) / 12, bg = this.bg();
      let ox = (-dir * 700 - camX * 4) % 1800; if (ox > 0) ox -= 1800;
      const by = -(camJ * 6);
      g.drawImage(bg, ox, by, 1800, 420); g.drawImage(bg, ox + 1800, by, 1800, 420);
      g.fillStyle = '#dfe8f6'; g.fillRect(0, by + 420, 1200, 800);
      // løypa, fra langt borte og nærmere
      const i0 = Math.floor(camZ / SEG), P = [];
      for (let k = 0; k <= N; k++) {
        const z = (i0 + k + 2) * SEG, dz = z - camZ, s = F / dz;
        P.push({ z, s, x: 600 + (cx(z) - camX) * s, y: HOR - (elev(z) - camY) * s, w: HW * s });
      }
      // sprites i hvert segment
      const bucket = Array.from({ length: N + 1 }, () => []);
      const zMin = P[0].z - SEG, add = (o, z, ox2) => { const k = Math.floor((z - zMin) / SEG); if (k >= 1 && k <= N && z - camZ > 1) bucket[k].push({ o, z, ox: ox2 }); };
      for (const o of this.deco) if (o.z > zMin && o.z < P[N].z) add(o, o.z, o.x);
      for (const o of this.obs) if (o.z > zMin && o.z < P[N].z) add(o, o.z, o.x);
      for (const o of this.gs) if (!o.got && o.z > zMin && o.z < P[N].z) add({ k: 'gave', air: o.air, c: o.c }, o.z, o.x);
      const hole = z => { for (const h of this.holes) if (z > h.z && z <= h.z + h.L) return h; return null; };
      for (let k = N; k >= 1; k--) {
        const a = P[k - 1], b = P[k];
        if (b.y >= a.y - 0.01) { /* bakside av en kul: tegnes ikke */ }
        else {
          const alt = Math.floor(b.z / (SEG * 3)) % 2, ho = hole(b.z);
          const y1 = Math.min(800, a.y), y2 = b.y;
          if (ho) {
            // kløft over hele bredden
            g.fillStyle = k % 2 ? '#1d2b4a' : '#22335a'; g.fillRect(0, y2, 1200, y1 - y2 + 1);
            if (Math.abs(b.z - ho.z - SEG) < 0.01 || Math.abs(b.z - ho.z - ho.L) < 0.01) { g.fillStyle = '#bfe0ff'; g.fillRect(0, y2 - Math.max(1, b.s * .12), 1200, Math.max(2, b.s * .15)); }
          } else {
            g.fillStyle = alt ? '#f1f6fc' : '#e6eef8'; g.fillRect(0, y2, 1200, y1 - y2 + 1);
            const quad = (o1, o2, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(a.x + o1 * a.w, a.y); g.lineTo(a.x + o2 * a.w, a.y); g.lineTo(b.x + o2 * b.w, b.y); g.lineTo(b.x + o1 * b.w, b.y); g.closePath(); g.fill(); };
            quad(-1.12, 1.12, alt ? '#c8d6ea' : '#d3e0f0');
            quad(-1, 1, alt ? '#dbe5f2' : '#e2eaf5');
            if (!lt) for (const t of [-0.5, -0.38, 0.38, 0.5]) quad(t - 0.025, t + 0.025, 'rgba(150,170,205,.45)');
          }
        }
        const items = bucket[k]; if (!items.length) continue;
        items.sort((p, q) => q.z - p.z);
        for (const it of items) {
          const dz = it.z - camZ, s = F / dz;
          const x = 600 + (cx(it.z) + it.ox * HW - camX) * s, y = HOR - (elev(it.z) - camY) * s;
          if (x < -400 || x > 1600) continue;
          this.sprite(g, it.o, x, y, s);
        }
      }
      // skygge på bakken under spannet når man hopper
      const tp = this.teamPos();
      const groundY = HOR - (elev(pz) - camY) * F / PZ;
      if (this.jumpH > 0.05) { g.fillStyle = 'rgba(30,50,90,.22)'; g.beginPath(); g.ellipse(tp.x, Math.min(790, groundY), 230, 26, 0, 0, 7); g.fill(); }
      this.drawTeam(g, tp);
      g.restore();
      if (this.white > 0) { g.fillStyle = `rgba(255,255,255,${this.white})`; g.fillRect(0, 0, 1200, 800); }
      this.hud(g);
    },
    // to reinsdyr sett bakfra, tømmene og fronten på sleden
    drawTeam(g, tp) {
      const D = this.api.D, st = this.state, lift = this.jumpH * 0.4 * F / PZ;
      let tx = tp.x, ty = tp.y - lift, rot = this.vx * 0.05, fall = 0;
      if (st === 'crash') {
        const k = Math.min(1, this.ct / 0.6);
        if (this.crashKind === 'hull') fall = k * 520; else { rot += Math.sin(this.ct * 14) * 0.25 * (1 - Math.min(1, this.ct / 1.4)); ty += k * 30; }
      }
      const blink = this.inv > 0 && Math.floor(this.t * 10) % 2 === 0;
      const run = st === 'drive' || st === 'go' || st === 'done', ph = this.t * (6 + this.speed * 0.35);
      g.save(); if (blink) g.globalAlpha = 0.45;
      g.save(); g.translate(tx, ty + fall); g.rotate(rot); g.scale(1.3, 1.3);
      // draget fra reinsdyrene til sleden
      g.strokeStyle = '#5a3418'; g.lineWidth = 4;
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 118, -70); g.quadraticCurveTo(s * 150, 40, s * 175, 200); g.stroke(); }
      for (const s of [-1, 1]) this.deer(g, s * 78, 0, run ? ph + (s > 0 ? 1.4 : 0) : 0, s);
      g.restore();
      // sleden (følger kameraet, løfter seg litt i hoppet)
      const sy = 800 - this.jumpH * 0.15 * F / PZ + (st === 'crash' && this.crashKind !== 'hull' ? Math.sin(this.ct * 20) * 6 : 0);
      g.save(); g.translate(600, sy); g.rotate(rot * 0.4);
      // meier som krøller seg opp på sidene
      g.strokeStyle = '#ffcf2e'; g.lineWidth = 12; g.lineCap = 'round';
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(s * 300, 10); g.quadraticCurveTo(s * 330, -120, s * 270, -150); g.quadraticCurveTo(s * 230, -160, s * 240, -120); g.stroke(); }
      const sg = g.createLinearGradient(0, -110, 0, 0); sg.addColorStop(0, '#e0453a'); sg.addColorStop(1, '#8e1f18');
      g.fillStyle = sg; g.beginPath(); g.moveTo(-290, 10); g.quadraticCurveTo(-280, -95, -200, -105); g.quadraticCurveTo(0, -122, 200, -105); g.quadraticCurveTo(280, -95, 290, 10); g.closePath(); g.fill();
      g.strokeStyle = '#ffcf2e'; g.lineWidth = 6; g.beginPath(); g.moveTo(-262, -60); g.quadraticCurveTo(-240, -100, -200, -104); g.quadraticCurveTo(0, -121, 200, -104); g.quadraticCurveTo(240, -100, 262, -60); g.stroke();
      g.fillStyle = '#ffcf2e'; for (const x of [-140, 0, 140]) { g.beginPath(); g.arc(x, -62, 10, 0, 7); g.fill(); }
      // tømmene og vottene til Nils
      g.strokeStyle = '#3a2214'; g.lineWidth = 4;
      g.strokeStyle = '#8e1f18'; g.lineWidth = 3;
      for (const s of [-1, 1]) { const ex = (tx - 600) + s * 78 * 1.3 + s * 40, ey = (ty + fall) - sy - 104 * 1.3; g.beginPath(); g.moveTo(s * 70, -135); g.quadraticCurveTo(s * 170, (ey - 135) / 2, ex, ey); g.stroke(); }
      for (const s of [-1, 1]) { D.circ(s * 55, -125, 26, '#d8432f', '#121736', 3); g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.arc(s * 55 - 8, -133, 7, 0, 7); g.fill(); g.fillStyle = '#f4f1ea'; g.fillRect(s * 55 - 24, -104, 48, 12); }
      g.restore();
      g.restore();
    },
    deer(g, x, y, ph, side) {
      const leg = (lx, a, len, w) => { g.save(); g.translate(x + lx, y - 50); g.rotate(a); g.fillStyle = '#6a3e1e'; g.beginPath(); g.roundRect(-w / 2, 0, w, len, w / 2); g.fill(); g.fillStyle = '#2a1a0e'; g.beginPath(); g.ellipse(0, len, w * .55, w * .35, 0, 0, 7); g.fill(); g.restore(); };
      const s1 = Math.sin(ph), s2 = Math.sin(ph + Math.PI);
      // forbein bak kroppen (litt mørkere) og bakbein foran
      leg(-14, s2 * .25, 50 + s2 * 6, 10); leg(14, s1 * .25, 50 + s1 * 6, 10);
      const bob = Math.abs(Math.sin(ph)) * -8;
      // hode og gevir bak kroppen
      g.fillStyle = '#7a4824'; g.beginPath(); g.ellipse(x, y - 132 + bob, 22, 22, 0, 0, 7); g.fill();
      for (const s of [-1, 1]) {
        g.fillStyle = '#7a4824'; g.beginPath(); g.ellipse(x + s * 26, y - 140 + bob, 12, 6, s * .5, 0, 7); g.fill();
        g.strokeStyle = '#d8c39a'; g.lineWidth = 6; g.lineCap = 'round';
        g.beginPath(); g.moveTo(x + s * 10, y - 148 + bob); g.quadraticCurveTo(x + s * 34, y - 180 + bob, x + s * 28, y - 214 + bob); g.moveTo(x + s * 22, y - 172 + bob); g.lineTo(x + s * 46, y - 184 + bob); g.moveTo(x + s * 28, y - 196 + bob); g.lineTo(x + s * 14, y - 208 + bob); g.stroke();
      }
      // kroppen bakfra
      const bg = g.createRadialGradient(x - 10, y - 95 + bob, 8, x, y - 80 + bob, 55); bg.addColorStop(0, '#b07040'); bg.addColorStop(1, '#6a3c1c');
      g.fillStyle = bg; g.beginPath(); g.ellipse(x, y - 82 + bob, 44, 50, 0, 0, 7); g.fill();
      // seletøy med bjeller
      g.strokeStyle = '#c0282a'; g.lineWidth = 9; g.beginPath(); g.ellipse(x, y - 104 + bob, 40, 10, 0, Math.PI, 0); g.stroke();
      g.fillStyle = '#ffcf2e'; for (const dx of [-26, 0, 26]) { g.beginPath(); g.arc(x + dx, y - 100 + bob, 6, 0, 7); g.fill(); }
      // lys bakpart og liten hale
      g.fillStyle = '#f2e6d0'; g.beginPath(); g.ellipse(x, y - 58 + bob, 26, 22, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x, y - 76 + bob + Math.sin(ph * 2) * 2, 7, 10, 0, 0, 7); g.fill();
      // bakbeina foran
      leg(-24, s1 * .35, 46 + s1 * 8, 14); leg(24, s2 * .35, 46 + s2 * 8, 14);
    },
    hud(g) {
      const D = this.api.D;
      D.rr(18, 18, 300, 64, 32, 'rgba(18,23,54,.85)');
      for (let i = 0; i < 3; i++) { g.globalAlpha = i < 3 - Math.min(3, this.crashes) ? 1 : 0.25; MG.emo(g, '❤️', 52 + i * 46, 50, 36); }
      g.globalAlpha = 1;
      MG.emo(g, '🎁', 210, 50, 34); D.text(String(this.gifts), 262, 52, 34, '#ffcf2e');
      // hvor langt det er igjen
      const f = Math.max(0, Math.min(1, (this.camZ + PZ) / this.LEN));
      D.rr(880, 26, 300, 30, 15, 'rgba(18,23,54,.85)'); D.rr(885, 31, 290 * f, 20, 10, '#ffcf2e');
      MG.emo(g, '🛷', 885 + 290 * f, 41, 32); MG.emo(g, '🏁', 1186, 41, 28);
      if (this.state === 'drive' || this.state === 'go') {
        const btn = (x, y, r, txt, on) => { D.circ(x, y + 6, r, 'rgba(18,23,54,.35)'); D.circ(x, y, r, on ? 'rgba(255,255,255,.9)' : 'rgba(255,255,255,.55)', '#121736', 4); D.text(txt, x, y + 2, r * .7, '#121736'); };
        const st = this.steer();
        btn(110, 700, 72, '◀', st < 0); btn(290, 700, 72, '▶', st > 0); btn(1090, 690, 86, 'HOPP', this.jumpT >= 0);
      }
      if (this.state === 'go') D.label(this.crashes ? 'KJØR VIDERE!' : 'KLAR... KJØR!', 600, 330, 54, '#121736', '#ffcf2e');
      if (this.hintHole && this.state === 'drive' && this.jumpT < 0) D.label('KLØFT! HOPP! ⬆', 600, 330, 46, '#ff8a1e', '#121736');
      if (this.flash) D.label(this.flash.txt, 600, 250, 50, '#e0457b');
    }
  };
})();
