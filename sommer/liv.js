// Liv på kartet (brukes av begge Maihaugenspillene): dyr man kan trykke på og få som venner, og fotspor etter figuren.
// Trykk på et dyr: det hopper, blir glad og følger etter en stund. Den første gangen får man 3 kr, og når alle er venner, 25 kr.
// Alt er små elementer inne i #world, så de flytter seg sammen med kartet. Ikke bruk et lerret over hele skjermen her: det hakker på iPad.
// LIV.init(h): h = { world, before, S, W, H, blocked(map,x,y), free(map,x,y), toast, sfx, say, earn(n), G(), save(), season: 'vinter' | 'sommer', lett(), hidden() }
window.LIV = (() => {
  const ALLE = {
    vinter: [['🐇', 'HAREN', 34], ['🐿️', 'EKORNET', 32], ['🦌', 'REINSDYRET', 52], ['🐕', 'HUNDEN', 38], ['🐈', 'KATTEN', 36], ['🦉', 'UGLA', 34]],
    sommer: [['🐑', 'SAUEN', 44], ['🐓', 'HANEN', 36], ['🐖', 'GRISEN', 42], ['🐄', 'KUA', 54], ['🦆', 'ANDA', 32], ['🐕', 'HUNDEN', 38], ['🐈', 'KATTEN', 36], ['🐎', 'HESTEN', 54]]
  };
  const LYD = { '🐈': 'mjau', '🐑': 'bae', '🐿️': 'pip', '🐇': 'pip', '🦆': 'tut', '🐓': 'pip' }, NSPOR = 10;
  let h, K, box, map = null, dyr = [], spor = [], si = 0, lastX = 0, lastY = 0, side = 1, shown = true;
  const rnd = (a, b) => a + Math.random() * (b - a);
  function init(o) {
    h = o; K = ALLE[o.season];
    const st = document.createElement('style'), v = o.season === 'vinter';
    st.textContent = `.livD { will-change: transform; } .livD, .livD b { position: absolute; left: 0; top: 0; font-weight: normal; line-height: 1; pointer-events: none; }
      .livD i { position: absolute; border-radius: 50%; background: rgba(30,50,90,.2); }
      .livS { position: absolute; left: -7px; top: -4px; width: 14px; height: 8px; border-radius: 50%; background: ${v ? '#7d97c0' : '#5c4a24'}; opacity: 0; will-change: transform; pointer-events: none; }
      .livH { position: absolute; font-size: 20px; line-height: 1; opacity: 0; animation: livH 1.3s ease-out; pointer-events: none; will-change: transform, opacity; }
      @keyframes livH { 0% { opacity: 1; transform: none; } 100% { opacity: 0; transform: translateY(-56px); } }`;
    document.head.appendChild(st);
    box = document.createElement('div'); o.world.insertBefore(box, o.before);
    return { frame, tap };
  }
  const kinds = m => { const n = parseInt(String(m).replace(/\D/g, ''), 10) || 1, k = h.lett() ? 2 : 3, out = []; for (let i = 0; i < k; i++) out.push(K[(n * 2 + i) % K.length]); return out; };
  function lag(k, x, y) {
    const s = k[2], el = document.createElement('div'); el.className = 'livD';
    el.innerHTML = `<i style="left:${-s * .42}px;top:${-s * .1}px;width:${s * .84}px;height:${s * .26}px"></i><b style="font-size:${s}px;left:${-s * .62}px;top:${-s}px;width:${s * 1.24}px;text-align:center">${k[0]}</b>`;
    box.appendChild(el); return { k, el, b: el.lastChild, x, y, hx: x, hy: y, tx: x, ty: y, wait: rnd(0, 3), hop: 0, fol: 0, ph: 0, dir: 1, hi: 0, p: '', q: '' };
  }
  function enter(m) {
    map = m; const S = h.S;
    for (const e of spor) e.style.opacity = 0;
    // venner som følger etter, blir med over til neste kart
    dyr = dyr.filter(d => { if (d.fol > 0) { d.x = S.x + rnd(-30, 30); d.y = S.y + rnd(-30, 30); return true; } d.el.remove(); return false; });
    for (const k of kinds(m)) { if (dyr.some(d => d.k === k)) continue; const [x, y] = h.free(m, rnd(160, h.W - 160), rnd(160, h.H - 160)); dyr.push(lag(k, x, y)); }
    lastX = S.x; lastY = S.y;
  }
  function tap(x, y) {
    let b = null, bd = 46; for (const d of dyr) { const q = Math.hypot(d.x - x, d.y - 14 - y); if (q < bd) { bd = q; b = d; } }
    if (!b || !shown) return false;
    const G = h.G(), v = G.venner = G.venner || [], nm = b.k[1], ny = !v.includes(nm); b.hop = 1; b.fol = 25;
    for (let i = 0; i < 4; i++) { const e = document.createElement('div'); e.className = 'livH'; e.textContent = i % 2 ? '💛' : '❤️'; e.style.left = b.x + rnd(-26, 10) + 'px'; e.style.top = b.y - 50 + 'px'; e.style.animationDelay = i * .12 + 's'; box.appendChild(e); setTimeout(() => e.remove(), 1900); }
    h.sfx(LYD[b.k[0]] || 'good');
    if (ny) {
      v.push(nm); const alle = K.every(k => v.includes(k[1])); h.earn(alle ? 28 : 3); h.sfx('coin');
      h.toast(alle ? `🎉 ALLE DYRENE ER VENNENE DINE!<br>+28 KR` : `${b.k[0]} ${nm} BLE VENNEN DIN!<br>${v.length} AV ${K.length} VENNER · +3 KR`, 3000); h.say(alle ? 'Alle dyrene er vennene dine!' : 'Du fikk en ny venn!');
    } else h.save();
    return true;
  }
  function fotspor(x, y, a) {
    let e = spor[si]; if (!e) { e = spor[si] = document.createElement('div'); e.className = 'livS'; box.insertBefore(e, box.firstChild); }
    si = (si + 1) % NSPOR; e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${a.toFixed(2)}rad)`; e.style.opacity = h.season === 'vinter' ? .42 : .16;
    // ingen animasjon: de to eldste sporene blir svakere for hvert skritt
    const o = spor[(si + 1) % NSPOR], o2 = spor[si]; if (o) o.style.opacity = h.season === 'vinter' ? .22 : .08; if (o2) o2.style.opacity = 0;
  }
  function frame(dt) {
    const S = h.S, vis = !h.hidden();
    if (vis !== shown) { shown = vis; box.style.display = vis ? '' : 'none'; }
    if (!vis) return;
    if (map !== S.map) enter(S.map);
    const st = Math.hypot(S.x - lastX, S.y - lastY);
    if (st > 60) { lastX = S.x; lastY = S.y; } else if (st > 24) { if (!h.lett()) { const a = Math.atan2(S.y - lastY, S.x - lastX); side = -side; fotspor(lastX - Math.sin(a) * 7 * side, lastY + Math.cos(a) * 7 * side + 6, a); } lastX = S.x; lastY = S.y; }
    let i = 0;
    for (const d of dyr) {
      const near = Math.hypot(S.x - d.x, S.y - d.y); d.hop = Math.max(0, d.hop - dt * 1.3); let sp = 0;
      if (d.fol > 0) { d.fol -= dt; i++; const gap = 34 + i * 26; if (near > gap) { d.tx = S.x; d.ty = S.y + 4; sp = Math.min(330, 60 + (near - gap) * 3); } if (d.fol <= 0) { d.hx = d.x; d.hy = d.y; } }
      else if (near < 74) { if (!d.hi) { d.hi = 1; d.hop = .6; } d.dir = S.x < d.x ? 1 : -1; d.wait = .6; }
      else { if (near > 130) d.hi = 0; if (Math.hypot(d.tx - d.x, d.ty - d.y) < 6) { d.wait -= dt; if (d.wait < 0) { d.wait = rnd(1.2, 4.5); for (let k = 0; k < 6; k++) { const x = d.hx + rnd(-130, 130), y = d.hy + rnd(-90, 90); if (x > 40 && x < h.W - 40 && y > 60 && y < h.H - 40 && !h.blocked(map, x, y)) { d.tx = x; d.ty = y; break; } } } } else sp = 46; }
      if (sp > 0) { const dx = d.tx - d.x, dy = d.ty - d.y, q = Math.hypot(dx, dy) || 1, nx = d.x + dx / q * Math.min(q, sp * dt), ny = d.y + dy / q * Math.min(q, sp * dt); if (d.fol > 0 || !h.blocked(map, nx, ny)) { d.x = nx; d.y = ny; } else { d.tx = d.x; d.ty = d.y; } if (Math.abs(dx) > 3) d.dir = dx < 0 ? 1 : -1; d.ph += dt * (8 + sp * .05); }
      const up = (sp > 0 ? Math.abs(Math.sin(d.ph)) * 9 : 0) + Math.abs(Math.sin(d.hop * 9)) * d.hop * 34;
      // skriv bare når noe er forandret
      const p = `translate(${d.x.toFixed(1)}px,${d.y.toFixed(1)}px)`, q = `translateY(${(-up).toFixed(1)}px) scaleX(${d.dir})`;
      if (p !== d.p) { d.p = p; d.el.style.transform = p; } if (q !== d.q) { d.q = q; d.b.style.transform = q; }
    }
  }
  return { init };
})();
