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
  body.mgOpen #view { visibility: hidden; }
  #mg.mgIn { animation: mgIn .28s ease-out; }
  @keyframes mgIn { from { opacity: 0; transform: scale(1.06); } }
  #mg .dlg { animation: dlgIn .32s cubic-bezier(.2,1.5,.4,1); }
  @keyframes dlgIn { from { opacity: 0; transform: scale(.8) translateY(30px); } }
  #mg .dlg.shake { animation: mgshake .35s; }
  body.lett #mg.mgIn, body.lett #mg .dlg { animation: none; }
  #mg .rain { position: absolute; left: 0; top: 0; right: 0; bottom: 0; overflow: hidden; pointer-events: none; z-index: 4; }
  #mg .rain i { position: absolute; top: -40px; font-style: normal; animation: rainF linear forwards; }
  @keyframes rainF { to { transform: translate(var(--dx), 112vh) rotate(var(--r)); } }
  #mg .ui { position: absolute; top:0;right:0;bottom:0;left:0; pointer-events: none; display: flex; align-items: center; justify-content: center; }
  #mg .dlg { pointer-events: auto; background: #fff; border-radius: 28px; padding: 22px 30px; max-width: 640px; width: calc(100% - 30px); text-align: center;
             box-shadow: 0 10px 0 #e0457b, 0 20px 50px rgba(0,0,0,.4); display: flex; flex-direction: column; align-items: center; gap: 12px; color: #121736; }
  #mg .dlg h3 { font-size: 30px; line-height: 1.15; font-weight: 900; }
  #mg .dlg p { font-size: 22px; font-weight: bold; line-height: 1.3; }
  #mg .mgTop { width: 100%; max-height: 32vh; overflow: auto; -webkit-overflow-scrolling: touch; margin-top: 8px; text-align: left; }
  #mg .mgTop h4 { font-size: 18px; color: #e0457b; margin: 4px 0; text-align: center; }
  #mg .top tr.new td { background: #fff1a8; }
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

  // Flyt: går det tregt, tegnes bildet med litt færre piksler (1, 0.8, 0.65). Det ser nesten likt ut, men går mye fortere.
  const QUAL = [1, 0.8, 0.65]; let qi = 0, slowT = 0, avgT = 16;
  function pace(ms) {
    avgT += (Math.min(100, ms) - avgT) * .05;
    slowT = avgT > 23 ? slowT + ms : 0;
    if (slowT > 1500 && qi < QUAL.length - 1 && !document.body.classList.contains('lett')) { qi++; slowT = 0; avgT = 16; fit(); }
  }
  function fit() {
    const w = stage.clientWidth, h = stage.clientHeight, dpr = document.body.classList.contains('lett') ? 1 : Math.min(2, devicePixelRatio || 1) * QUAL[qi];
    sc = Math.min(w / LW, h / LH); ox = (w - LW * sc) / 2; oy = (h - LH * sc) / 2;
    cv.style.left = ox + 'px'; cv.style.top = oy + 'px'; cv.style.width = LW * sc + 'px'; cv.style.height = LH * sc + 'px';
    cv.width = Math.round(LW * sc * dpr); cv.height = Math.round(LH * sc * dpr);
    g.setTransform(cv.width / LW, 0, 0, cv.height / LH, 0, 0);
  }
  addEventListener('resize', () => { if (running) fit(); });
  const lp = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * LW, (e.clientY - r.top) / r.height * LH]; };
  let lastTap = null;
  cv.addEventListener('pointerdown', e => { lastTap = [...lp(e), performance.now()]; if (!game || dlgOpen) return; cv.setPointerCapture(e.pointerId); game.down && game.down(...lp(e), e.pointerId); });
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

  let sdt = 1 / 60;
  function loop(t) {
    if (!running) return;
    const raw = Math.max(0, t - last); last = t; pace(raw);
    // små ujevnheter i tida mellom bildene jevnes ut, så bevegelsene ikke napper
    const want = Math.min(0.05, raw / 1000); sdt = Math.abs(want - sdt) > .012 ? want : sdt + (want - sdt) * .25;
    const dt = sdt;
    requestAnimationFrame(loop);
    try {
      MG.t += dt;
      if (game.update && !(dlgOpen && game.pauseOnDialog !== false)) game.update(dt);
      FX.step(dt);
      g.save(); game.draw(g); g.restore();
      g.save(); FX.draw(); g.restore();
    } catch (e) { g.restore(); console.error(e); }
  }
  function close(res) {
    if (game) game.dead = true; if (pendingAsk) { const p = pendingAsk; pendingAsk = null; p(null); }
    running = false; root.style.display = 'none'; document.body.classList.remove('mgOpen'); ui.innerHTML = ''; dlgOpen = false;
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
  function rain(n) {
    const box = document.createElement('div'); box.className = 'rain'; const N = LETTM() ? 12 : 16 + n * 12;
    const cols = ['#e0457b', '#ffcf2e', '#3fa9f5', '#7ee081', '#b58cff']; let h = '';
    for (let i = 0; i < N; i++) {
      const st = `left:${Math.random() * 100}%;animation-duration:${2.2 + Math.random() * 2}s;animation-delay:${Math.random() * 1.2}s;--dx:${Math.round(Math.random() * 120 - 60)}px;--r:${Math.round(Math.random() * 1400 - 700)}deg;`;
      h += i % 6 === 0 ? `<i style="${st}font-size:30px">⭐</i>` : `<i style="${st}width:12px;height:18px;border-radius:3px;background:${cols[i % 5]}"></i>`;
    }
    box.innerHTML = h; stage.appendChild(box); setTimeout(() => box.remove(), 6000);
  }
  async function finish(r) {
    const stars = r.stars || 0, coins = r.coins || 0;
    host.sfx(stars > 0 ? 'win' : 'bad');
    if (coins) { host.addCoins(coins); refreshCoins(); }
    if (r.park && host.addPark) host.addPark(r.park);
    // egen rekord lagres per spill (høyere poeng er bedre)
    const dat = host.opts && host.opts.data;
    if (dat && r.score > 0 && r.score > (dat.best || 0)) dat.best = Math.round(r.score);
    const txt = r.text || '';
    // topplista for denne leken vises når spillet er over
    let topHtml = '', topSay = '';
    if (host.top && !MG.test) {
      r.topDone = true;
      try {
        const t = await Promise.race([host.top(r), new Promise(ok => setTimeout(() => ok(null), 3000))]);
        if (t) {
          const head = t.rank === 1 ? '🏆 NY REKORD!' : t.rank ? `DU KOM PÅ TOPPLISTA SOM NR. ${t.rank}!` : '';
          topSay = t.rank === 1 ? ' Ny rekord! Du er på førsteplass!' : t.rank ? ` Du kom på topplista som nummer ${t.rank}!` : '';
          topHtml = (head ? `<div class="money" style="font-size:24px;background:#e0457b;color:#fff;margin-top:6px">${head}</div>` : '') + `<div class="mgTop"><h4>🏆 TOPP 10 · ${t.title}</h4>${t.html}</div>`;
        }
      } catch (e) {}
      if (!running) return;
    }
    if (stars > 0 && !MG.test) rain(stars);
    await dialog(`<h3>${stars > 0 ? 'BRA JOBBA!' : 'GODT FORSØK!'}</h3>${starsHtml(stars)}<p>${txt}</p>` +
      (coins ? `<div class="money" style="font-size:30px"><span class="mkr">M</span>+${coins} KR</div>` : '') + (r.park ? `<div class="money" style="font-size:30px;background:#8fd3ff">🏛️ +${r.park} KR TIL PARKKASSA</div>` : '') + topHtml,
      [['SPILL IGJEN 🔁', 2], ['FERDIG', 1]], { sayText: (r.sayText || txt.replace(/<[^>]+>/g, ' ')) + topSay }).then(v => {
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
      const sw = Math.sin(phase || 0) * 7, sh = shirt || '#2f6fd6';
      g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(3, 7, 25, 22, 0, 0, 7); g.fill();
      // sko
      for (const [fx, fy] of [[-8, -sw], [8, sw]]) { g.fillStyle = '#3a2416'; g.beginPath(); g.ellipse(fx, fy - 2, 6.5, 10, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.25)'; g.beginPath(); g.ellipse(fx - 1.5, fy - 7, 3, 3, 0, 0, 7); g.fill(); }
      // armer med ermer og hender
      for (const [hx, hy] of [[-20, 2 + sw * .6], [20, 2 - sw * .6]]) {
        g.fillStyle = D.shadeCol(sh, -0.15); g.beginPath(); g.ellipse(hx * .85, hy * .6 + 2, 6.5, 8, 0, 0, 7); g.fill();
        D.circ(hx, hy, 6, '#f2c29b', '#121736', 2); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(hx - 1.5, hy - 1.5, 2, 0, 7); g.fill();
      }
      // genser med lys og skygge
      const gr = g.createLinearGradient(-21, -10, 21, 16); gr.addColorStop(0, D.shadeCol(sh, 0.3)); gr.addColorStop(.5, sh); gr.addColorStop(1, D.shadeCol(sh, -0.25));
      g.beginPath(); g.ellipse(0, 3, 21, 13, 0, 0, 7); g.fillStyle = gr; g.fill(); g.lineWidth = 3; g.strokeStyle = '#121736'; g.stroke();
      g.strokeStyle = D.shadeCol(sh, -0.3); g.lineWidth = 2; g.beginPath(); g.moveTo(-14, 11); g.quadraticCurveTo(0, 16, 14, 11); g.stroke();
      // ører
      D.circ(-13.5, 0, 3.5, '#f2c29b', '#121736', 1.5); D.circ(13.5, 0, 3.5, '#f2c29b', '#121736', 1.5);
      // hår sett ovenfra med virvel og glans
      const hg = g.createRadialGradient(-4, -5, 2, 0, -1, 15); hg.addColorStop(0, '#a8692e'); hg.addColorStop(1, '#6a3f17');
      D.circ(0, -1, 14, null, '#121736', 3); g.fillStyle = hg; g.beginPath(); g.arc(0, -1, 14, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = '#121736'; g.stroke();
      g.strokeStyle = 'rgba(60,30,10,.6)'; g.lineWidth = 1.5;
      for (let k = 0; k < 7; k++) { const an = k * 0.9; g.beginPath(); g.moveTo(2, 1); g.quadraticCurveTo(2 + Math.cos(an + .6) * 8, 1 + Math.sin(an + .6) * 8, 2 + Math.cos(an) * 12, 1 + Math.sin(an) * 12); g.stroke(); }
      g.fillStyle = 'rgba(255,230,180,.35)'; g.beginPath(); g.ellipse(-5, -7, 5, 3, -0.6, 0, 7); g.fill();
      // lugg foran
      g.fillStyle = '#7a4a1e'; g.beginPath(); g.moveTo(-9, -12); g.quadraticCurveTo(-3, -18, 0, -15); g.quadraticCurveTo(4, -19, 9, -12); g.quadraticCurveTo(0, -10, -9, -12); g.fill();
      g.restore();
    }  };

  // --- grafikk: teksturer, vann, himmel, skygger og partikler (brukes av alle spillene) ---
  // Statiske flater tegnes én gang til et eget bilde og gjenbrukes, så det går raskt også på eldre iPad.
  const LETTM = () => document.body.classList.contains('lett');
  const texCache = {}; let texOwner = null;
  function freeTex(name) {
    if (texOwner === name) return; texOwner = name;
    for (const k in texCache) { const c = texCache[k]; if (c.width * c.height > 250000) { c.width = c.height = 0; delete texCache[k]; } }
  }
  function seeded(seed) { let x = seed * 9301 + 49297; return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; }
  D.tex = (key, w, h, paint) => {
    let c = texCache[key];
    if (!c) {
      // store bakgrunner trenger ikke flere piksler enn skjermen viser
      const k = LETTM() ? 1 : w * h > 400000 ? Math.max(1, Math.min(2, cv.width / LW || 2)) : 2; c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k);
      const cg = c.getContext('2d'); cg.scale(k, k); paint(cg, w, h, seeded(key.length * 131 + w + h * 7)); texCache[key] = c;
    }
    return c;
  };
  D.img = (c, x, y, w, h) => g.drawImage(c, x, y, w, h);
  const shadeCol = (hex, f) => { const n = parseInt(hex.slice(1), 16); let r = n >> 16, gg = (n >> 8) & 255, b = n & 255; const t = f < 0 ? 0 : 255, a = Math.abs(f); r = Math.round(r + (t - r) * a); gg = Math.round(gg + (t - gg) * a); b = Math.round(b + (t - b) * a); return `rgb(${r},${gg},${b})`; };
  D.shadeCol = shadeCol;
  // gress med strå, små blomster og steiner
  D.grass = (x, y, w, h, base, opt = {}) => {
    base = base || '#86c45e';
    D.img(D.tex('gr' + base + w + 'x' + h + (opt.flowers === false ? 'n' : ''), w, h, (c, W, H, R) => {
      const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, shadeCol(base, 0.08)); gr.addColorStop(1, shadeCol(base, -0.12)); c.fillStyle = gr; c.fillRect(0, 0, W, H);
      for (let i = 0; i < W * H / 900; i++) { c.fillStyle = `rgba(${R() < .5 ? '255,255,220' : '20,60,10'},${.025 + R() * .035})`; c.beginPath(); c.ellipse(R() * W, R() * H, 10 + R() * 40, 6 + R() * 20, R() * 3, 0, 7); c.fill(); }
      c.lineCap = 'round';
      for (let i = 0; i < W * H / 160; i++) { const px = R() * W, py = R() * H, l = 4 + R() * 7; c.strokeStyle = R() < .5 ? shadeCol(base, -0.25) : shadeCol(base, 0.22); c.lineWidth = 1.3; c.beginPath(); c.moveTo(px, py); c.lineTo(px + (R() - .5) * 4, py - l); c.stroke(); }
      if (opt.flowers !== false) for (let i = 0; i < W * H / 9000; i++) { const px = R() * W, py = R() * H, col = ['#fff', '#ffcf2e', '#e0457b', '#b58cff'][Math.floor(R() * 4)]; for (let k = 0; k < 5; k++) { c.fillStyle = col; c.beginPath(); c.arc(px + Math.cos(k * 1.26) * 2.6, py + Math.sin(k * 1.26) * 2.6, 2, 0, 7); c.fill(); } c.fillStyle = '#ffb000'; c.beginPath(); c.arc(px, py, 1.4, 0, 7); c.fill(); }
      for (let i = 0; i < W * H / 40000; i++) { const px = R() * W, py = R() * H, rr = 4 + R() * 7; c.fillStyle = 'rgba(0,0,0,.15)'; c.beginPath(); c.ellipse(px + 2, py + 2, rr, rr * .7, 0, 0, 7); c.fill(); c.fillStyle = '#a9a9a2'; c.beginPath(); c.ellipse(px, py, rr, rr * .7, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(px - rr * .3, py - rr * .25, rr * .4, rr * .25, 0, 0, 7); c.fill(); }
    }), x, y, w, h);
  };
  // jord, sand eller grus med småstein
  D.dirt = (x, y, w, h, base) => {
    base = base || '#c9a36b';
    D.img(D.tex('di' + base + w + 'x' + h, w, h, (c, W, H, R) => {
      c.fillStyle = base; c.fillRect(0, 0, W, H);
      for (let i = 0; i < W * H / 500; i++) { c.fillStyle = `rgba(${R() < .5 ? '255,240,200' : '70,40,10'},${.05 + R() * .08})`; c.beginPath(); c.ellipse(R() * W, R() * H, 6 + R() * 26, 4 + R() * 12, R() * 3, 0, 7); c.fill(); }
      for (let i = 0; i < W * H / 300; i++) { const px = R() * W, py = R() * H, rr = 1 + R() * 2.6; c.fillStyle = R() < .5 ? shadeCol(base, -0.3) : shadeCol(base, 0.3); c.beginPath(); c.arc(px, py, rr, 0, 7); c.fill(); }
    }), x, y, w, h);
  };
  // treplanker med årer. dir 'h' gir liggende planker, 'v' stående
  D.wood = (x, y, w, h, base, dir, plank) => {
    base = base || '#b07a45'; dir = dir || 'h'; plank = plank || 34;
    D.img(D.tex('wo' + base + dir + plank + w + 'x' + h, w, h, (c, W, H, R) => {
      const n = Math.ceil((dir === 'h' ? H : W) / plank);
      for (let i = 0; i < n; i++) {
        const f = (R() - .5) * .16, col = f < 0 ? shadeCol(base, f) : shadeCol(base, f);
        const px = dir === 'h' ? 0 : i * plank, py = dir === 'h' ? i * plank : 0, pw = dir === 'h' ? W : plank, ph = dir === 'h' ? plank : H;
        c.fillStyle = col; c.fillRect(px, py, pw, ph);
        c.strokeStyle = shadeCol(base, -0.22); c.lineWidth = 1;
        for (let k = 0; k < 5; k++) { c.globalAlpha = .25 + R() * .25; c.beginPath(); if (dir === 'h') { const yy = py + 4 + R() * (plank - 8); c.moveTo(0, yy); for (let xx = 0; xx < W; xx += 40) c.quadraticCurveTo(xx + 20, yy + (R() - .5) * 5, xx + 40, yy); } else { const xx = px + 4 + R() * (plank - 8); c.moveTo(xx, 0); for (let yy = 0; yy < H; yy += 40) c.quadraticCurveTo(xx + (R() - .5) * 5, yy + 20, xx, yy + 40); } c.stroke(); }
        c.globalAlpha = 1;
        if (R() < .6) { const kx = px + R() * pw, ky = py + R() * ph; c.fillStyle = shadeCol(base, -0.3); c.beginPath(); c.ellipse(kx, ky, 5, 3, dir === 'h' ? 0 : 1.57, 0, 7); c.fill(); }
        c.fillStyle = 'rgba(0,0,0,.28)'; if (dir === 'h') c.fillRect(0, py + ph - 2, W, 2); else c.fillRect(px + pw - 2, 0, 2, H);
        c.fillStyle = 'rgba(255,255,255,.12)'; if (dir === 'h') c.fillRect(0, py, W, 1.5); else c.fillRect(px, 0, 1.5, H);
      }
    }), x, y, w, h);
  };
  // vann med dybde, krusninger som beveger seg og glitter
  D.water = (x, y, w, h, opt = {}) => {
    const top = opt.top || '#6cc3f0', bot = opt.bottom || '#2f7fc1', t = MG.t;
    const base = D.tex('wa' + top + bot + w + 'x' + h, w, h, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, top); gr.addColorStop(1, bot); c.fillStyle = gr; c.fillRect(0, 0, W, H); });
    g.save(); g.beginPath(); if (opt.ellipse) g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 7); else g.rect(x, y, w, h); g.clip();
    D.img(base, x, y, w, h);
    const rip = D.tex('rip' + Math.round(w / 2), 300, 200, (c, W, H, R) => { c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineCap = 'round'; c.lineWidth = 2; for (let i = 0; i < 26; i++) { const px = R() * W, py = R() * H, l = 10 + R() * 22; c.beginPath(); c.moveTo(px, py); c.quadraticCurveTo(px + l / 2, py - 3, px + l, py); c.stroke(); } });
    if (!LETTM()) {
      const ox = (t * 14) % 300, oy = (Math.sin(t * .5) * 6);
      g.globalAlpha = .55;
      for (let yy = y - 200; yy < y + h + 200; yy += 200) for (let xx = x - 300; xx < x + w + 300; xx += 300) D.img(rip, xx + ox, yy + oy, 300, 200);
      g.globalAlpha = .3;
      for (let yy = y - 200; yy < y + h + 200; yy += 200) for (let xx = x - 300; xx < x + w + 300; xx += 300) D.img(rip, xx - ox * .7 + 150, yy + 100 - oy, 300, 200);
      g.globalAlpha = 1;
      // glitter
      for (let i = 0; i < Math.min(30, w * h / 9000); i++) { const a = (Math.sin(t * 2.3 + i * 7.1) + 1) / 2; if (a < .75) continue; const px = x + ((i * 137.5) % w), py = y + ((i * 71.3) % h); g.fillStyle = `rgba(255,255,255,${(a - .75) * 3})`; g.beginPath(); g.moveTo(px, py - 5); g.lineTo(px + 1.5, py); g.lineTo(px, py + 5); g.lineTo(px - 1.5, py); g.fill(); g.beginPath(); g.moveTo(px - 5, py); g.lineTo(px, py + 1.2); g.lineTo(px + 5, py); g.lineTo(px, py - 1.2); g.fill(); }
    }
    g.restore();
    if (opt.shore) { g.save(); g.lineWidth = opt.shoreW || 8; g.strokeStyle = opt.shore; g.beginPath(); if (opt.ellipse) g.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 7); else g.rect(x, y, w, h); g.stroke(); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.55)'; g.beginPath(); if (opt.ellipse) g.ellipse(x + w / 2, y + h / 2, w / 2 - 7, h / 2 - 7, 0, 0, 7); else g.rect(x + 6, y + 6, w - 12, h - 12); g.stroke(); g.restore(); }
  };
  // himmel med solskinn og skyer som driver
  D.sky = (x, y, w, h, opt = {}) => {
    D.img(D.tex('sky' + (opt.top || '') + w + 'x' + h, w, h, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, opt.top || '#5aaeea'); gr.addColorStop(1, opt.bottom || '#d6f0ff'); c.fillStyle = gr; c.fillRect(0, 0, W, H); if (opt.sun !== false) { const sg = c.createRadialGradient(W * .85, H * .2, 0, W * .85, H * .2, H * .9); sg.addColorStop(0, 'rgba(255,250,210,.9)'); sg.addColorStop(.15, 'rgba(255,240,170,.45)'); sg.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = sg; c.fillRect(0, 0, W, H); c.fillStyle = '#fff6c8'; c.beginPath(); c.arc(W * .85, H * .2, Math.min(42, H * .14), 0, 7); c.fill(); } }), x, y, w, h);
    if (opt.clouds === false) return;
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    for (let i = 0; i < (opt.n || 4); i++) { const s = .7 + (i % 3) * .25, cx = x + ((i * 397 + MG.t * (8 + i * 3)) % (w + 300)) - 150, cy = y + 30 + (i * 53) % Math.max(40, h * .45); D.cloud(cx, cy, s); }
    g.restore();
  };
  D.cloud = (x, y, s) => {
    const c = D.tex('cloud', 200, 100, cg => {
      const b = [[46, 62, 25], [86, 46, 35], [130, 54, 29], [158, 66, 20], [68, 68, 23], [110, 68, 24]];
      cg.fillStyle = 'rgba(120,150,190,.35)'; cg.beginPath(); for (const [a, q, r] of b) { cg.moveTo(a + r, q + 6); cg.arc(a, q + 6, r, 0, 7); } cg.fill();
      const gr = cg.createLinearGradient(0, 10, 0, 92); gr.addColorStop(0, '#fff'); gr.addColorStop(.6, '#fff'); gr.addColorStop(1, '#dfeaf8'); cg.fillStyle = gr; cg.beginPath(); for (const [a, q, r] of b) { cg.moveTo(a + r, q); cg.arc(a, q, r, 0, 7); } cg.fill();
    });
    D.img(c, x - 100 * s, y - 45 * s, 200 * s, 100 * s);
  };
  // fjell i lag med snø på toppen
  D.mountains = (y, h, cols, seed) => {
    D.img(D.tex('mt' + y + h + (cols || []).join() + (seed || 0), LW, h, (c, W, H, R) => {
      const layers = cols || ['#9fb7d0', '#6f9a6a', '#4f7f4d'];
      layers.forEach((col, li) => {
        const base = H * (0.35 + li * 0.22), amp = H * (0.45 - li * 0.12);
        const pts = []; let xx = -50; while (xx < W + 100) { pts.push([xx, base - amp * (0.3 + R() * 0.7)]); xx += 120 + R() * 160; }
        c.fillStyle = col; c.beginPath(); c.moveTo(-50, H); for (let i = 0; i < pts.length; i++) { const [px, py] = pts[i]; if (i === 0) c.lineTo(px, py); else { const [qx, qy] = pts[i - 1]; const mx = (px + qx) / 2; c.lineTo(mx, Math.max(py, qy) + amp * .25); c.lineTo(px, py); } } c.lineTo(W + 100, H); c.fill();
        if (li === 0) { c.fillStyle = 'rgba(255,255,255,.9)'; for (const [px, py] of pts) { c.beginPath(); c.moveTo(px, py); c.lineTo(px - 24, py + 26); c.lineTo(px - 10, py + 20); c.lineTo(px, py + 30); c.lineTo(px + 12, py + 20); c.lineTo(px + 24, py + 26); c.fill(); } }
        // lys side
        c.fillStyle = 'rgba(255,255,255,.08)'; for (const [px, py] of pts) { c.beginPath(); c.moveTo(px, py); c.lineTo(px + 90, H); c.lineTo(px + 160, H); c.closePath(); c.fill(); }
        if (li === layers.length - 1) for (let i = 0; i < 40; i++) { const px = R() * W, py = base + R() * (H - base); c.fillStyle = shadeCol(col, -0.25); c.beginPath(); c.moveTo(px, py - 18); c.lineTo(px - 8, py + 4); c.lineTo(px + 8, py + 4); c.fill(); }
      });
    }), 0, y, LW, h);
  };
  // myk skygge under en figur
  D.shadow = (x, y, rx, ry, a) => { g.fillStyle = `rgba(0,0,0,${a || .22})`; g.beginPath(); g.ellipse(x, y, rx, ry || rx * .35, 0, 0, 7); g.fill(); };
  // løvtre eller gran sett fra siden
  D.tree = (x, y, s, kind) => {
    s = s || 1;
    const c = D.tex('tree' + (kind || 'l'), 140, 190, (cg, W, H, R) => {
      cg.fillStyle = 'rgba(0,0,0,.18)'; cg.beginPath(); cg.ellipse(70, 182, 46, 8, 0, 0, 7); cg.fill();
      if (kind === 'gran') {
        cg.fillStyle = '#6b4226'; cg.fillRect(63, 150, 14, 34);
        for (let i = 0; i < 4; i++) { const yy = 30 + i * 32, ww = 26 + i * 15; cg.fillStyle = i % 2 ? '#2f6b3a' : '#357a40'; cg.beginPath(); cg.moveTo(70, yy - 30); cg.lineTo(70 - ww, yy + 30); cg.quadraticCurveTo(70, yy + 38, 70 + ww, yy + 30); cg.fill(); cg.fillStyle = 'rgba(255,255,255,.1)'; cg.beginPath(); cg.moveTo(70, yy - 30); cg.lineTo(70 - ww, yy + 30); cg.lineTo(70 - ww * .4, yy + 30); cg.fill(); }
        return;
      }
      cg.fillStyle = '#6b4226'; cg.beginPath(); cg.moveTo(60, 184); cg.lineTo(64, 110); cg.lineTo(76, 110); cg.lineTo(80, 184); cg.fill();
      cg.strokeStyle = '#6b4226'; cg.lineWidth = 6; cg.beginPath(); cg.moveTo(70, 130); cg.lineTo(46, 104); cg.moveTo(70, 124); cg.lineTo(94, 98); cg.stroke();
      const blobs = [[70, 70, 46], [36, 86, 30], [104, 86, 30], [52, 46, 30], [92, 46, 30], [70, 104, 30]];
      cg.fillStyle = '#3f7f3a'; for (const [a, b, r] of blobs) { cg.beginPath(); cg.arc(a, b + 4, r, 0, 7); cg.fill(); }
      cg.fillStyle = '#58a24a'; for (const [a, b, r] of blobs) { cg.beginPath(); cg.arc(a - 2, b - 2, r * .9, 0, 7); cg.fill(); }
      cg.fillStyle = 'rgba(255,255,200,.25)'; for (const [a, b, r] of blobs) { cg.beginPath(); cg.arc(a - r * .3, b - r * .35, r * .45, 0, 7); cg.fill(); }
      for (let i = 0; i < 40; i++) { cg.fillStyle = R() < .5 ? 'rgba(30,70,25,.35)' : 'rgba(200,240,150,.3)'; cg.beginPath(); cg.arc(26 + R() * 88, 22 + R() * 100, 3 + R() * 4, 0, 7); cg.fill(); }
    });
    D.img(c, x - 70 * s, y - 184 * s, 140 * s, 190 * s);
  };
  // busk sett ovenfra
  D.bush = (x, y, r, col) => {
    const c = D.tex('bush' + (col || ''), 100, 100, (cg, W, H, R) => {
      const base = col || '#4f9a43';
      cg.fillStyle = 'rgba(0,0,0,.2)'; cg.beginPath(); cg.arc(54, 56, 42, 0, 7); cg.fill();
      for (let i = 0; i < 9; i++) { const a = i * .7, d = i ? 22 : 0; cg.fillStyle = shadeCol(base, -0.12); cg.beginPath(); cg.arc(50 + Math.cos(a) * d, 50 + Math.sin(a) * d, 22, 0, 7); cg.fill(); }
      for (let i = 0; i < 9; i++) { const a = i * .7, d = i ? 20 : 0; cg.fillStyle = base; cg.beginPath(); cg.arc(48 + Math.cos(a) * d, 48 + Math.sin(a) * d, 18, 0, 7); cg.fill(); }
      for (let i = 0; i < 30; i++) { cg.fillStyle = R() < .5 ? 'rgba(255,255,210,.25)' : 'rgba(0,40,0,.2)'; cg.beginPath(); cg.arc(15 + R() * 66, 15 + R() * 66, 3 + R() * 4, 0, 7); cg.fill(); }
    });
    D.img(c, x - r, y - r, r * 2, r * 2);
  };
  // mørkere kanter, gir dybde
  D.vignette = (a) => {
    if (LETTM()) return;
    D.img(D.tex('vig' + (a || .3), LW, LH, (c, W, H) => { const gr = c.createRadialGradient(W / 2, H / 2, H * .45, W / 2, H / 2, H * .95); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, `rgba(10,20,40,${a || .3})`); c.fillStyle = gr; c.fillRect(0, 0, W, H); }), 0, 0, LW, LH);
  };
  // glans på en flate (lys ovenfra)
  D.gloss = (x, y, w, h, r, a) => { const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, `rgba(255,255,255,${a || .35})`); gr.addColorStop(.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.12)'); g.fillStyle = gr; g.beginPath(); g.roundRect(x, y, w, h, r || 0); g.fill(); };

  // --- partikler ---
  const parts = [];
  const FX = MG.fx = {
    // kind: spark, star, splash, chip, coin, puff, leaf, confetti, crumb
    burst(x, y, o = {}) {
      const kind = o.kind || 'spark', n = LETTM() ? Math.ceil((o.n || 12) / 2) : (o.n || 12);
      const cols = o.colors || { spark: ['#fff6a8', '#ffcf2e', '#fff'], star: ['#ffcf2e', '#fff1a0'], splash: ['#dff4ff', '#9fd8ff', '#fff'], chip: ['#d9a96b', '#b07a45', '#f0cf98'], coin: ['#ffcf2e'], puff: ['#fff', '#e8e8e8'], leaf: ['#58a24a', '#7fc45f', '#3f7f3a'], confetti: ['#e0457b', '#ffcf2e', '#3fa9f5', '#7ee081', '#b58cff'], crumb: ['#e0b070', '#c98d45'] }[kind];
      for (let i = 0; i < n; i++) {
        const a = o.dir != null ? o.dir + (Math.random() - .5) * (o.spread || 1.4) : Math.random() * 6.283, sp = (o.speed || 260) * (.4 + Math.random() * .8);
        parts.push({ kind, x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (o.up || 0), g: o.grav != null ? o.grav : (kind === 'puff' || kind === 'spark' || kind === 'star' ? 60 : 700), life: (o.life || .9) * (.6 + Math.random() * .6), age: 0, r: (o.size || 1) * (kind === 'puff' ? 10 + Math.random() * 10 : kind === 'coin' ? 9 : kind === 'chip' ? 5 + Math.random() * 5 : 3 + Math.random() * 4), col: cols[i % cols.length], rot: Math.random() * 6, vr: (Math.random() - .5) * 14 });
      }
      if (parts.length > 400) parts.splice(0, parts.length - 400);
    },
    // en tekst som flyter opp, for eksempel +3 KR
    float(x, y, text, col) { parts.push({ kind: 'text', x, y, vx: 0, vy: -70, g: 0, life: 1.2, age: 0, text, col: col || '#ffcf2e', r: 30, rot: 0, vr: 0 }); },
    ring(x, y, col, r) { parts.push({ kind: 'ring', x, y, vx: 0, vy: 0, g: 0, life: .6, age: 0, r: r || 50, col: col || '#fff', rot: 0, vr: 0 }); },
    clear() { parts.length = 0; },
    step(dt) {
      for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.age += dt; if (p.age >= p.life) { parts.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; if (p.kind === 'puff') { p.vx *= .94; p.vy *= .94; } }
    },
    draw() {
      for (const p of parts) {
        const k = p.age / p.life, a = 1 - k;
        g.save(); g.globalAlpha = Math.max(0, Math.min(1, a * 1.4)); g.translate(p.x, p.y); g.rotate(p.rot);
        switch (p.kind) {
          case 'star': case 'spark': { const r = p.r * (p.kind === 'star' ? 2 : 1.3) * (1 - k * .4); g.fillStyle = p.col; g.beginPath(); for (let j = 0; j < 10; j++) { const rr = j % 2 ? r * .4 : r, an = j * Math.PI / 5; g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } g.fill(); break; }
          case 'splash': g.fillStyle = p.col; g.beginPath(); g.ellipse(0, 0, p.r, p.r * 1.3, 0, 0, 7); g.fill(); break;
          case 'chip': g.fillStyle = p.col; g.fillRect(-p.r, -p.r * .4, p.r * 2, p.r * .8); g.fillStyle = 'rgba(0,0,0,.2)'; g.fillRect(-p.r, p.r * .15, p.r * 2, p.r * .25); break;
          case 'coin': g.scale(Math.abs(Math.cos(p.rot * 2)) * .9 + .1, 1); g.fillStyle = '#a07c1c'; g.beginPath(); g.arc(0, 1.5, p.r, 0, 7); g.fill(); g.fillStyle = '#ffcf2e'; g.beginPath(); g.arc(0, 0, p.r, 0, 7); g.fill(); g.fillStyle = '#fff3b0'; g.beginPath(); g.arc(-p.r * .3, -p.r * .3, p.r * .35, 0, 7); g.fill(); break;
          case 'puff': g.fillStyle = p.col; g.globalAlpha *= .7; g.beginPath(); g.arc(0, 0, p.r * (1 + k), 0, 7); g.fill(); break;
          case 'leaf': g.fillStyle = p.col; g.beginPath(); g.ellipse(0, 0, p.r * 1.6, p.r * .7, 0, 0, 7); g.fill(); break;
          case 'confetti': g.fillStyle = p.col; g.fillRect(-p.r, -p.r * .5, p.r * 2, p.r); break;
          case 'crumb': g.fillStyle = p.col; g.beginPath(); g.arc(0, 0, p.r * .8, 0, 7); g.fill(); break;
          case 'ring': g.rotate(-p.rot); g.strokeStyle = p.col; g.lineWidth = 6 * a; g.beginPath(); g.arc(0, 0, p.r * (.3 + k), 0, 7); g.stroke(); break;
          case 'text': g.rotate(-p.rot); g.font = `900 ${p.r}px "Trebuchet MS", system-ui, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = '#121736'; g.strokeText(p.text, 0, 0); g.fillStyle = p.col; g.fillText(p.text, 0, 0); break;
        }
        g.restore();
      }
    }
  };
  MG.t = 0;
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

  // effekter der man nettopp trykket, når spillet spiller en lyd
  function autoFx(k) {
    if (game && game.noAutoFx) return;
    if (!lastTap || performance.now() - lastTap[2] > 700) return;
    const [x, y] = lastTap;
    if (k === 'coin') { FX.burst(x, y, { kind: 'coin', n: 6, speed: 300, up: 250 }); FX.burst(x, y, { kind: 'spark', n: 8, speed: 180 }); }
    else if (k === 'win' || k === 'good' || k === 'ok') { FX.burst(x, y, { kind: 'star', n: 9, speed: 220 }); FX.ring(x, y, '#ffcf2e', 60); }
    else if (k === 'bad') FX.burst(x, y, { kind: 'puff', n: 6, speed: 90 });
  }
  // --- åpne et spill ---
  MG.open = function (name, h) {
    freeTex(name);
    host = h; game = Object.create(MG.games[name]);
    $('mgTitle').textContent = (h.title || game.title || '').toUpperCase();
    root.style.display = 'flex'; document.body.classList.add('mgOpen'); root.classList.remove('mgIn'); void root.offsetWidth; root.classList.add('mgIn'); ui.innerHTML = ''; dlgOpen = false; fit(); refreshCoins();
    const api = {
      g, LW, LH, D, dialog, ask, firstTry: () => lastFirst, finish, coinsHtml, cheer, cancelDialog,
      panel: el => { dlgOpen = true; ui.innerHTML = ''; ui.appendChild(el); }, clearPanel: () => { ui.innerHTML = ''; dlgOpen = false; }, say: h.say, sfx: (k, ...rest) => { autoFx(k); return h.sfx(k, ...rest); }, refreshCoins,
      coins: () => h.getCoins(), addCoins: n => { h.addCoins(n); refreshCoins(); },
      math: () => h.getMath(), mathResult: ok => h.mathResult(ok), apply: eff => h.apply(eff),
      shirt: h.shirt, opts: h.opts || {}, close,
      // egen rekord og antall stjerner fra før: spillene blir litt vanskeligere for hver stjerne
      best: () => ((h.opts || {}).data || {}).best || 0, level: () => Math.min(3, (h.opts || {}).stars || 0),
      bestBadge(x, y, score) {
        const b = ((h.opts || {}).data || {}).best || 0; if (!b) return;
        const ny = score > b, t = ny ? '🏆 NY REKORD!' : `🏆 REKORD ${b} · ${b - score + 1} IGJEN`;
        D.label(t, x, y, 20, ny ? '#ffcf2e' : 'rgba(18,23,54,.8)', ny ? '#121736' : '#fff');
      }
    };
    game.api = api; MG.cur = game; FX.clear();
    api.fx = FX;
    running = true; last = performance.now();
    return new Promise(ok => { resolveFn = ok; game.init(api); requestAnimationFrame(loop); });
  };
  MG.isOpen = () => running;
})();
