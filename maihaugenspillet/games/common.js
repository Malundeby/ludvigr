// Felles rammeverk for minispillene i Maihaugenspillet.
// Hvert spill registreres som MG.games[navn] = { title, init(api), update(dt), draw(g), down(x,y), up(x,y), move(x,y), key(k,down) }
(() => {
  const MG = window.MG = { games: {} };
  // eldre Safari mangler roundRect
  if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    r = Math.min(typeof r === 'number' ? r : 0, w / 2, h / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); return this;
  };
  const LW = 1200, LH = 800;

  const css = `
  #mg { position: fixed; top:0;right:0;bottom:0;left:0; z-index: 30; background: #121736; display: none; flex-direction: column; font-family: "Trebuchet MS", system-ui, sans-serif; }
  #mg .bar { flex: none; display: flex; align-items: center; gap: 12px; padding: 10px max(14px, env(safe-area-inset-right)) 10px max(14px, env(safe-area-inset-left)); }
  #mg .bar .t { flex: 1; text-align: center; color: #ffcf2e; font-weight: 900; font-size: 28px; letter-spacing: 1px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  #mg .pillb { background: rgba(255,255,255,.14); color: #fff; border: none; border-radius: 999px; font: inherit; font-weight: bold; font-size: 20px; padding: 10px 18px; cursor: pointer; }
  #mg .money { background: #ffcf2e; color: #121736; border-radius: 999px; font-weight: 900; font-size: 22px; padding: 8px 16px; display: flex; align-items: center; gap: 8px; }
  .mkr { display: inline-flex; width: 26px; height: 26px; border-radius: 50%; background: #f0b81c; border: 2px solid #a07c1c; color: #6b4e00; font-size: 14px; font-weight: 900; align-items: center; justify-content: center; }
  #mg .stage { flex: 1; position: relative; overflow: hidden; }
  #mg canvas { position: absolute; touch-action: none; }
  #mg .ui { position: absolute; top:0;right:0;bottom:0;left:0; pointer-events: none; display: flex; align-items: center; justify-content: center; }
  #mg .dlg { pointer-events: auto; background: #fff; border-radius: 28px; padding: 22px 30px; max-width: 640px; width: calc(100% - 30px); text-align: center;
             box-shadow: 0 10px 0 #e0457b, 0 20px 50px rgba(0,0,0,.4); display: flex; flex-direction: column; align-items: center; gap: 12px; color: #121736; }
  #mg .dlg h3 { font-size: 30px; line-height: 1.15; font-weight: 900; }
  #mg .dlg p { font-size: 22px; font-weight: bold; line-height: 1.3; }
  #mg .row2 { display: flex; gap: 12px; align-items: center; justify-content: center; flex-wrap: wrap; }
  #mg .btn { font: inherit; font-weight: 900; font-size: 24px; padding: 12px 30px; border: none; border-radius: 18px; cursor: pointer; background: #7ee081; color: #0d3310; box-shadow: 0 6px 0 #3e9a41; }
  #mg .btn.alt { background: #8fd3ff; color: #08324d; box-shadow: 0 6px 0 #3b8ec2; }
  #mg .btn:active { transform: translateY(4px); box-shadow: 0 2px 0 #3e9a41; }
  #mg .sayb { width: 54px; height: 54px; flex: none; border: none; border-radius: 50%; background: #8fd3ff; box-shadow: 0 4px 0 #3b8ec2; cursor: pointer; display: flex; align-items: center; justify-content: center; }
  #mg .pad { display: grid; grid-template-columns: repeat(3, 78px); gap: 8px; }
  #mg .pad button { font: inherit; font-size: 32px; font-weight: 900; height: 62px; border: none; border-radius: 14px; background: #eef0f7; color: #121736; box-shadow: 0 4px 0 #c4c8d6; cursor: pointer; }
  #mg .pad button:active { transform: translateY(3px); box-shadow: 0 1px 0 #c4c8d6; }
  #mg .pad .ok { background: #7ee081; box-shadow: 0 4px 0 #3e9a41; }
  #mg .disp { font-size: 44px; font-weight: 900; min-width: 180px; padding: 2px 16px; border-radius: 14px; background: #fff6d6; border: 3px solid #ffcf2e; min-height: 60px; }
  #mg .stars { font-size: 64px; letter-spacing: 6px; color: #ffcf2e; text-shadow: 0 3px 0 #a07c1c; }
  #mg .stars .off { color: #d7d9e2; text-shadow: none; }
  #mg .shake { animation: mgshake .35s; background: #fff1e0; }
  .cn { display: inline-flex; align-items: center; justify-content: center; border-radius: 50%; font-weight: 900; color: #121736; box-shadow: 0 3px 0 rgba(0,0,0,.25); vertical-align: middle; margin: 2px; }
  .cn.c1 { width: 34px; height: 34px; font-size: 15px; background: #d9d9d2; border: 3px solid #9a9a92; }
  .cn.c5 { width: 40px; height: 40px; font-size: 17px; background: #e8c45a; border: 3px solid #a07c1c; }
  .cn.c10 { width: 44px; height: 44px; font-size: 17px; background: #f0b81c; border: 3px solid #a07c1c; }
  .cn.c20 { width: 50px; height: 50px; font-size: 19px; background: #f5a623; border: 3px solid #8a5a0c; }
  .cn.c50, .cn.c100 { width: 70px; height: 40px; border-radius: 8px; font-size: 18px; background: #bfe3a0; border: 3px solid #3e7a3e; }
  .cn.c100 { background: #f0c0a0; border-color: #a05a3a; }
  .coins { display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 2px; }
  .vis { display: flex; align-items: center; justify-content: center; gap: 12px; flex-wrap: wrap; font-size: 34px; font-weight: 900; }
  .vis .op { font-size: 40px; color: #b5523b; }
  .vis .q { width: 70px; height: 56px; border-radius: 12px; border: 4px dashed #ffcf2e; display: inline-flex; align-items: center; justify-content: center; color: #a07c1c; }
  #mgCheer { position: absolute; top:0;right:0;bottom:0;left:0; display: none; align-items: center; justify-content: center; pointer-events: none; z-index: 5; }
  #mgCheer b { font-size: 170px; filter: drop-shadow(0 8px 0 rgba(0,0,0,.25)); animation: mgpop .9s ease-out; }
  #mgCheer i { position: absolute; font-style: normal; font-size: 40px; animation: mgfly 1s ease-out forwards; }
  @keyframes mgpop { 0% { transform: scale(.2); } 40% { transform: scale(1.2); } 70% { transform: scale(1); } }
  @keyframes mgfly { to { transform: translate(var(--dx), var(--dy)) rotate(200deg); opacity: 0; } }
  #mg .shake { animation: mgshake .35s; }
  @keyframes mgshake { 25% { transform: translateX(-10px); } 75% { transform: translateX(10px); } }
  /* lave skjermer (mobil på langs): mindre dialog, tallplate ved siden av spørsmålet, kan rulles */
  @media (max-height: 560px) {
    #mg .bar { padding-top: 4px; padding-bottom: 4px; }
    #mg .bar .t { font-size: 20px; }
    #mg .pillb { font-size: 16px; padding: 6px 12px; }
    #mg .money { font-size: 18px; padding: 4px 12px; }
    #mg .ui { align-items: flex-start; padding-top: 4px; }
    #mg .dlg { max-height: calc(100% - 10px); overflow-y: auto; padding: 10px 16px; gap: 6px; border-radius: 20px; box-shadow: 0 5px 0 #e0457b, 0 10px 30px rgba(0,0,0,.4); }
    #mg .dlg h3 { font-size: 21px; }
    #mg .dlg p { font-size: 16px; }
    #mg .sayb { width: 40px; height: 40px; }
    #mg .sayb svg { width: 22px; height: 22px; }
    #mg .btn { font-size: 19px; padding: 8px 22px; }
    #mg .pad { grid-template-columns: repeat(3, 64px); gap: 6px; }
    #mg .pad button { font-size: 24px; height: 44px; }
    #mg .disp { font-size: 30px; min-height: 44px; min-width: 130px; }
    #mg .stars { font-size: 40px; }
    .vis { font-size: 24px; gap: 8px; }
    .vis .op { font-size: 28px; }
    .vis .q { width: 52px; height: 42px; }
    #mg .dlg:has(.pad) { display: grid; grid-template-columns: 1fr auto; column-gap: 18px; justify-items: center; align-items: center; max-width: 780px; }
    #mg .dlg:has(.pad) > .pad { grid-column: 2; grid-row: 1 / span 4; }
    #mg .dlg:has(.pad) > :not(.pad) { grid-column: 1; }
  }
  /* mobil på høykant: be om å snu telefonen */
  @media (max-width: 600px) and (orientation: portrait) {
    #mg .stage::before { content: '📱↻ SNU TELEFONEN FOR STØRRE BILDE'; position: absolute; left: 0; right: 0; top: 8px; text-align: center; color: #ffcf2e; font-weight: 900; font-size: 16px; z-index: 1; pointer-events: none; }
  }
  `;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const SAY_SVG = '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#08324d" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9z" fill="#08324d"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>';
  MG.SAY_SVG = SAY_SVG;

  const root = document.createElement('div'); root.id = 'mg';
  root.innerHTML = `<div class="bar"><button class="pillb" id="mgBack" type="button">← TILBAKE</button><div class="t" id="mgTitle"></div>
    <div class="money"><span class="mkr">M</span><span id="mgCoins">0</span></div></div>
    <div class="stage" id="mgStage"><canvas id="mgCv"></canvas><div class="ui" id="mgUi"></div><div id="mgCheer"></div></div>`;
  document.body.appendChild(root);
  const $ = id => document.getElementById(id);
  const cv = $('mgCv'), g = cv.getContext('2d'), ui = $('mgUi'), stage = $('mgStage');
  ['pointerdown', 'pointermove', 'pointerup'].forEach(ev => root.addEventListener(ev, e => e.stopPropagation()));

  let host = null, game = null, running = false, resolveFn = null, last = 0, sc = 1, ox = 0, oy = 0, dlgOpen = false;

  function fit() {
    const w = stage.clientWidth, h = stage.clientHeight, dpr = document.body.classList.contains('lett') ? 1 : Math.min(2, devicePixelRatio || 1);
    sc = Math.min(w / LW, h / LH); ox = (w - LW * sc) / 2; oy = (h - LH * sc) / 2;
    cv.style.left = ox + 'px'; cv.style.top = oy + 'px'; cv.style.width = LW * sc + 'px'; cv.style.height = LH * sc + 'px';
    cv.width = Math.round(LW * sc * dpr); cv.height = Math.round(LH * sc * dpr);
    g.setTransform(cv.width / LW, 0, 0, cv.height / LH, 0, 0);
  }
  addEventListener('resize', () => { if (running) fit(); });
  const lp = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * LW, (e.clientY - r.top) / r.height * LH]; };
  cv.addEventListener('pointerdown', e => { if (!game || dlgOpen) return; cv.setPointerCapture(e.pointerId); game.down && game.down(...lp(e), e.pointerId); });
  cv.addEventListener('pointermove', e => { if (game && !dlgOpen && game.move) game.move(...lp(e), e.pointerId); });
  const up = e => { if (game && game.up) game.up(...lp(e), e.pointerId); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  addEventListener('keydown', e => { if (!running || !game) return; e.stopPropagation(); if (dlgOpen) { if (e.key === 'Enter') { const b = ui.querySelector('.btn'); if (b && !ui.querySelector('.pad')) b.click(); } return; } if (game.key) { game.key(e.key, true); e.preventDefault(); } }, true);
  addEventListener('keyup', e => { if (!running || !game) return; e.stopPropagation(); if (game.key) game.key(e.key, false); }, true);
  // TILBAKE midt i et spill må trykkes to ganger, så man ikke mister spillet ved et uhell
  let backArm = 0;
  $('mgBack').addEventListener('click', () => {
    if (!running) return;
    const b = $('mgBack');
    if (performance.now() - backArm < 2500) { b.textContent = '← TILBAKE'; close({ stars: 0, coins: 0, quit: true }); return; }
    backArm = performance.now(); b.textContent = 'TRYKK IGJEN FOR Å AVSLUTTE';
    if (host && host.say) host.say('Trykk en gang til for å avslutte spillet.');
    setTimeout(() => { if (performance.now() - backArm >= 2400) b.textContent = '← TILBAKE'; }, 2600);
  });

  function loop(t) {
    if (!running) return;
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    requestAnimationFrame(loop);
    try {
      if (game.update && !(dlgOpen && game.pauseOnDialog !== false)) game.update(dt);
      g.save(); game.draw(g); g.restore();
    } catch (e) { g.restore(); console.error(e); }
  }
  function close(res) {
    if (game) game.dead = true; if (pendingAsk) { const p = pendingAsk; pendingAsk = null; p(null); }
    running = false; root.style.display = 'none'; ui.innerHTML = ''; dlgOpen = false;
    const r = resolveFn; resolveFn = null; game = null; if (r) r(res);
  }
  function refreshCoins() { $('mgCoins').textContent = host.getCoins(); }

  // --- mynter som bilder ---
  function coinsHtml(n, max) {
    let h = '', left = Math.max(0, Math.round(n)), cnt = 0;
    for (const v of [100, 50, 20, 10, 5, 1]) while (left >= v && cnt < (max || 14)) { h += `<span class="cn c${v}">${v}</span>`; left -= v; cnt++; }
    if (left > 0) h += `<span style="font-weight:900;font-size:22px">+${left}</span>`;
    return `<span class="coins">${h || '<span style="font-size:30px">🚫</span>'}</span>`;
  }
  MG.coinsHtml = coinsHtml;
  function cheer(good) {
    const c = $('mgCheer'); let h = `<b>${good ? '✅' : '🙂'}</b>`;
    if (good) for (let i = 0; i < 14; i++) { const a = Math.random() * 6.28, d = 160 + Math.random() * 220; h += `<i style="--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px">${['⭐', '🎉', '✨', '🪙'][i % 4]}</i>`; }
    c.innerHTML = h; c.style.display = 'flex'; clearTimeout(cheer.t); cheer.t = setTimeout(() => c.style.display = 'none', 1000);
  }
  MG.cheer = cheer;
  let pendingAsk = null;
  function cancelDialog() { if (pendingAsk) { const p = pendingAsk; pendingAsk = null; p(null); } ui.innerHTML = ''; dlgOpen = false; }

  // --- dialoger ---
  function dialog(html, buttons, opts = {}) {
    if (MG.test) return Promise.resolve(MG.test.dialog(html, buttons));
    return new Promise(ok => {
      dlgOpen = true;
      const d = document.createElement('div'); d.className = 'dlg'; d.innerHTML = html;
      if (opts.sayText) {
        const r = d.querySelector('.sayrow') || d;
        const b = document.createElement('button'); b.className = 'sayb'; b.type = 'button'; b.innerHTML = SAY_SVG;
        b.onclick = () => host.say(opts.sayText); r.appendChild(b);
      }
      const row = document.createElement('div'); row.className = 'row2';
      (buttons || []).forEach(([label, val, cls]) => {
        const b = document.createElement('button'); b.className = 'btn ' + (cls || ''); b.type = 'button'; b.textContent = label;
        b.onclick = () => { ui.innerHTML = ''; dlgOpen = false; ok(val); }; row.appendChild(b);
      });
      if (buttons && buttons.length) d.appendChild(row);
      ui.innerHTML = ''; ui.appendChild(d);
      if (opts.autoSay !== false && opts.sayText) host.say(opts.sayText);
    });
  }
  // Spør etter et tall. Gir true hvis riktig innen to forsøk. firstTry() sier om det var riktig med en gang.
  let lastFirst = false;
  function ask(question, answer, sayText, visual) {
    if (MG.test) { lastFirst = true; return Promise.resolve(MG.test.ask(question, answer)); }
    return new Promise(ok0 => {
      dlgOpen = true; let tries = 0, val = ''; lastFirst = false;
      const ok = v => { pendingAsk = null; removeEventListener('keydown', kh, true); ok0(v); }; pendingAsk = v => ok(v);
      const d = document.createElement('div'); d.className = 'dlg';
      d.innerHTML = `<div class="row2 sayrow"><h3>${question}</h3></div>${visual ? `<div class="vis">${visual}</div>` : ''}<div class="disp" id="mgDisp"></div><div class="pad">` +
        [1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" data-k="${n}">${n}</button>`).join('') +
        `<button type="button" data-k="del">⌫</button><button type="button" data-k="0">0</button><button type="button" class="ok" data-k="ok">OK</button></div>`;
      const b = document.createElement('button'); b.className = 'sayb'; b.type = 'button'; b.innerHTML = SAY_SVG; b.onclick = () => host.say(sayText || question);
      d.querySelector('.sayrow').appendChild(b);
      ui.innerHTML = ''; ui.appendChild(d); host.say(sayText || question);
      const disp = d.querySelector('#mgDisp');
      const press = k => {
        if (k === 'del') val = val.slice(0, -1);
        else if (k === 'ok') {
          if (!val) return;
          if (+val === answer) { host.sfx('win'); host.say('Riktig!'); disp.style.background = '#c8f5c9'; disp.style.borderColor = '#3e9a41'; disp.textContent = '✅ ' + val; lastFirst = tries === 0; cheer(true); pendingAsk = null; removeEventListener('keydown', kh, true); setTimeout(() => { if (ui.contains(d)) { ui.innerHTML = ''; dlgOpen = false; } ok(true); }, 950); return; }
          tries++; host.sfx('bad'); d.classList.remove('shake'); void d.offsetWidth; d.classList.add('shake');
          if (tries >= 2) {
            removeEventListener('keydown', kh, true); pendingAsk = null;
            disp.textContent = answer; disp.style.background = '#ffe8cc';
            host.say(`Nesten! Svaret er ${answer}.`);
            setTimeout(() => { if (ui.contains(d)) { ui.innerHTML = ''; dlgOpen = false; } ok(false); }, 2200); return;
          }
          host.say('Prøv en gang til!'); val = '';
        } else if (val.length < 4) val += k;
        disp.textContent = val;
      };
      d.querySelectorAll('.pad button').forEach(btn => btn.addEventListener('click', () => press(btn.dataset.k)));
      const kh = e => { if (/^[0-9]$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('del'); else if (e.key === 'Enter') press('ok'); };
      addEventListener('keydown', kh, true);
    });
  }
  function starsHtml(n) { let s = ''; for (let i = 0; i < 3; i++) s += i < n ? '★' : '<span class="off">★</span>'; return `<div class="stars">${s}</div>`; }
  async function finish(r) {
    const stars = r.stars || 0, coins = r.coins || 0;
    host.sfx(stars > 0 ? 'win' : 'bad');
    if (coins) { host.addCoins(coins); refreshCoins(); }
    if (r.park && host.addPark) host.addPark(r.park);
    const txt = r.text || '';
    await dialog(`<h3>${stars > 0 ? 'BRA JOBBA!' : 'GODT FORSØK!'}</h3>${starsHtml(stars)}<p>${txt}</p>` +
      (coins ? `<div class="money" style="font-size:30px"><span class="mkr">M</span>+${coins} KR</div>` : '') + (r.park ? `<div class="money" style="font-size:30px;background:#8fd3ff">🏛️ +${r.park} KR TIL PARKKASSA</div>` : ''),
      [['SPILL IGJEN 🔁', 2], ['FERDIG', 1]], { sayText: (r.sayText || txt.replace(/<[^>]+>/g, ' ')) }).then(v => {
      close(Object.assign({}, r, { stars, coins, again: v === 2 }));
    });
  }

  // --- tegnehjelp ---
  const D = MG.draw = {
    rr(x, y, w, h, r, fill, stroke, lw) { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.lineWidth = lw || 3; g.strokeStyle = stroke; g.stroke(); } },
    circ(x, y, r, fill, stroke, lw) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.lineWidth = lw || 3; g.strokeStyle = stroke; g.stroke(); } },
    text(s, x, y, size, color, align, weight) { g.font = `${weight || 900} ${size}px "Trebuchet MS", system-ui, sans-serif`; g.textAlign = align || 'center'; g.textBaseline = 'middle'; g.fillStyle = color || '#121736'; g.fillText(s, x, y); },
    label(s, x, y, size, bg, fg) {
      g.font = `900 ${size}px "Trebuchet MS", system-ui, sans-serif`; const w = g.measureText(s).width + size;
      D.rr(x - w / 2, y - size * 0.75, w, size * 1.5, size * 0.75, bg || 'rgba(18,23,54,.85)'); D.text(s, x, y + 1, size, fg || '#fff');
    },
    // Gutten sett ovenfra (samme stil som på kartet), retning a i radianer (0 = opp)
    boy(x, y, a, s, shirt, phase) {
      g.save(); g.translate(x, y); g.rotate(a || 0); g.scale(s || 1, s || 1);
      const sw = Math.sin(phase || 0) * 7;
      g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(2, 5, 24, 21, 0, 0, 7); g.fill();
      g.fillStyle = '#4a2e1d'; g.beginPath(); g.ellipse(-8, -sw, 6, 9, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(8, sw, 6, 9, 0, 0, 7); g.fill();
      D.circ(-20, 2 + sw * .6, 6, '#f2c29b', '#121736', 2); D.circ(20, 2 - sw * .6, 6, '#f2c29b', '#121736', 2);
      g.beginPath(); g.ellipse(0, 3, 21, 13, 0, 0, 7); g.fillStyle = shirt || '#2f6fd6'; g.fill(); g.lineWidth = 3; g.strokeStyle = '#121736'; g.stroke();
      D.circ(0, -1, 14, '#7a4a1e', '#121736', 3);
      g.restore();
    }
  };
  MG.LW = LW; MG.LH = LH;

  // --- felles hjelp for de nye spillene ---
  MG.rnd = (a, b) => a + Math.random() * (b - a);
  MG.ri = (a, b) => Math.floor(a + Math.random() * (b - a + 1));
  MG.pick = a => a[Math.floor(Math.random() * a.length)];
  MG.MAX = [10, 10, 20, 50, 100, 150];
  // Et pluss- eller minusstykke som passer nivået. Nivå 1 er bare pluss opp til 10.
  MG.task = lvl => {
    const max = MG.MAX[Math.max(1, Math.min(5, lvl || 1))];
    const plus = lvl <= 1 || Math.random() < 0.55;
    if (plus) { const a = MG.ri(1, max - 1), b = MG.ri(1, max - a); return { a, b, op: '+', ans: a + b }; }
    const a = MG.ri(2, max), b = MG.ri(1, a - 1); return { a, b, op: '−', ans: a - b };
  };
  MG.starsFor = misses => misses === 0 ? 3 : misses <= 2 ? 2 : 1;
  // Tegn et emoji midt på (x, y)
  // Emoji tegnes én gang til et lite bilde og gjenbrukes, fordi tekst med emoji er tregt å tegne på eldre iPad.
  const emoCache = {};
  MG.emo = (g, ch, x, y, size) => {
    const s = Math.max(8, Math.round(size / 4) * 4), k = ch + s;
    let c = emoCache[k];
    if (!c) {
      const r = 2, w = Math.ceil(s * 1.4);
      c = document.createElement('canvas'); c.width = c.height = w * r;
      const cg = c.getContext('2d'); cg.scale(r, r);
      cg.font = `${s}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; cg.textAlign = 'center'; cg.textBaseline = 'middle'; cg.fillText(ch, w / 2, w / 2 + s * 0.06);
      c.w = w; emoCache[k] = c;
    }
    g.drawImage(c, x - c.w / 2, y - c.w / 2, c.w, c.w);
  };

  // --- åpne et spill ---
  MG.open = function (name, h) {
    host = h; game = Object.create(MG.games[name]);
    $('mgTitle').textContent = (h.title || game.title || '').toUpperCase();
    root.style.display = 'flex'; ui.innerHTML = ''; dlgOpen = false; fit(); refreshCoins();
    const api = {
      g, LW, LH, D, dialog, ask, firstTry: () => lastFirst, finish, coinsHtml, cheer, cancelDialog,
      panel: el => { dlgOpen = true; ui.innerHTML = ''; ui.appendChild(el); }, clearPanel: () => { ui.innerHTML = ''; dlgOpen = false; }, say: h.say, sfx: h.sfx, refreshCoins,
      coins: () => h.getCoins(), addCoins: n => { h.addCoins(n); refreshCoins(); },
      math: () => h.getMath(), mathResult: ok => h.mathResult(ok), apply: eff => h.apply(eff),
      shirt: h.shirt, opts: h.opts || {}, close
    };
    game.api = api; MG.cur = game;
    running = true; last = performance.now();
    return new Promise(ok => { resolveFn = ok; game.init(api); requestAnimationFrame(loop); });
  };
  MG.isOpen = () => running;
})();
