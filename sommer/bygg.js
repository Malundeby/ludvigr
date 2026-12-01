// Byggeområdet (Nybygda og Ludvigs bygd), parkkassa og besøkende som går rundt.
(() => {
  const CELL = 50, CW = 32, CH = 22;
  const CAT = {
    vei: { name: 'VEI', em: '🟫', w: 1, h: 1, cost: 2, block: false },
    blomst: { name: 'BLOMST', em: '🌷', w: 1, h: 1, cost: 2, block: false },
    gjerde: { name: 'GJERDE', em: '🪵', w: 1, h: 1, cost: 3, block: true },
    tre: { name: 'TRE', em: '🌳', w: 1, h: 1, cost: 5, block: true },
    utedo: { name: 'UTEDO', em: '🚽', w: 1, h: 1, cost: 20, block: true },
    stabbur: { name: 'STABBUR', em: '🛖', w: 2, h: 2, cost: 30, block: true },
    kiosk: { name: 'KIOSK', em: '🏪', w: 2, h: 2, cost: 40, block: true },
    tommer: { name: 'TØMMERHUS', em: '🏠', w: 3, h: 2, cost: 40, block: true },
    byhus: { name: 'BYHUS', em: '🏡', w: 3, h: 2, cost: 50, block: true },
    laave: { name: 'LÅVE', em: '🏚️', w: 4, h: 3, cost: 60, block: true },
    // låses opp av felles parkmål (goal = hvilket mål som må være nådd)
    karusell: { name: 'KARUSELL', em: '🎠', w: 3, h: 3, cost: 80, block: true, goal: 1 },
    huske: { name: 'LEKEPLASS', em: '🎈', w: 3, h: 2, cost: 60, block: true, goal: 2 },
    fontene: { name: 'FONTENE', em: '⛲', w: 2, h: 2, cost: 50, block: true, goal: 3 }
  };
  const HOUSES = ['stabbur', 'kiosk', 'tommer', 'byhus', 'laave', 'karusell', 'huske', 'fontene'];
  const GOALS = [500, 1000, 2000, 4000, 8000, 16000];
  const goalLevel = e => { let n = 0; while (n < GOALS.length && e >= GOALS[n]) n++; return n; };
  const BUILD_MAPS = ['kart5', 'kart6'];
  const FOREST = { kart5: [[0, 0, 1600, 150], [0, 0, 140, 1100]], kart6: [[0, 0, 1600, 150], [1460, 0, 140, 1100]] };
  const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

  window.Bygg = { CAT, BUILD_MAPS, FOREST, GOALS, goalLevel, init };

  function init(h) {
    const { $, D, W, H } = h;
    let items = {}, cash = 100, earned = 0, ver = -1, pendingOps = [], pendingPark = 0, active = false, tool = 'vei', sel = null, painting = false, lastCell = null;
    const store = { get: (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

    // --- data ---
    async function load() {
      if (h.online()) {
        try { const r = await fetch('/api/sommer?bygg=1', { cache: 'no-store' }); if (r.ok) { const j = await r.json(); items = j.items || {}; cash = j.cash; ver = j.ver; setEarned(j.earned || 0); afterChange(); return; } } catch (e) {}
      }
      const l = store.get('mh-bygg', null); if (l) { items = l.items || {}; cash = l.cash; if (l.earned != null) setEarned(l.earned); } setEarned(earned); afterChange();
    }
    function saveLocal() { if (!h.online()) store.set('mh-bygg', { items, cash, earned }); }
    let goalShown = false;
    function setEarned(e) { if (e === earned && goalShown) return; earned = e; goalShown = true; if (h.goal) h.goal(earned); if (active) hud(); }
    const unlocked = t => !CAT[t].goal || goalLevel(earned) >= CAT[t].goal;
    function dims(it) { const c = CAT[it.t]; return it.r % 2 ? [c.h, c.w] : [c.w, c.h]; }
    function rectPx(it) { const [w, hh] = dims(it); return [it.x * CELL, it.y * CELL, w * CELL, hh * CELL]; }
    function onMap(m) { return Object.entries(items).filter(([, it]) => it.m === m); }
    function afterChange() {
      for (const m of BUILD_MAPS) {
        if (!D[m]) continue;
        D[m].col.rects = FOREST[m].slice();
        for (const [, it] of onMap(m)) if (CAT[it.t] && CAT[it.t].block) { const [x, y, w, hh] = rectPx(it); D[m].col.rects.push([x + 4, y + 4, w - 8, hh - 8]); }
      }
      render(); h.changed(); saveLocal();
    }
    function houseCount() { return Object.values(items).filter(it => HOUSES.includes(it.t)).length; }

    // --- tegning ---
    function svgFor(it, id) {
      const c = CAT[it.t], w = c.w * CELL, hh = c.h * CELL, rnd = hash(id);
      const pick = a => a[rnd % a.length];
      if (it.t === 'tre') return `<svg width="${w}" height="${hh}"><circle cx="29" cy="30" r="21" fill="#000" opacity=".16"/><circle cx="25" cy="25" r="21" fill="#3f8a3a"/><circle cx="19" cy="19" r="11" fill="#56a24c"/></svg>`;
      if (it.t === 'blomst') return `<svg width="${w}" height="${hh}">${[[12, 14, '#e0457b'], [32, 12, '#ffcf2e'], [22, 30, '#fff'], [38, 34, '#b48ee0'], [10, 38, '#ff7a3d']].map(([x, y, f]) => `<circle cx="${x}" cy="${y}" r="6" fill="${f}" stroke="#3e7a3e" stroke-width="1.5"/><circle cx="${x}" cy="${y}" r="2" fill="#a07c1c"/>`).join('')}</svg>`;
      if (it.t === 'gjerde') return `<svg width="${w}" height="${hh}"><rect x="0" y="20" width="50" height="5" fill="#a77a4a"/><rect x="0" y="30" width="50" height="5" fill="#a77a4a"/>${[4, 22, 40].map(x => `<rect x="${x}" y="12" width="6" height="28" rx="2" fill="#8a5a2a" stroke="#5a3414"/>`).join('')}</svg>`;
      if (it.t === 'utedo') return `<svg viewBox="0 0 50 60" width="${w}" height="${hh}"><rect x="5" y="8" width="46" height="56" rx="3" fill="#000" opacity=".2"/><rect x="0" y="0" width="50" height="34" fill="#6d5136" stroke="#3e2c1c" stroke-width="3"/><rect x="2" y="32" width="46" height="27" fill="#b5523b" stroke="#6b2f22" stroke-width="2.5"/><rect x="16" y="35" width="18" height="24" fill="#8a3e2c"/><path d="M25 41 c-3-3-7 0-4 3 l4 4 l4-4 c3-3-1-6-4-3z" fill="#ffcf2e"/></svg>`;
      if (it.t === 'karusell') {
        let s = `<svg width="${w}" height="${hh}"><circle cx="${w / 2 + 5}" cy="${hh / 2 + 6}" r="${w / 2 - 6}" fill="#000" opacity=".18"/><circle cx="${w / 2}" cy="${hh / 2}" r="${w / 2 - 6}" fill="#ffcf2e" stroke="#a07c1c" stroke-width="3"/>`;
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x2 = w / 2 + Math.cos(a) * (w / 2 - 6), y2 = hh / 2 + Math.sin(a) * (hh / 2 - 6); s += `<path d="M${w / 2} ${hh / 2} L${x2} ${y2} A${w / 2 - 6} ${w / 2 - 6} 0 0 1 ${w / 2 + Math.cos(a + Math.PI / 4) * (w / 2 - 6)} ${hh / 2 + Math.sin(a + Math.PI / 4) * (hh / 2 - 6)} Z" fill="${i % 2 ? '#e0453a' : '#fff'}"/>`; }
        for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.3; s += `<circle cx="${w / 2 + Math.cos(a) * w * 0.3}" cy="${hh / 2 + Math.sin(a) * hh * 0.3}" r="9" fill="${['#2f6fd6', '#3e9a41', '#8e4fd6'][i % 3]}" stroke="#121736" stroke-width="2"/>`; }
        return s + `<circle cx="${w / 2}" cy="${hh / 2}" r="12" fill="#e0457b" stroke="#121736" stroke-width="2"/></svg>`;
      }
      if (it.t === 'huske') {
        let s = `<svg width="${w}" height="${hh}"><rect x="4" y="4" width="${w - 8}" height="${hh - 8}" rx="10" fill="#e8d4ac" stroke="#c9a36b" stroke-width="2"/>`;
        s += `<rect x="14" y="16" width="${w * 0.45}" height="8" rx="3" fill="#7a5a34"/>${[22, 46].map(x => `<line x1="${x}" y1="20" x2="${x}" y2="60" stroke="#555" stroke-width="2"/><rect x="${x - 9}" y="58" width="18" height="6" rx="2" fill="#e0453a"/>`).join('')}`;
        s += `<path d="M${w - 70} 20 L${w - 20} 80" stroke="#2f6fd6" stroke-width="12" stroke-linecap="round"/><rect x="${w - 80}" y="12" width="18" height="18" fill="#ffcf2e" stroke="#a07c1c" stroke-width="2"/>`;
        return s + `<circle cx="${w / 2 + 6}" cy="${hh - 22}" r="12" fill="#f2d16b" stroke="#c9a36b" stroke-width="2"/></svg>`;
      }
      if (it.t === 'fontene') return `<svg width="${w}" height="${hh}"><circle cx="${w / 2 + 4}" cy="${hh / 2 + 5}" r="${w / 2 - 6}" fill="#000" opacity=".18"/><circle cx="${w / 2}" cy="${hh / 2}" r="${w / 2 - 6}" fill="#9aa3ad" stroke="#4b5361" stroke-width="3"/><circle cx="${w / 2}" cy="${hh / 2}" r="${w / 2 - 14}" fill="#5fb7e6"/><circle cx="${w / 2}" cy="${hh / 2}" r="12" fill="#c9ccd6" stroke="#4b5361" stroke-width="2"/><circle cx="${w / 2}" cy="${hh / 2}" r="5" fill="#fff"/>${[0, 1, 2, 3, 4, 5].map(i => `<circle cx="${w / 2 + Math.cos(i) * 22}" cy="${hh / 2 + Math.sin(i) * 22}" r="3" fill="#fff" opacity=".8"/>`).join('')}</svg>`;
      // hus: tak øverst, fremvegg nederst
      const roofs = { byhus: pick(['#b4432f', '#4b5361', '#33363d']), tommer: '#6fae47', stabbur: '#6d5136', laave: '#7c8086', kiosk: '#e0453a' };
      const walls = { byhus: pick(['#f4efe2', '#e8c45a', '#9cc6d9', '#c0503a', '#b5d6a7']), tommer: pick(['#7a5a34', '#8b6a3e']), stabbur: '#8b6a3e', laave: '#b5523b', kiosk: '#fff6d6' };
      const rc = roofs[it.t], wc = walls[it.t], fw = Math.round(hh * 0.36), ry = hh - fw;
      let s = `<svg width="${w}" height="${hh}"><rect x="6" y="8" width="${w - 6}" height="${hh - 6}" rx="4" fill="#000" opacity=".2"/>`;
      s += `<rect x="1" y="${ry - 2}" width="${w - 2}" height="${fw + 1}" fill="${wc}" stroke="#3e2c1c" stroke-width="2.5"/>`;
      if (it.t === 'tommer' || it.t === 'stabbur') for (let y = ry + 4; y < hh - 1; y += 5) s += `<line x1="2" y1="${y}" x2="${w - 2}" y2="${y}" stroke="#4d3820" stroke-width="1.2" opacity=".6"/>`;
      if (it.t === 'laave') s += `<rect x="${w / 2 - 26}" y="${ry + 2}" width="52" height="${fw - 3}" fill="#f4efe2" stroke="#6b2f22" stroke-width="2"/><path d="M${w / 2 - 26} ${ry + 2} L${w / 2 + 26} ${hh - 1} M${w / 2 + 26} ${ry + 2} L${w / 2 - 26} ${hh - 1}" stroke="#b5523b" stroke-width="4"/>`;
      else if (it.t === 'kiosk') s += `<rect x="8" y="${ry + 4}" width="${w - 16}" height="${fw - 12}" fill="#bfe3f5" stroke="#3e2c1c" stroke-width="2"/><rect x="4" y="${hh - 10}" width="${w - 8}" height="8" fill="#a77a4a"/>`;
      else {
        s += `<rect x="${w / 2 - 7}" y="${ry + 3}" width="14" height="${fw - 4}" rx="2" fill="${pick(['#4a2e1d', '#2f5d8a', '#3e7a3e', '#8a2f2f'])}"/>`;
        for (let x = 12; x < w - 12; x += 26) if (Math.abs(x + 6 - w / 2) > 14) s += `<rect x="${x}" y="${ry + fw / 2 - 6}" width="12" height="11" fill="#bfe3f5" stroke="#fff" stroke-width="2"/>`;
      }
      const L = -3, R = w + 3, T = -2, B = ry + 1, mid = (T + B) / 2;
      if (it.t === 'kiosk') { for (let i = 0; i < w / 12; i++) s += `<rect x="${i * 12}" y="${T}" width="12" height="${B - T}" fill="${i % 2 ? '#fff' : rc}"/>`; s += `<text x="${w / 2}" y="${mid + 6}" text-anchor="middle" font-size="16" font-weight="900" fill="#121736" font-family="Trebuchet MS">KIOSK</text>`; }
      else {
        s += `<rect x="${L}" y="${T}" width="${R - L}" height="${mid - T}" fill="${rc}" stroke="#2a2a2a" stroke-width="2" opacity=".95"/><rect x="${L}" y="${mid}" width="${R - L}" height="${B - mid}" fill="${rc}" stroke="#2a2a2a" stroke-width="2"/>`;
        s += `<rect x="${L}" y="${mid}" width="${R - L}" height="${B - mid}" fill="#000" opacity=".12"/><line x1="${L}" y1="${mid}" x2="${R}" y2="${mid}" stroke="#2a2a2a" stroke-width="3"/>`;
        if (it.t === 'tommer') for (let i = 0; i < w / 10; i++) s += `<path d="M${(rnd * (i + 3)) % (w - 10) + 4} ${(rnd >> i) % Math.max(1, B - 8) + 4} l2 -5 l1 4 l2 -5" stroke="#3f7f37" stroke-width="1.3" fill="none"/>`;
        else for (let y = T + 6; y < B - 2; y += 6) s += `<line x1="${L + 1}" y1="${y}" x2="${R - 1}" y2="${y}" stroke="#000" opacity=".2"/>`;
        if (it.t !== 'stabbur') s += `<rect x="${w * 0.7}" y="${mid - 12}" width="10" height="12" fill="#8a8a86" stroke="#555" stroke-width="1.5"/>`;
      }
      return s + '</svg>';
    }
    function roadHtml(it, m) {
      const has = (dx, dy) => onMap(m).some(([, o]) => o.t === 'vei' && o.x === it.x + dx && o.y === it.y + dy);
      const x = it.x * CELL, y = it.y * CELL, c = '#d9b77a', e = '#b8955a';
      let s = `<rect x="9" y="9" width="32" height="32" rx="10" fill="${c}" stroke="${e}" stroke-width="2"/>`;
      if (has(0, -1)) s += `<rect x="9" y="0" width="32" height="25" fill="${c}"/>`;
      if (has(0, 1)) s += `<rect x="9" y="25" width="32" height="25" fill="${c}"/>`;
      if (has(-1, 0)) s += `<rect x="0" y="9" width="25" height="32" fill="${c}"/>`;
      if (has(1, 0)) s += `<rect x="25" y="9" width="25" height="32" fill="${c}"/>`;
      s += `<circle cx="18" cy="22" r="2" fill="${e}"/><circle cx="31" cy="30" r="2" fill="${e}"/>`;
      return `<div class="bi" style="left:${x}px;top:${y}px;width:50px;height:50px"><svg width="50" height="50">${s}</svg></div>`;
    }
    function render() {
      const box = $('built'); if (!box) return;
      const m = h.map();
      if (!BUILD_MAPS.includes(m)) { box.innerHTML = ''; return; }
      let out = '';
      const list = onMap(m).sort((a, b) => (CAT[a[1].t].block ? 1 : 0) - (CAT[b[1].t].block ? 1 : 0) || a[1].y - b[1].y);
      for (const [id, it] of list) {
        if (!CAT[it.t]) continue;
        if (it.t === 'vei') { out += roadHtml(it, m); continue; }
        const [x, y, w, hh] = rectPx(it), c = CAT[it.t];
        const bw = c.w * CELL, bh = c.h * CELL;
        out += `<div class="bi${sel === id ? ' sel' : ''}" data-id="${id}" style="left:${x}px;top:${y}px;width:${w}px;height:${hh}px"><div style="position:absolute;left:${(w - bw) / 2}px;top:${(hh - bh) / 2}px;width:${bw}px;height:${bh}px;transform:rotate(${it.r * 90}deg)">${svgFor(it, id)}</div>`;
        if (HOUSES.includes(it.t) || it.t === 'utedo') out += `<em style="background:${h.SHIRT[it.by] || '#999'}">${it.by || '?'}</em>`;
        out += `</div>`;
      }
      box.innerHTML = out;
    }

    // --- plassering ---
    function occupied(m, skip) {
      const o = new Map();
      for (const [id, it] of onMap(m)) { if (id === skip) continue; const [w, hh] = dims(it); for (let i = 0; i < w; i++) for (let j = 0; j < hh; j++) o.set((it.x + i) + ',' + (it.y + j), id); }
      return o;
    }
    function canPlace(m, it, skip) {
      const [w, hh] = dims(it), occ = occupied(m, skip);
      for (let i = 0; i < w; i++) for (let j = 0; j < hh; j++) {
        const cx = it.x + i, cy = it.y + j;
        if (cx < 0 || cy < 0 || cx >= CW || cy >= CH || occ.has(cx + ',' + cy)) return false;
        const px = cx * CELL + 25, py = cy * CELL + 25;
        if (FOREST[m].some(([x, y, ww, hhh]) => px > x && px < x + ww && py > y && py < y + hhh)) return false;
      }
      // ikke bygg oppå gutten
      if (CAT[it.t].block) { const S = h.S, [x, y] = [it.x * CELL, it.y * CELL]; if (S.map === m && S.x > x - 15 && S.x < x + w * CELL + 15 && S.y > y - 15 && S.y < y + hh * CELL + 15) return false; }
      return true;
    }
    const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    function pay(cost) {
      if (cash < cost) { h.sfx('bad'); h.toast(`🏛️ PARKKASSA HAR BARE ${cash} KR<br>${'🪙'.repeat(Math.min(5, Math.max(1, Math.ceil(cost / 20))))} TRENGER ${cost} KR`, 2600); h.say(`Parkkassa har ikke nok penger. Det koster ${cost} kroner, og parkkassa har ${cash}. Selg billetter for å tjene penger til parken.`); return false; }
      cash -= cost; return true;
    }
    function put(it, cost, id) {
      id = id || newId(); items[id] = it; pendingOps.push({ op: 'put', id, item: it, cost }); afterChange(); h.net(); return id;
    }
    function del(id) {
      const it = items[id]; if (!it) return;
      const refund = Math.floor(CAT[it.t].cost / 2); delete items[id]; cash += refund;
      pendingOps.push({ op: 'del', id, refund }); afterChange(); h.net();
      h.sfx('chop'); h.toast(`💥 REVET<br>🏛️ +${refund} KR TILBAKE`, 1600);
    }
    function cellAt(ev) {
      const cam = camera(); const x = (ev.clientX / cam.scale + cam.cx), y = (ev.clientY / cam.scale + cam.cy);
      return [Math.floor(x / CELL), Math.floor(y / CELL), x, y];
    }
    function itemAt(m, cx, cy) { return occupied(m).get(cx + ',' + cy) || null; }
    function tryPlace(cx, cy) {
      const m = h.map(), c = CAT[tool];
      if (!unlocked(tool)) { h.sfx('bad'); h.toast(`🔒 ${c.name} LÅSES OPP<br>NÅR PARKMÅLET ${GOALS[c.goal - 1]} KR ER NÅDD`, 2600); h.say(`${c.name.toLowerCase()} låses opp når parkmålet på ${GOALS[c.goal - 1]} kroner er nådd.`); return false; }
      const it = { t: tool, x: cx - Math.floor((c.w - 1) / 2), y: cy - Math.floor((c.h - 1) / 2), r: 0, m, by: h.P() };
      if (!canPlace(m, it)) { if (tool !== 'vei') { h.sfx('bad'); flashCell(it, false); } return false; }
      if (!pay(c.cost)) return false;
      put(it, c.cost); h.sfx(tool === 'vei' ? 'tick' : 'pop'); hud();
      return true;
    }
    function flashCell(it, ok) {
      const g = $('ghost'), [x, y, w, hh] = rectPx(it);
      Object.assign(g.style, { display: 'block', left: x + 'px', top: y + 'px', width: w + 'px', height: hh + 'px', background: ok ? 'rgba(126,224,129,.45)' : 'rgba(255,80,80,.45)' });
      clearTimeout(flashCell.t); flashCell.t = setTimeout(() => g.style.display = 'none', 500);
    }
    function onDown(ev) {
      if (!active) return;
      ev.stopPropagation(); ev.preventDefault();
      const m = h.map(), [cx, cy] = cellAt(ev), hit = itemAt(m, cx, cy);
      if (tool === 'riv') { if (hit) del(hit); hud(); return; }
      if (tool === 'snu') {
        if (!hit) return; const it = items[hit], nx = Object.assign({}, it, { r: (it.r + 1) % 4 });
        if (canPlace(m, nx, hit)) { put(nx, 0, hit); h.sfx('pop'); } else { h.sfx('bad'); flashCell(nx, false); }
        return;
      }
      if (tool === 'flytt') {
        if (!sel) { if (hit) { sel = hit; render(); h.say('Trykk der du vil flytte den.'); } return; }
        const it = items[sel], c = CAT[it.t], [w, hh] = dims(it);
        const nx = Object.assign({}, it, { x: cx - Math.floor((w - 1) / 2), y: cy - Math.floor((hh - 1) / 2) });
        if (canPlace(m, nx, sel)) { put(nx, 0, sel); h.sfx('pop'); } else { h.sfx('bad'); flashCell(nx, false); }
        sel = null; render(); return;
      }
      if (tool === 'vei') { painting = true; lastCell = cx + ',' + cy; if (hit) return; tryPlace(cx, cy); return; }
      if (hit) { h.sfx('bad'); return; }
      tryPlace(cx, cy);
    }
    function onMove(ev) {
      if (!active) return; ev.stopPropagation();
      const [cx, cy] = cellAt(ev);
      if (painting && tool === 'vei') { const k = cx + ',' + cy; if (k !== lastCell) { lastCell = k; if (!itemAt(h.map(), cx, cy)) tryPlace(cx, cy); } return; }
      // forhåndsvisning med mus
      if (ev.pointerType === 'mouse' && CAT[tool]) {
        const c = CAT[tool], it = { t: tool, x: cx - Math.floor((c.w - 1) / 2), y: cy - Math.floor((c.h - 1) / 2), r: 0, m: h.map() };
        const g = $('ghost'), [x, y, w, hh] = rectPx(it);
        Object.assign(g.style, { display: 'block', left: x + 'px', top: y + 'px', width: w + 'px', height: hh + 'px', background: canPlace(h.map(), it) ? 'rgba(126,224,129,.35)' : 'rgba(255,80,80,.35)' });
      }
    }
    function onUp(ev) { if (!active) return; ev.stopPropagation(); painting = false; lastCell = null; }

    // --- meny ---
    function hud() {
      $('parkSum').textContent = cash; if ($('sPark')) $('sPark').textContent = cash;
      const can = BUILD_MAPS.includes(h.map());
      $('hammer').style.display = can && !active ? 'flex' : 'none';
      $('palette').style.display = active ? 'flex' : 'none';
      if (active) $('palette').querySelectorAll('button[data-t]').forEach(b => {
        b.classList.toggle('on', b.dataset.t === tool); const c = CAT[b.dataset.t]; b.classList.toggle('poor', !!c && cash < c.cost);
        if (c && c.goal) { const lock = !unlocked(b.dataset.t); b.classList.toggle('locked', lock); b.querySelector('i').textContent = lock ? `🔒 MÅL ${GOALS[c.goal - 1]}` : `${c.cost} KR`; }
      });
    }
    function buildPalette() {
      let s = '';
      for (const k in CAT) s += `<button type="button" data-t="${k}"><b>${CAT[k].em}</b>${CAT[k].name}<i>${CAT[k].cost} KR</i></button>`;
      s += `<span class="sep"></span><button type="button" data-t="flytt"><b>✋</b>FLYTT</button><button type="button" data-t="snu"><b>🔄</b>SNU</button><button type="button" data-t="riv"><b>💥</b>RIV<i>½ TILBAKE</i></button><button type="button" id="buildDone" class="done"><b>✅</b>FERDIG</button>`;
      $('palette').innerHTML = s;
      $('palette').querySelectorAll('button[data-t]').forEach(b => b.addEventListener('click', () => {
        tool = b.dataset.t; sel = null; render(); hud(); h.sfx('tick');
        const c = CAT[tool]; h.say(c ? `${c.name.toLowerCase()}, ${c.cost} kroner.${tool === 'vei' ? ' Dra med fingeren for å lage vei.' : ' Trykk der du vil bygge.'}` : { flytt: 'Flytt. Trykk på noe, og så der det skal stå.', snu: 'Snu. Trykk på noe for å snu det.', riv: 'Riv. Trykk på noe for å rive det. Du får halve prisen tilbake.' }[tool]);
      }));
      $('buildDone').addEventListener('click', () => setActive(false));
      $('palette').addEventListener('pointerdown', e => e.stopPropagation());
    }
    function setActive(on) {
      active = on; sel = null; $('ghost').style.display = 'none';
      document.body.classList.toggle('building', on); hud(); render(); h.changed();
      if (on) h.say('Byggemodus. Velg noe nederst, og trykk på kartet. Pengene tas fra parkkassa.');
    }
    function camera() {
      const vw = innerWidth, vh = innerHeight - (active ? 120 : 0), sc = Math.min(vw / W, vh / H);
      return { scale: sc, cx: (W - vw / sc) / 2, cy: (H - vh / sc) / 2 };
    }

    // --- besøkende som går rundt i parken (Byen, Nybygda og Ludvigs bygd) ---
    // De blir i 20 minutter. Mens det er besøkende, får parkkassa 10 kr hvert 5. minutt totalt.
    const LIFE = 20 * 60, TRICKLE_S = 300, TRICKLE_KR = 10;
    const npcs = [];
    const NCOL = ['#e0453a', '#2f6fd6', '#3e9a41', '#8e4fd6', '#ff8a1e', '#e0457b', '#2b9aa0'];
    const CHAIN = ['kart1', 'kart5', 'kart6'];
    // utgang fra ett kart og inngang på naboen
    const LINK = {
      'kart1>kart5': [[1150, 8], [1150, H - 8]], 'kart5>kart1': [[1150, H - 8], [1150, 8]],
      'kart5>kart6': [[W - 8, 560], [8, 560]], 'kart6>kart5': [[8, 560], [W - 8, 560]]
    };
    function mkNpc(o) {
      return Object.assign({ m: 'kart1', x: 1330 + Math.random() * 30, y: 960 + Math.random() * 30, until: Date.now() + LIFE * 1000,
        col: NCOL[Math.floor(Math.random() * NCOL.length)], kid: Math.random() < 0.35, el: null, ph: Math.random() * 6, path: [], wait: 0, stuck: 0 }, o || {});
    }
    function spawn(n) {
      for (let i = 0; i < n && npcs.length < 10; i++) { const p = mkNpc(); npcs.push(p); pickTarget(p); }
      saveNpcs();
    }
    function saveNpcs() { store.set('mh-npcs', npcs.map(n => ({ m: n.m, x: Math.round(n.x), y: Math.round(n.y), until: n.until, col: n.col, kid: n.kid }))); }
    function loadNpcs() {
      const now = Date.now();
      for (const o of store.get('mh-npcs', [])) if (o && o.until > now && D[o.m] && npcs.length < 10) { const p = mkNpc(o); npcs.push(p); pickTarget(p); }
    }
    function route(from, to) {
      const out = []; let a = CHAIN.indexOf(from); const b = CHAIN.indexOf(to);
      if (a < 0 || b < 0) return out;
      while (a !== b) { const nx = a + (b > a ? 1 : -1), L = LINK[CHAIN[a] + '>' + CHAIN[nx]]; out.push({ m: CHAIN[a], x: L[0][0], y: L[0][1], jump: { m: CHAIN[nx], x: L[1][0], y: L[1][1] } }); a = nx; }
      return out;
    }
    function pickTarget(n) {
      let m = 'kart1', tx, ty;
      const kiosks = []; for (const km of BUILD_MAPS) for (const sp of specials(km)) if (sp.kind === 'kiosk') kiosks.push([km, sp.r]);
      if (kiosks.length && Math.random() < 0.4) {
        const [km, r] = kiosks[Math.floor(Math.random() * kiosks.length)];
        m = km; tx = r[0] + r[2] / 2 + (Math.random() - 0.5) * 40; ty = r[1] + r[3] + 22;
      } else {
        const st = D.kart1.stations, s = st[Math.floor(Math.random() * st.length)];
        tx = s.r[0] + s.r[2] / 2 + (Math.random() - 0.5) * 160; ty = s.r[1] + s.r[3] + 30 + Math.random() * 40;
      }
      n.path = route(n.m, m).concat([{ m, x: tx, y: ty }]); n.stuck = 0;
    }
    let trickT = 0, saveT = 0;
    function coinPop() {
      h.sfx('coin');
      const vis = npcs.filter(n => n.el);
      if (vis.length) {
        const n = vis[Math.floor(Math.random() * vis.length)], e = document.createElement('div');
        e.className = 'npcCoin'; e.textContent = `🪙 +${TRICKLE_KR}`; e.style.left = n.x + 'px'; e.style.top = (n.y - 30) + 'px';
        $('npcs').appendChild(e); setTimeout(() => e.remove(), 1800);
      }
      for (const id of ['park', 'sParkBox']) { const ps = $(id); if (ps) { ps.classList.remove('bump'); void ps.offsetWidth; ps.classList.add('bump'); } }
    }
    function updateNpcs(dt) {
      const box = $('npcs'), cur = h.map(), now = Date.now();
      for (let i = npcs.length - 1; i >= 0; i--) {
        const n = npcs[i];
        if (n.until <= now) { if (n.el) n.el.remove(); npcs.splice(i, 1); continue; }
        if (!n.path.length) { n.wait -= dt; if (n.wait <= 0) pickTarget(n); }
        else {
          const wp = n.path[0], dx = wp.x - n.x, dy = wp.y - n.y, d = Math.hypot(dx, dy);
          if (d < 10 || n.stuck > 2.5) {
            if (wp.jump) { n.m = wp.jump.m; n.x = wp.jump.x; n.y = wp.jump.y; n.path.shift(); }
            else if (d < 10) { n.path.shift(); n.wait = 3 + Math.random() * 8; }
            else pickTarget(n);
            n.stuck = 0;
          } else {
            const sp = 55 * dt, nx = n.x + dx / d * sp, ny = n.y + dy / d * sp, ox = n.x, oy = n.y;
            if (!h.blocked(n.m, nx, ny)) { n.x = nx; n.y = ny; } else if (!h.blocked(n.m, nx, n.y)) n.x = nx; else if (!h.blocked(n.m, n.x, ny)) n.y = ny;
            if (Math.hypot(n.x - ox, n.y - oy) < sp * 0.3) n.stuck += dt; else n.stuck = Math.max(0, n.stuck - dt);
            n.ph += dt * 8; n.a = Math.atan2(dx, -dy);
          }
        }
        if (n.m === cur) {
          if (!n.el) { n.el = document.createElement('div'); n.el.className = 'npc'; n.el.innerHTML = `<svg viewBox="-20 -20 40 40" width="${n.kid ? 30 : 40}" height="${n.kid ? 30 : 40}"><ellipse cx="0" cy="3" rx="14" ry="9" fill="${n.col}" stroke="#121736" stroke-width="2"/><circle cx="0" cy="0" r="8" fill="${['#7a4a1e', '#f2d16b', '#2b1a10', '#d0d0d0'][Math.floor(n.ph) % 4]}" stroke="#121736" stroke-width="2"/></svg>`; box.appendChild(n.el); }
          n.el.style.transform = `translate(${n.x}px,${n.y}px) rotate(${n.a || 0}rad)`;
        } else if (n.el) { n.el.remove(); n.el = null; }
      }
      // uten nett: regn ut de passive pengene her på enheten
      if (!h.online() && npcs.length) { trickT += dt; if (trickT >= TRICKLE_S) { trickT = 0; cash += TRICKLE_KR; setEarned(earned + TRICKLE_KR); saveLocal(); hud(); coinPop(); } }
      saveT += dt; if (saveT > 5) { saveT = 0; saveNpcs(); }
    }

    // nærhet: bygget kiosk og utedo virker
    function specials(m) {
      const out = [];
      for (const [id, it] of onMap(m)) {
        if (it.t === 'kiosk') out.push({ kind: 'kiosk', id, r: rectPx(it) });
        if (it.t === 'utedo') out.push({ kind: 'utedo', id, r: rectPx(it) });
      }
      return out;
    }

    // --- nett ---
    function payload() {
      const b = {};
      if (pendingPark) { b.parkAdd = pendingPark; }
      if (pendingOps.length) b.ops = pendingOps;
      if (npcs.length) b.trickle = 1;
      return b;
    }
    function sent(b, j) {
      if (b.parkAdd) pendingPark -= b.parkAdd;
      if (b.ops) pendingOps = pendingOps.slice(b.ops.length);
      if (!j) { if (b.parkAdd) pendingPark += b.parkAdd; if (b.ops) pendingOps = b.ops.concat(pendingOps); return; }
      if (j.trickle) { cash += j.trickle; coinPop(); }
      if (j.earned != null) setEarned(j.earned);
      const failed = b.ops && (j.results || []).some(r => r === 0);
      if (failed) { h.toast('🏛️ IKKE NOK PENGER I PARKKASSA', 2000); }
      const expect = ver + (b.ops ? 1 : 0);
      if (failed || j.ver !== expect) { ver = j.ver; if (!pendingOps.length && !pendingPark) load(); return; }
      ver = j.ver; if (!pendingOps.length && !pendingPark) cash = j.cash; hud();
    }
    function addPark(n) { pendingPark += n; cash += n; if (!h.online()) setEarned(earned + n); saveLocal(); hud(); h.net(); }

    // --- oppsett ---
    const view = h.view;
    view.addEventListener('pointerdown', onDown, true);
    view.addEventListener('pointermove', onMove, true);
    view.addEventListener('pointerup', onUp, true);
    view.addEventListener('pointercancel', onUp, true);
    buildPalette();
    loadNpcs();
    $('hammer').addEventListener('click', () => setActive(true));
    $('hammer').addEventListener('pointerdown', e => e.stopPropagation());
    return {
      load, render, hud, camera: () => active ? camera() : null, active: () => active, setActive, addPark, payload, sent, spawn, updateNpcs, specials,
      houseCount, cash: () => cash, earned: () => earned, CAT, npcs: () => npcs,
      mapBlocks: m => onMap(m).map(([, it]) => { const [x, y, w, hh] = rectPx(it); return { x, y, w, h: hh, t: it.t }; })
    };
  }
})();
