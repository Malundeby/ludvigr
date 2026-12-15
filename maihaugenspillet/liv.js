// Liv på kartet (brukes av begge Maihaugenspillene): dyr man kan trykke på og få som venner, og fotspor etter figuren.
// Trykk på et dyr: det hopper, blir glad og følger etter en stund. Den første gangen får man 3 kr, og når alle er venner, 25 kr.
// LIV.init(h): h = { view, S, W, H, blocked(map,x,y), free(map,x,y), toast, sfx, say, earn(n), G(), save(), season: 'vinter' | 'sommer', lett(), hidden() }
window.LIV = (() => {
  const ALLE = {
    vinter: [['🐇', 'HAREN', 34], ['🐿️', 'EKORNET', 32], ['🦌', 'REINSDYRET', 52], ['🐕', 'HUNDEN', 38], ['🐈', 'KATTEN', 36], ['🦉', 'UGLA', 34]],
    sommer: [['🐑', 'SAUEN', 44], ['🐓', 'HANEN', 36], ['🐖', 'GRISEN', 42], ['🐄', 'KUA', 54], ['🦆', 'ANDA', 32], ['🐕', 'HUNDEN', 38], ['🐈', 'KATTEN', 36], ['🐎', 'HESTEN', 54]]
  };
  const LYD = { '🐈': 'mjau', '🐑': 'bae', '🐿️': 'pip', '🐇': 'pip', '🦆': 'tut', '🐓': 'pip' };
  let h, K, cv, g, map = null, dyr = [], spor = [], fx = [], lastX = 0, lastY = 0, side = 1, t = 0, drawn = false;
  const rnd = (a, b) => a + Math.random() * (b - a);
  function init(o) {
    h = o; K = ALLE[o.season]; cv = document.createElement('canvas'); cv.id = 'livCv'; cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none'; o.view.appendChild(cv); g = cv.getContext('2d');
    return { frame, tap };
  }
  const kinds = m => { const n = parseInt(String(m).replace(/\D/g, ''), 10) || 1, k = h.lett() ? 2 : 3, out = []; for (let i = 0; i < k; i++) out.push(K[(n * 2 + i) % K.length]); return out; };
  function enter(m) {
    map = m; spor = []; fx = []; const S = h.S, fol = dyr.filter(d => d.fol > 0);
    // venner som følger etter, blir med over til neste kart
    for (const d of fol) { d.x = S.x + rnd(-30, 30); d.y = S.y + rnd(-30, 30); }
    dyr = fol; for (const k of kinds(m)) { if (dyr.some(d => d.k === k)) continue; const [x, y] = h.free(m, rnd(160, h.W - 160), rnd(160, h.H - 160)); dyr.push({ k, x, y, hx: x, hy: y, tx: x, ty: y, wait: rnd(0, 3), hop: 0, fol: 0, ph: rnd(0, 6), dir: 1, hi: 0 }); }
    lastX = S.x; lastY = S.y;
  }
  function tap(x, y) {
    let b = null, bd = 46; for (const d of dyr) { const q = Math.hypot(d.x - x, d.y - 14 - y); if (q < bd) { bd = q; b = d; } }
    if (!b) return false;
    const G = h.G(), v = G.venner = G.venner || [], nm = b.k[1], ny = !v.includes(nm); b.hop = 1; b.fol = 25;
    for (let i = 0; i < 5; i++) fx.push({ ch: i % 2 ? '💛' : '❤️', x: b.x + rnd(-16, 16), y: b.y - 34, t: -i * .12, dx: rnd(-18, 18) });
    h.sfx(LYD[b.k[0]] || 'good');
    if (ny) {
      v.push(nm); const alle = K.every(k => v.includes(k[1])); h.earn(alle ? 28 : 3); h.sfx('coin');
      h.toast(alle ? `🎉 ALLE DYRENE ER VENNENE DINE!<br>+28 KR` : `${b.k[0]} ${nm} BLE VENNEN DIN!<br>${v.length} AV ${K.length} VENNER · +3 KR`, 3000); h.say(alle ? 'Alle dyrene er vennene dine!' : 'Du fikk en ny venn!');
    } else h.save();
    return true;
  }
  function frame(dt, scale, camX, camY) {
    const S = h.S; t += dt;
    if (h.hidden()) { if (drawn) { g.clearRect(0, 0, cv.width, cv.height); drawn = false; } return; }
    if (map !== S.map) enter(S.map);
    const lett = h.lett(), w = innerWidth, hh = innerHeight, dpr = lett ? 1 : Math.min(1.5, devicePixelRatio || 1);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(hh * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(hh * dpr); }
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); drawn = true; const z = scale * dpr; g.setTransform(z, 0, 0, z, -camX * z, -camY * z);
    // fotspor
    const st = Math.hypot(S.x - lastX, S.y - lastY);
    if (st > 60) { lastX = S.x; lastY = S.y; } else if (st > 17) { const a = Math.atan2(S.y - lastY, S.x - lastX); side = -side; if (!lett) { spor.push({ x: lastX - Math.sin(a) * 7 * side, y: lastY + Math.cos(a) * 7 * side + 6, a, t: 0 }); if (spor.length > 46) spor.shift(); } lastX = S.x; lastY = S.y; }
    g.fillStyle = h.season === 'vinter' ? '#7d97c0' : '#5c4a24';
    for (const p of spor) { p.t += dt; const k = Math.min(1, p.t * 3) * Math.max(0, 1 - p.t / 10); if (k <= 0) continue; g.globalAlpha = k * (h.season === 'vinter' ? .42 : .16); g.beginPath(); g.ellipse(p.x, p.y, 6.5, 3.6, p.a, 0, 7); g.fill(); }
    g.globalAlpha = 1;
    // dyrene
    let i = 0;
    for (const d of dyr.slice().sort((a, b) => a.y - b.y)) {
      const near = Math.hypot(S.x - d.x, S.y - d.y); d.hop = Math.max(0, d.hop - dt * 1.3); let sp = 0;
      if (d.fol > 0) { d.fol -= dt; i++; const gap = 34 + i * 26; if (near > gap) { d.tx = S.x; d.ty = S.y + 4; sp = Math.min(330, 60 + (near - gap) * 3); } if (d.fol <= 0) { d.hx = d.x; d.hy = d.y; } }
      else if (near < 74) { if (!d.hi) { d.hi = 1; d.hop = .6; } d.dir = S.x < d.x ? 1 : -1; d.wait = .6; }
      else { if (near > 130) d.hi = 0; if (Math.hypot(d.tx - d.x, d.ty - d.y) < 6) { d.wait -= dt; if (d.wait < 0) { d.wait = rnd(1.2, 4.5); for (let k = 0; k < 6; k++) { const x = d.hx + rnd(-130, 130), y = d.hy + rnd(-90, 90); if (x > 40 && x < h.W - 40 && y > 60 && y < h.H - 40 && !h.blocked(map, x, y)) { d.tx = x; d.ty = y; break; } } } } else sp = 46; }
      if (sp > 0) { const dx = d.tx - d.x, dy = d.ty - d.y, q = Math.hypot(dx, dy) || 1, nx = d.x + dx / q * Math.min(q, sp * dt), ny = d.y + dy / q * Math.min(q, sp * dt); if (d.fol > 0 || !h.blocked(map, nx, ny)) { d.x = nx; d.y = ny; } else { d.tx = d.x; d.ty = d.y; } if (Math.abs(dx) > 3) d.dir = dx < 0 ? 1 : -1; d.ph += dt * (8 + sp * .05); }
      const s = d.k[2], up = (sp > 0 ? Math.abs(Math.sin(d.ph)) * 9 : 0) + Math.abs(Math.sin(d.hop * 9)) * d.hop * 34;
      g.fillStyle = 'rgba(30,50,90,.2)'; g.beginPath(); g.ellipse(d.x, d.y + 3, s * .42, s * .13, 0, 0, 7); g.fill();
      g.save(); g.translate(d.x, d.y - s * .42 - up); g.scale(d.dir, 1); if (sp > 0) g.rotate(Math.sin(d.ph) * .07); MG.emo(g, d.k[0], 0, 0, s); g.restore();
    }
    for (const f of fx) { f.t += dt; if (f.t < 0) continue; g.globalAlpha = Math.max(0, 1 - f.t / 1.3); MG.emo(g, f.ch, f.x + f.dx * f.t, f.y - f.t * 46, 20); } g.globalAlpha = 1; fx = fx.filter(f => f.t < 1.3);
  }
  return { init };
})();
