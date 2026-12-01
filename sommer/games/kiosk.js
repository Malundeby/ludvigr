// Kiosk: kjøp mat og drikke med Maihaugen kroner, eller jobb bak disken og regn ut for kundene.
(() => {
  const SHOPS = {
    2: { name: 'TORGET', col: '#e0453a', items: [['🥐', 'BOLLE', 8, { mat: 25 }], ['🍞', 'SKOLEBRØD', 12, { mat: 35 }], ['🍎', 'EPLE', 4, { mat: 12, drikke: 5 }], ['🧃', 'SAFT', 7, { drikke: 30, blaere: 25 }], ['🥤', 'BRUS', 15, { drikke: 35, blaere: 30 }]] },
    15: { name: 'SLETMOEN HANDEL', col: '#2f6fd6', items: [['🫓', 'LEFSE', 9, { mat: 25 }], ['🥨', 'KRINGLE', 11, { mat: 30 }], ['🥛', 'MELK', 6, { drikke: 25, mat: 5, blaere: 20 }], ['🍫', 'SJOKOLADE', 14, { mat: 20 }], ['💧', 'VANN', 3, { drikke: 25, blaere: 20 }]] },
    7: { name: 'DANSARVOLLEN', col: '#3e9a41', items: [['🧇', 'VAFFEL', 10, { mat: 30 }], ['☕', 'KAKAO', 9, { drikke: 25, mat: 5, blaere: 20 }], ['🌭', 'PØLSE', 18, { mat: 45 }], ['🍦', 'IS', 13, { mat: 15, drikke: 10 }], ['🧃', 'SAFT', 7, { drikke: 30, blaere: 25 }]] }
  };
  MG.SHOPS = SHOPS;
  const COINS = [1, 5, 10, 20, 50];
  const pick = a => a[Math.floor(Math.random() * a.length)];

  MG.games.kiosk = {
    title: 'Kiosk',
    init(api) {
      this.shop = SHOPS[api.opts.station] || SHOPS[2]; this.t = 0; this.busy = false; this.msg = null;
      api.say(`Velkommen til kiosken. Trykk på noe du vil kjøpe, eller jobb i kiosken for å tjene penger.`);
    },
    cards() { return this.shop.items.map((it, i) => ({ it, x: 80 + i * 214, y: 250, w: 190, h: 250 })); },
    workBtn() { return { x: 380, y: 610, w: 440, h: 100 }; },
    down(x, y) {
      if (this.busy) return;
      for (const c of this.cards()) if (x > c.x && x < c.x + c.w && y > c.y && y < c.y + c.h) return this.buy(c.it);
      const b = this.workBtn(); if (x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h) return this.work();
    },
    async buy(it) {
      const a = this.api, [em, name, price, eff] = it;
      this.busy = true;
      if (a.coins() < price) {
        a.sfx('bad');
        await a.dialog(`<div class="row2 sayrow"><h3>DU HAR IKKE NOK PENGER</h3></div>
          <div class="vis"><span style="position:relative;font-size:90px">${em}<span style="position:absolute;top:0;right:0;bottom:0;left:0;display:flex;align-items:center;justify-content:center;font-size:100px">❌</span></span></div>
          <div class="vis" style="font-size:24px">🏷️ ${a.coinsHtml(price)}</div>
          <div class="vis" style="font-size:24px">👛 ${a.coinsHtml(a.coins())}</div>
          <p>${name} KOSTER ${price} KR. DU HAR ${a.coins()} KR.<br>TJEN PENGER I SPILLENE 🎮 ELLER JOBB I KIOSKEN 🧑‍🍳</p>`, [['OK 👍', 1]],
          { sayText: `Du har ikke nok penger. ${name.toLowerCase()} koster ${price} kroner, og du har ${a.coins()}. Tjen penger i spillene, eller jobb i kiosken.` });
        this.busy = false; return;
      }
      const paid = await this.payPanel(em, name, price);
      if (paid == null) { this.busy = false; return; }
      if (paid > price) {
        const ok = await a.ask(`HVOR MYE FÅR DU TILBAKE?`, paid - price,
          `Du betalte ${paid} kroner. ${name.toLowerCase()} koster ${price} kroner. Hvor mye får du tilbake?`,
          `<span>👛${a.coinsHtml(paid)}<div style="font-size:18px">${paid} KR</div></span><span class="op">−</span><span>${em}${a.coinsHtml(price)}<div style="font-size:18px">${price} KR</div></span><span class="op">=</span><span class="q">?</span>`);
        a.mathResult(ok);
      }
      a.addCoins(-price); a.apply(eff); a.sfx('coin'); if (paid === price) a.cheer(true);
      this.msg = { txt: `MMM! ${em}`, t: 1.6 }; a.say(eff.mat ? 'Mmm, så godt!' : 'Ahh, det var godt å drikke!');
      this.busy = false;
    },
    payPanel(em, name, price) {
      const a = this.api;
      return new Promise(done => {
        let paid = 0, laid = []; const have = a.coins();
        const d = document.createElement('div'); d.className = 'dlg';
        const render = () => {
          const pct = Math.min(100, paid / price * 100), full = paid >= price;
          d.innerHTML = `<div class="row2 sayrow"><span style="font-size:72px;line-height:1">${em}</span><h3>${name}<br><span style="background:#ffcf2e;border-radius:12px;padding:0 12px">🏷️ ${price} KR</span></h3></div>
            <div class="vis" style="font-size:20px">${a.coinsHtml(price)}</div>
            <div style="width:100%;position:relative;height:64px;border-radius:18px;border:4px solid #a07c1c;background:#fff6d6;overflow:hidden">
              <div style="position:absolute;left:0;top:0;bottom:0;width:${pct}%;background:${full ? '#7ee081' : '#ffd27a'};transition:width .25s"></div>
              <div style="position:absolute;top:0;right:0;bottom:0;left:0;display:flex;align-items:center;justify-content:center;gap:2px;flex-wrap:wrap">${laid.map(c => `<span class="cn c${c}">${c}</span>`).join('') || '<b style="font-size:20px;color:#a07c1c">⬇️ LEGG MYNTER HER</b>'}</div>
            </div>
            <div style="font-size:24px;font-weight:900">${paid} / ${price} KR ${full ? '✅' : '⏳'}</div>
            <div class="row2" id="kc"></div>
            <div class="row2"><button class="btn alt" type="button" id="kr">↩️ ANGRE</button><button class="btn alt" type="button" id="kx">❌ AVBRYT</button></div>`;
          const say = document.createElement('button'); say.className = 'sayb'; say.type = 'button'; say.innerHTML = MG.SAY_SVG;
          say.onclick = () => a.say(`${name.toLowerCase()} koster ${price} kroner. Trykk på myntene for å betale.`); d.querySelector('.sayrow').appendChild(say);
          const kc = d.querySelector('#kc');
          for (const c of [1, 5, 10, 20, 50]) {
            const b = document.createElement('button'); b.type = 'button';
            b.className = `cn c${c}`; b.style.cssText = 'cursor:pointer;transform:scale(1.35);margin:10px 14px;font-family:inherit';
            b.textContent = c; b.disabled = paid + c > have; if (b.disabled) b.style.opacity = .25;
            b.onclick = () => {
              paid += c; laid.push(c); a.sfx('tick');
              render();
              if (paid >= price) setTimeout(() => { a.clearPanel(); done(paid); }, 550);
            };
            kc.appendChild(b);
          }
          d.querySelector('#kr').onclick = () => { paid = 0; laid = []; render(); };
          d.querySelector('#kx').onclick = () => { a.clearPanel(); done(null); };
        };
        render(); a.panel(d); a.say(`${name.toLowerCase()} koster ${price} kroner. Trykk på myntene for å betale.`);
      });
    },
    async work() {
      const a = this.api; this.busy = true;
      await a.dialog('<div class="row2 sayrow"><h3>JOBB I KIOSKEN</h3></div><p>5 KUNDER KOMMER.<br>REGN UT HVA DE SKAL BETALE OG HVA DE FÅR TILBAKE.<br>3 KR FOR HVERT RIKTIG SVAR!</p>', [['START', 1]],
        { sayText: 'Jobb i kiosken. Fem kunder kommer. Regn ut hva de skal betale og hva de skal få tilbake. Du får tre kroner for hvert riktig svar.' });
      let right = 0, asked = 0;
      for (let c = 0; c < 5; c++) {
        const lvl = a.math(), n = lvl <= 1 ? 1 : lvl <= 3 ? 2 : 3;
        const its = Array.from({ length: n }, () => pick(this.shop.items));
        this.customer = { its, t: 0 }; a.sfx('pop');
        const sum = its.reduce((s, it) => s + it[2], 0);
        const list = its.map(it => `${it[0]} ${it[1]} ${it[2]} KR`).join('<br>');
        if (n > 1) {
          const ok = await a.ask(`KUNDE ${c + 1}: HVA BLIR DET TIL SAMMEN?`, sum,
            `Kunde ${c + 1} vil ha ${its.map(it => it[1].toLowerCase() + ' til ' + it[2] + ' kroner').join(' og ')}. Hva blir det til sammen?`,
            its.map(it => `<span>${it[0]}<div style="font-size:20px">${it[2]} KR</div></span>`).join('<span class="op">+</span>') + '<span class="op">=</span><span class="q">?</span>');
          a.mathResult(ok); asked++; if (ok) right++;
        }
        const notes = lvl <= 1 ? [10, 20] : lvl <= 3 ? [20, 50] : [50, 100];
        const pay = notes.find(v => v > sum) || Math.ceil((sum + 1) / 50) * 50;
        const ok2 = await a.ask(`HVOR MYE SKAL KUNDEN FÅ TILBAKE?`, pay - sum,
          `${n > 1 ? `Det blir ${sum} kroner.` : `Kunden vil ha ${its[0][1].toLowerCase()} til ${sum} kroner.`} Kunden betaler med ${pay} kroner. Hvor mye skal kunden få tilbake?`,
          `<span>🧑${a.coinsHtml(pay)}<div style="font-size:18px">${pay} KR</div></span><span class="op">−</span><span>${its.map(i => i[0]).join('')}<div style="font-size:18px">${sum} KR</div></span><span class="op">=</span><span class="q">?</span>`);
        a.mathResult(ok2); asked++; if (ok2) right++;
      }
      this.customer = null;
      const ratio = right / asked, stars = ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : right > 0 ? 1 : 0;
      a.finish({ stars, coins: right * 3, text: `${right} AV ${asked} RIKTIGE SVAR.` });
    },
    update(dt) { this.t += dt; if (this.msg) { this.msg.t -= dt; if (this.msg.t <= 0) this.msg = null; } },
    draw(g) {
      const D = this.api.D, sh = this.shop;
      // vegg med panel, hyller med varer og gulv
      D.wood(0, 0, 1200, 520, '#f0dcb4', 'v', 40);
      g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, 0, 1200, 520);
      for (const sy of [260, 380]) {
        g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(40, sy + 14, 1120, 8);
        D.wood(40, sy, 1120, 16, '#9a6a3a', 'h', 16);
        for (let i = 0; i < 22; i++) { const jx = 60 + i * 50, h = 30 + (i * 7) % 22, col = ['#e0457b', '#3fa9f5', '#ffcf2e', '#7ee081', '#b58cff', '#ff8a3d'][i % 6]; D.rr(jx, sy - h, 34, h, 5, col, 'rgba(0,0,0,.3)', 2); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(jx + 6, sy - h + 4, 5, h - 8); g.fillStyle = '#fff'; g.fillRect(jx + 4, sy - h * .6, 26, 8); }
      }
      D.wood(0, 580, 1200, 220, '#c79a62', 'h', 44);
      g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(0, 580, 1200, 10);
      // markise med folder og skygge
      g.fillStyle = 'rgba(0,0,0,.18)'; for (let i = 0; i < 15; i++) { g.beginPath(); g.arc(i * 80 + 40, 84, 40, 0, Math.PI); g.fill(); }
      for (let i = 0; i < 15; i++) {
        const sw = Math.sin(this.t * 2 + i * .6) * 2;
        const col = i % 2 ? '#ffffff' : sh.col, mg = g.createLinearGradient(i * 80, 0, i * 80 + 80, 0); mg.addColorStop(0, D.shadeCol(col, -0.12)); mg.addColorStop(.5, col); mg.addColorStop(1, D.shadeCol(col, -0.18));
        g.fillStyle = mg; g.beginPath(); g.moveTo(i * 80, 0); g.lineTo(i * 80 + 80, 0); g.lineTo(i * 80 + 80, 70 + sw); g.arc(i * 80 + 40, 70 + sw, 40, 0, Math.PI); g.closePath(); g.fill();
      }
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, 0, 1200, 8);
      D.label(sh.name, 600, 150, 40, '#121736', '#ffcf2e');
      // disk med glans
      g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(30, 576, 1140, 14);
      D.wood(30, 520, 1140, 60, '#a77a4a', 'h', 30); g.strokeStyle = '#6b4a2a'; g.lineWidth = 4; g.strokeRect(30, 520, 1140, 60);
      g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(34, 523, 1132, 4);
      for (const c of this.cards()) {
        const [em, name, price] = c.it, poor = this.api.coins() < price, hov = Math.sin(this.t * 2 + c.x * .01) * 3;
        g.globalAlpha = poor ? 0.55 : 1;
        g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.roundRect(c.x + 6, c.y + 10, c.w, c.h, 20); g.fill();
        D.rr(c.x, c.y, c.w, c.h, 20, '#fff', '#c4c8d6', 4);
        const bg = g.createRadialGradient(c.x + c.w / 2, c.y + 90, 10, c.x + c.w / 2, c.y + 90, 90); bg.addColorStop(0, 'rgba(255,230,160,.7)'); bg.addColorStop(1, 'rgba(255,230,160,0)'); g.fillStyle = bg; g.fillRect(c.x, c.y, c.w, 180);
        D.shadow(c.x + c.w / 2, c.y + 140, 44, 8, .15);
        MG.emo(g, em, c.x + c.w / 2, c.y + 90 + hov, 90);
        D.text(name, c.x + c.w / 2, c.y + 170, name.length > 8 ? 22 : 28);
        D.rr(c.x + 35, c.y + 195, c.w - 70, 40, 20, '#ffcf2e', '#a07c1c', 2); D.gloss(c.x + 37, c.y + 197, c.w - 74, 36, 18, .5); D.text(`${price} KR`, c.x + c.w / 2, c.y + 216, 26);
        D.gloss(c.x + 4, c.y + 4, c.w - 8, 60, 16, .5);
        g.globalAlpha = 1;
      }
      const b = this.workBtn();
      D.rr(b.x, b.y + 6, b.w, b.h, 24, '#3b8ec2'); D.rr(b.x, b.y, b.w, b.h, 24, '#8fd3ff'); D.gloss(b.x + 3, b.y + 3, b.w - 6, b.h - 6, 22, .5); D.text('🧑‍🍳 JOBB I KIOSKEN', b.x + b.w / 2, b.y + b.h / 2, 34, '#08324d');
      if (this.customer) { D.rr(820, 590, 300, 150, 24, '#fff'); D.text('KUNDE', 970, 625, 24); D.text(this.customer.its.map(i => i[0]).join(' '), 970, 690, 56); }
      if (this.msg) D.label(this.msg.txt, 600, 450, 46, '#e0457b');
      D.text('TRYKK PÅ NOE FOR Å KJØPE', 600, 222, 24, '#6b4a2a');
      D.vignette(.2);
    }
  };
})();
