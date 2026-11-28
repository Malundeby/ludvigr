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
        await a.dialog(`<div class="row2 sayrow"><h3>DU HAR IKKE NOK PENGER</h3></div><p>${em} ${name} KOSTER ${price} KR.<br>DU HAR ${a.coins()} KR.</p><p>TJEN PENGER I SPILLENE, ELLER JOBB I KIOSKEN!</p>`, [['OK', 1]],
          { sayText: `Du har ikke nok penger. ${name.toLowerCase()} koster ${price} kroner, og du har ${a.coins()}. Tjen penger i spillene, eller jobb i kiosken.` });
        this.busy = false; return;
      }
      const paid = await this.payPanel(em, name, price);
      if (paid == null) { this.busy = false; return; }
      if (paid > price) {
        const ok = await a.ask(`DU BETALTE ${paid} KR.<br>${name} KOSTER ${price} KR.<br>HVOR MYE FÅR DU TILBAKE?`, paid - price,
          `Du betalte ${paid} kroner. ${name.toLowerCase()} koster ${price} kroner. Hvor mye får du tilbake?`);
        a.mathResult(ok);
      }
      a.addCoins(-price); a.apply(eff); a.sfx('coin');
      this.msg = { txt: `MMM! ${em}`, t: 1.6 }; a.say(eff.mat ? 'Mmm, så godt!' : 'Ahh, det var godt å drikke!');
      this.busy = false;
    },
    payPanel(em, name, price) {
      const a = this.api;
      return new Promise(done => {
        let paid = 0; const have = a.coins();
        const d = document.createElement('div'); d.className = 'dlg';
        const render = () => {
          d.innerHTML = `<div class="row2 sayrow"><h3>${em} ${name} KOSTER ${price} KR</h3></div><p>TRYKK PÅ MYNTENE FOR Å BETALE</p>
            <div class="row2" id="kc"></div>
            <div class="disp">${paid} KR</div>
            <div class="row2"><button class="btn alt" type="button" id="kr">ANGRE</button><button class="btn alt" type="button" id="kx">AVBRYT</button></div>`;
          const say = document.createElement('button'); say.className = 'sayb'; say.type = 'button'; say.innerHTML = MG.SAY_SVG;
          say.onclick = () => a.say(`${name.toLowerCase()} koster ${price} kroner. Trykk på myntene for å betale.`); d.querySelector('.sayrow').appendChild(say);
          const kc = d.querySelector('#kc');
          for (const c of COINS) {
            const b = document.createElement('button'); b.type = 'button';
            const big = c >= 50;
            b.style.cssText = `font:inherit;font-weight:900;font-size:${big ? 22 : 24}px;width:${big ? 92 : 74}px;height:${big ? 54 : 74}px;border-radius:${big ? '10px' : '50%'};border:4px solid ${big ? '#3e7a3e' : '#a07c1c'};background:${big ? '#bfe3a0' : c >= 10 ? '#f0b81c' : '#d9d9d2'};color:#121736;cursor:pointer;box-shadow:0 4px 0 rgba(0,0,0,.25)`;
            b.textContent = c; b.disabled = paid + c > have; if (b.disabled) b.style.opacity = .3;
            b.onclick = () => {
              paid += c; a.sfx('tick');
              if (paid >= price) { a.clearPanel(); done(paid); return; }
              render();
            };
            kc.appendChild(b);
          }
          d.querySelector('#kr').onclick = () => { paid = 0; render(); };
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
          const ok = await a.ask(`KUNDE ${c + 1}:<br>${list}<br>HVA BLIR DET TIL SAMMEN?`, sum,
            `Kunde ${c + 1} vil ha ${its.map(it => it[1].toLowerCase() + ' til ' + it[2] + ' kroner').join(' og ')}. Hva blir det til sammen?`);
          a.mathResult(ok); asked++; if (ok) right++;
        }
        const notes = lvl <= 1 ? [10, 20] : lvl <= 3 ? [20, 50] : [50, 100];
        const pay = notes.find(v => v > sum) || Math.ceil((sum + 1) / 50) * 50;
        const ok2 = await a.ask(`${n > 1 ? `DET BLIR ${sum} KR.` : list}<br>KUNDEN BETALER MED ${pay} KR.<br>HVOR MYE SKAL KUNDEN FÅ TILBAKE?`, pay - sum,
          `${n > 1 ? `Det blir ${sum} kroner.` : `Kunden vil ha ${its[0][1].toLowerCase()} til ${sum} kroner.`} Kunden betaler med ${pay} kroner. Hvor mye skal kunden få tilbake?`);
        a.mathResult(ok2); asked++; if (ok2) right++;
      }
      this.customer = null;
      const ratio = right / asked, stars = ratio >= 0.9 ? 3 : ratio >= 0.6 ? 2 : right > 0 ? 1 : 0;
      a.finish({ stars, coins: right * 3, text: `${right} AV ${asked} RIKTIGE SVAR.` });
    },
    update(dt) { this.t += dt; if (this.msg) { this.msg.t -= dt; if (this.msg.t <= 0) this.msg = null; } },
    draw(g) {
      const D = this.api.D, sh = this.shop;
      g.fillStyle = '#f4e3c3'; g.fillRect(0, 0, 1200, 800);
      for (let x = 0; x < 1200; x += 40) { g.fillStyle = x % 80 ? '#ecd6ae' : '#f4e3c3'; g.fillRect(x, 0, 40, 200); }
      // markise
      for (let i = 0; i < 15; i++) { g.fillStyle = i % 2 ? '#fff' : sh.col; g.beginPath(); g.moveTo(i * 80, 0); g.lineTo(i * 80 + 80, 0); g.lineTo(i * 80 + 80, 70); g.arc(i * 80 + 40, 70, 40, 0, Math.PI); g.closePath(); g.fill(); }
      D.label(sh.name, 600, 150, 40, '#121736', '#ffcf2e');
      // disk
      D.rr(30, 520, 1140, 60, 10, '#a77a4a', '#6b4a2a', 4);
      for (const c of this.cards()) {
        const [em, name, price] = c.it, poor = this.api.coins() < price;
        g.globalAlpha = poor ? 0.55 : 1;
        D.rr(c.x, c.y, c.w, c.h, 20, '#fff', '#c4c8d6', 4);
        D.text(em, c.x + c.w / 2, c.y + 90, 90);
        D.text(name, c.x + c.w / 2, c.y + 170, name.length > 8 ? 22 : 28);
        D.rr(c.x + 35, c.y + 195, c.w - 70, 40, 20, '#ffcf2e'); D.text(`${price} KR`, c.x + c.w / 2, c.y + 216, 26);
        g.globalAlpha = 1;
      }
      const b = this.workBtn();
      D.rr(b.x, b.y + 6, b.w, b.h, 24, '#3b8ec2'); D.rr(b.x, b.y, b.w, b.h, 24, '#8fd3ff'); D.text('🧑‍🍳 JOBB I KIOSKEN', b.x + b.w / 2, b.y + b.h / 2, 34, '#08324d');
      if (this.customer) { D.rr(820, 590, 300, 150, 24, '#fff'); D.text('KUNDE', 970, 625, 24); D.text(this.customer.its.map(i => i[0]).join(' '), 970, 690, 56); }
      if (this.msg) D.label(this.msg.txt, 600, 450, 46, '#e0457b');
      D.text('TRYKK PÅ NOE FOR Å KJØPE', 600, 222, 24, '#6b4a2a');
    }
  };
})();
