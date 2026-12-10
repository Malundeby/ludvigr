// Julenissen på Maihaugen: tid og julekalender, de 24 slededelene, tegning av julenissen, sleden og reinsdyrene,
// introduksjonen (MG.games.intro) og julekalenderen (MG.games.kalender).
(() => {
  // ---------- tid (alt er norsk tid, Europe/Oslo, som er UTC+1 i desember) ----------
  const YEAR = 2026, TZ = 3600e3;
  const at = (mo, d, h, mi) => Date.UTC(YEAR, mo - 1, d, h || 0, mi || 0) - TZ;
  const START = at(12, 1, 7, 0), END = at(12, 25, 0, 0);
  // Lukene åpnes kl. 18, unntatt luke 3 som åpnes kl. 06 om morgenen 3. desember
  const LUKE_HOUR = { 3: 6 };
  const lukeHour = n => LUKE_HOUR[n] != null ? LUKE_HOUR[n] : 18;
  const lukeTime = n => at(12, n, lukeHour(n), 0);
  const lukeKl = n => String(lukeHour(n)).padStart(2, '0') + '.00';
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

  // Testbryter for utviklere: ?dato=2026-12-05T18:30 setter tida (norsk tid). Den vises ikke noe sted i spillet.
  let off = 0, synced = false, test = false;
  const dm = /[?&]dato=(\d{4})-(\d\d)-(\d\d)(?:T(\d\d):?(\d\d))?/.exec(location.search);
  if (dm) { off = (Date.UTC(+dm[1], +dm[2] - 1, +dm[3], +(dm[4] || 0), +(dm[5] || 0)) - TZ) - Date.now(); synced = true; test = true; }
  const now = () => Date.now() + off;
  // Tida fra serveren, så det ikke går an å jukse ved å stille klokka på iPaden
  function gotServer(t) {
    if (test || !t) return;
    off = t - Date.now(); synced = true;
    if (t > store.get('mh-srv', 0)) store.set('mh-srv', t);
  }
  async function sync() {
    if (test) return true;
    try {
      const t0 = Date.now(), r = await fetch('/api/mh?time=1', { cache: 'no-store' });
      if (r.ok) { const j = await r.json(); if (j.now) { gotServer(j.now + (Date.now() - t0) / 2); return true; } }
    } catch (e) {}
    return false;
  }
  // Det spillet lagrer (luker og deler) går aldri lenger fram enn serveren har sagt
  const trusted = () => synced ? now() : Math.min(now(), store.get('mh-srv', 0));
  // antall luker som er åpnet ved tida t (fra 25. desember: alle, og ingen grense)
  function lukes(t) { if (t >= END) return 24; let n = 0; while (n < 24 && t >= lukeTime(n + 1)) n++; return n; }
  // dagens dato i desember (1 til 24), 0 før desember, 25 etter julaften
  function day(t) { if (t < at(12, 1)) return 0; if (t >= END) return 25; return Math.floor((t - at(12, 1)) / 864e5) + 1; }
  const canStart = t => t >= START;

  // ---------- de 24 slededelene ----------
  // kind: buy (kjøpes i sledeverkstedet), hidden (gjemt på kartet), gold (vinnes med topp 5 eller tre forsøk i spillet)
  const PARTS = [
    { id: 'meiV', name: 'venstre mei', em: '🛷', kind: 'gold', game: 'fiske' },
    { id: 'meiH', name: 'høyre mei', em: '🛷', kind: 'gold', game: 'ved' },
    { id: 'setet', name: 'setet', em: '💺', kind: 'buy', price: 30 },
    { id: 'rygg', name: 'ryggstøet', em: '🪵', kind: 'buy', price: 45 },
    { id: 'fot', name: 'fotbrettet', em: '🟫', kind: 'buy', price: 60 },
    { id: 'skjaera', name: 'skjæra', em: '🪝', kind: 'gold', game: 'ender' },
    { id: 'styre', name: 'styrestanga', em: '🦯', kind: 'gold', game: 'ro' },
    { id: 'tommer', name: 'tømmene', em: '🪢', kind: 'hidden', map: 'kart6', x: 1200, y: 690, where: 'i strutsegården på Barnas gård' },
    { id: 'sele', name: 'seletøyet', em: '🦌', kind: 'gold', game: 'sledetur' },
    { id: 'bjelleklang', name: 'bjelleklangen', em: '🔔', kind: 'hidden', map: 'kart1', x: 330, y: 655, where: 'ved fontenen på Torget' },
    { id: 'lykt', name: 'lykta', em: '🏮', kind: 'hidden', map: 'kart2', x: 225, y: 385, where: 'ved Valbjørsetra' },
    { id: 'sekk', name: 'gavesekken', em: '🎁', kind: 'gold', game: 'labyrint' },
    { id: 'teppe', name: 'teppet', em: '🧶', kind: 'buy', price: 80 },
    { id: 'pute', name: 'puta', em: '🛏️', kind: 'gold', game: 'leker' },
    { id: 'rod', name: 'rød maling', em: '🖌️', kind: 'buy', price: 100 },
    { id: 'gull', name: 'gullmaling', em: '✨', kind: 'buy', price: 125 },
    { id: 'stov', name: 'stjernestøv', em: '💫', kind: 'gold', game: 'pinnsvin' },
    { id: 'kompass', name: 'kompasset', em: '🧭', kind: 'hidden', map: 'kart3', x: 300, y: 62, where: 'bak Garmo stavkirke' },
    { id: 'reinbjelle', name: 'reinsdyrbjella', em: '🛎️', kind: 'hidden', map: 'kart4', x: 360, y: 330, where: 'under brygga på Fiskevollen' },
    { id: 'kart', name: 'kartet', em: '🗺️', kind: 'gold', game: 'post' },
    { id: 'horn', name: 'hornet', em: '📯', kind: 'gold', game: 'pickup' },
    { id: 'flagg', name: 'flagget', em: '🚩', kind: 'hidden', map: 'kart9', x: 1250, y: 510, where: 'ved toppen av hoppbakken i OL-parken' },
    { id: 'stjerne', name: 'julestjerna', em: '⭐', kind: 'hidden', map: 'kart7', x: 990, y: 470, where: 'under det store juletreet på Julemarkedet' },
    { id: 'nokkel', name: 'nøkkelen til sleden', em: '🔑', kind: 'buy', price: 150 }
  ];
  const PART = {}; PARTS.forEach((p, i) => { p.i = i; PART[p.id] = p; });
  const GAME_PART = {}; PARTS.forEach(p => { if (p.kind === 'gold') GAME_PART[p.game] = p.id; });
  const GAME_NAME = { fiske: 'fiske', ved: 'hogg ved', labyrint: 'eplejakten', kjerre: 'hest og kjerre', sledetur: 'sledeturen', post: 'sorter brevene', leker: 'finn lekene', ender: 'mat endene', ro: 'ro og fisk', pinnsvin: 'pinnsvinet og eplene', pickup: 'gaveløpet' };
  const BUY_ORDER = PARTS.filter(p => p.kind === 'buy').sort((a, b) => a.price - b.price);
  const has = (G, id) => !!G && ((G.deler || []).includes(id) || (G.venter || []).includes(id));

  // Dagens hint: hvor en gjemt del er, eller hvilket spill som gir en del man mangler. readyMaps: kart som er ferdige.
  function hintFor(G, d, readyMaps, k) {
    const hidden = PARTS.filter(p => p.kind === 'hidden' && !has(G, p.id) && (!readyMaps || readyMaps.includes(p.map)));
    const gold = PARTS.filter(p => p.kind === 'gold' && !has(G, p.id));
    const list = [];
    for (let i = 0; i < Math.max(hidden.length, gold.length); i++) { if (hidden[i]) list.push(hidden[i]); if (gold[i]) list.push(gold[i]); }
    if (!list.length) { const b = BUY_ORDER.find(p => !has(G, p.id)); return b ? { part: b, text: `I sledeverkstedet kan du kjøpe ${b.name} for ${b.price} kroner.` } : { part: null, text: 'Du har funnet alle delene. Så flink du er!' }; }
    const p = list[((d || 1) - 1 + (k || 0)) % list.length];
    if (p.kind === 'hidden') return { part: p, text: `Noe er gjemt ${p.where}. Følg termometeret: jo varmere, jo nærmere!` };
    return { part: p, text: `Kommer du på topp 5 i ${GAME_NAME[p.game]}, eller spiller det 3 ganger, får du ${p.name}!` };
  }

  // ---------- tegning ----------
  const K = '#1b1b2f';
  // Julenissen forfra. Føttene står på (x, y). o.mood: 'glad' eller 'lei'. o.wave: vinker. o.snow: snø på ham (0 til 1).
  function julenisse(g, x, y, s, o = {}) {
    s = s || 1; const P = d => new Path2D(d);
    g.save(); g.translate(x - 130 * s, y - 360 * s); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
    const fs = (d, fill, lw) => { const p = P(d); g.fillStyle = fill; g.fill(p); if (lw !== 0) { g.lineWidth = lw || 4; g.strokeStyle = K; g.stroke(p); } };
    g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(130, 360, 92, 12, 0, 0, 7); g.fill();
    // støvler
    fs('M76 322h46v22a10 10 0 0 1-10 10H62c-8 0-10-8-4-14z', '#2a1a10'); fs('M184 322h-46v22a10 10 0 0 0 10 10h50c8 0 10-8 4-14z', '#2a1a10');
    // kåpe med pels
    const cg = g.createLinearGradient(40, 150, 220, 330); cg.addColorStop(0, '#ef4a3a'); cg.addColorStop(1, '#a01d18');
    fs('M60 186c0-24 32-40 70-40s70 16 70 40l22 140H38z', cg);
    fs('M38 312h184v22H38z', '#f4f1ea', 3);
    fs('M120 160h20v152h-20z', '#f4f1ea', 3);
    fs('M44 250h172v22H44z', '#1b1b2f', 0); fs('M112 246h36v30h-36z', '#e0b84a', 3); fs('M120 254h20v14h-20z', '#1b1b2f', 0);
    // armer og votter
    const arm = (sx, sy, ex, ey) => { g.strokeStyle = K; g.lineWidth = 30; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke(); g.strokeStyle = '#c8302a'; g.lineWidth = 22; g.beginPath(); g.moveTo(sx, sy); g.lineTo(ex, ey); g.stroke(); fs(`M${ex - 15} ${ey - 6}h30v12h-30z`, '#f4f1ea', 3); g.beginPath(); g.arc(ex, ey + 14, 15, 0, 7); g.fillStyle = '#2e7d32'; g.fill(); g.lineWidth = 4; g.strokeStyle = K; g.stroke(); };
    const wv = o.wave ? Math.sin((o.t || 0) * 8) * 12 : 0;
    arm(66, 196, 40, 262);
    if (o.wave) arm(194, 196, 236 + wv * .4, 120 + wv); else if (o.armsUp) arm(194, 196, 232, 130); else arm(194, 196, 220, 262);
    // hode og skjegg
    const sg = g.createRadialGradient(118, 104, 6, 130, 118, 52); sg.addColorStop(0, '#ffdcbc'); sg.addColorStop(1, '#e9ac80');
    g.fillStyle = sg; g.beginPath(); g.arc(130, 116, 48, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = K; g.stroke();
    fs('M76 118c0 70 24 104 54 104s54-34 54-104c-12 14-28 20-54 20s-42-6-54-20z', '#f4f1ea');
    g.strokeStyle = '#d6d0c4'; g.lineWidth = 3; g.stroke(P('M100 150c8 10 10 34 4 52M130 160v52M160 150c-8 10-10 34-4 52'));
    // munn: glad eller lei seg
    g.strokeStyle = K; g.lineWidth = 4;
    if (o.mood === 'lei') g.stroke(P('M116 160c6-6 22-6 28 0')); else { fs('M114 150c8 12 24 12 32 0z', '#a52a1c', 3); }
    fs('M104 140c10-8 18-8 26 0 8-8 16-8 26 0-8 10-44 10-52 0z', '#fff', 3);
    D_circ(g, 130, 124, 13, '#f08a72'); D_circ(g, 126, 120, 4, 'rgba(255,255,255,.6)', null);
    // øyne og bryn
    const blink = Math.sin((o.t || 0) * 1.4) > 0.97;
    g.lineWidth = 4; g.strokeStyle = K;
    if (blink) g.stroke(P('M102 106h16M142 106h16'));
    else if (o.mood === 'lei') { g.fillStyle = K; g.beginPath(); g.arc(110, 108, 4, 0, 7); g.arc(150, 108, 4, 0, 7); g.fill(); g.stroke(P('M98 94l20 6M162 94l-20 6')); }
    else g.stroke(P('M102 108c4-6 12-6 16 0M142 108c4-6 12-6 16 0'));
    fs('M96 94c8-6 18-6 26-2M138 92c8-4 18-4 26 2', 'none', 5);
    // lue
    const capg = g.createLinearGradient(70, 10, 190, 90); capg.addColorStop(0, '#ef4a3a'); capg.addColorStop(1, '#a01d18');
    fs('M76 88C78 44 110 8 172 18c4 20 12 40 26 52l-12 18z', capg);
    D_circ(g, 204, 74, 13, '#fff');
    fs('M72 76h116a11 11 0 0 1 0 22H72a11 11 0 0 1 0-22z', '#f4f1ea');
    if (o.snow) { g.globalAlpha = o.snow; g.fillStyle = '#fff'; for (const [a, b, r] of [[90, 70, 14], [150, 60, 18], [70, 200, 16], [190, 210, 14], [130, 300, 18], [60, 300, 12]]) { g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); } g.globalAlpha = 1; }
    g.restore();
  }
  function D_circ(g, x, y, r, fill, stroke) { g.beginPath(); g.arc(x, y, r, 0, 7); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke !== null) { g.lineWidth = 3; g.strokeStyle = stroke || K; g.stroke(); } }

  // Sleden fra siden, med fronten mot høyre. own(id): har man delen? Mangler en bærende del, vises den som stiplet omriss.
  // all = true: hele sleden (i introduksjonen).
  function sled(g, x, y, s, own, o = {}) {
    const ok = id => o.all || own(id);
    s = s || 1; const P = d => new Path2D(d), t = o.t || 0;
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
    const ghost = d => { g.save(); g.setLineDash([10, 9]); g.lineWidth = 4; g.strokeStyle = 'rgba(255,255,255,.55)'; g.stroke(P(d)); g.fillStyle = 'rgba(255,255,255,.06)'; g.fill(P(d)); g.restore(); };
    const fill = (d, f, lw) => { const p = P(d); g.fillStyle = f; g.fill(p); if (lw !== 0) { g.lineWidth = lw || 5; g.strokeStyle = K; g.stroke(p); } return p; };
    const lin = (x0, y0, x1, y1, stops) => { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((c, i) => gr.addColorStop(i / (stops.length - 1), c)); return gr; };
    const red = ok('rod'), gold = ok('gull');
    const bodyFill = red ? lin(0, -50, 0, 30, ['#f0604a', '#d23a2c', '#9c1f18']) : lin(0, -50, 0, 30, ['#d9ad74', '#b98a52', '#8c5f33']);
    const trim = gold ? lin(0, -40, 0, 30, ['#fff1a8', '#f2c230', '#b8860b']) : '#6b4526';
    const bodyDark = red ? '#8a1c15' : '#7a5230';
    // stjernestøv rundt sleden
    if (ok('stov')) for (let i = 0; i < 14; i++) { const a = i * 0.45 + t * 0.8, rx = Math.cos(a) * (200 + (i % 3) * 20), ry = Math.sin(a * 1.3) * 70 - 70; g.fillStyle = `rgba(255,240,170,${.45 + .5 * Math.sin(t * 5 + i)})`; star(g, rx, ry, 5 + (i % 3) * 2.5); }
    // meiene: bånd av stål med krøll bak og en stor krøll foran
    const MEI = 'M-232 40c-16 0-20-18-6-20 8-1 10 8 16 10h372c40 0 60-24 64-54 3-24-14-36-26-24-8 8-2 20 8 16 2 52-26 82-64 82H-218c-10 0-16-4-14-10z';
    const runner = (id, dx, dy, dark) => {
      g.save(); g.translate(dx, dy);
      if (!ok(id)) { ghost(MEI); g.restore(); return; }
      fill(MEI, lin(0, 20, 0, 54, dark ? ['#8f99a8', '#5d6776'] : ['#eef2f7', '#aab4c2', '#6f7a8a']), 4);
      g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-210, 37); g.lineTo(150, 37); g.stroke();
      g.restore();
    };
    runner('meiV', -22, -14, true);
    // stivere fra kassa ned til meiene
    const struts = (dx, dy) => { for (const sx of [-150, -40, 70]) { g.save(); g.translate(dx, dy); fill(`M${sx - 7} 20c-4 8-4 14 0 20h14c4-6 4-12 0-20z`, trim, 3); g.restore(); } };
    if (ok('setet')) struts(-22, -14);
    // gavesekken bak i sleden, med gaver som stikker opp
    if (ok('sekk')) {
      fill('M-196 -60c-26-40-8-96 30-104 10-14 30-14 40 0 34 8 44 60 20 104z', lin(-200, -170, -100, -40, ['#b07a44', '#7d5128']), 4);
      g.strokeStyle = '#5a3a1c'; g.lineWidth = 6; g.beginPath(); g.moveTo(-166, -160); g.quadraticCurveTo(-146, -150, -128, -162); g.stroke();
      const box = (bx, by, w, h, c, rib) => { fill(`M${bx} ${by}h${w}v${h}h${-w}z`, c, 3); g.fillStyle = rib; g.fillRect(bx + w / 2 - 3, by, 6, h); g.fillRect(bx, by + h / 2 - 3, w, 6); };
      box(-184, -188, 30, 30, '#2e7d32', '#ffcf2e'); box(-150, -200, 26, 38, '#e0453a', '#fff'); box(-128, -178, 24, 22, '#5b7fd6', '#ffcf2e');
    }
    // ryggstøet: høyt og buet, med en krøll øverst
    const RYGG = 'M-200 -40c-18-74-10-140 40-150 30-6 46 18 34 36-8 12-26 10-26-2 0-8 8-10 12-6-2-14-18-16-30-8-26 18-26 70-14 130z';
    if (ok('rygg')) { fill(RYGG, bodyFill); if (gold) { g.strokeStyle = trim; g.lineWidth = 5; g.stroke(P('M-188 -46c-12-60-6-112 30-126')); } g.fillStyle = 'rgba(255,255,255,.18)'; g.fill(P('M-190 -60c-10-50-4-100 20-116 4 4-14 40-12 116z')); }
    else ghost(RYGG);
    // puta på setet (med knapper)
    if (ok('puta')) { fill('M-178 -44c-4-26 6-36 30-36h120c26 0 34 12 30 36z', lin(0, -80, 0, -44, ['#7fa2ee', '#4a6cc4']), 4); g.fillStyle = 'rgba(0,0,0,.25)'; for (const bx of [-140, -90, -40]) { g.beginPath(); g.arc(bx, -60, 3.5, 0, 7); g.fill(); } }
    // kartet rullet på setet
    if (ok('kart')) { g.save(); g.translate(40, -60); g.rotate(-.25); fill('M-26 -9h52v18h-52z', '#f3e2b4', 3); g.strokeStyle = '#c4a46a'; g.lineWidth = 2; g.beginPath(); g.moveTo(-14, -9); g.lineTo(-14, 9); g.moveTo(6, -9); g.lineTo(6, 9); g.stroke(); D_circ(g, -26, 0, 9, '#e8d39e', K); D_circ(g, -26, 0, 3, '#c4a46a', null); g.restore(); }
    // selve sledekassa (setet)
    const SETE = 'M-198 -44h312c10 0 16 8 13 18-8 28-30 50-64 52H-150c-30 0-48-24-48-56z';
    if (ok('setet')) {
      fill(SETE, bodyFill);
      // pyntefelt på siden
      if (gold) {
        g.strokeStyle = trim; g.lineWidth = 4; g.stroke(P('M-180 -30h276c-6 20-22 36-50 38H-146c-20 0-32-16-34-38z'));
        g.lineWidth = 3.5; g.stroke(P('M-120 -8c10-20 30-20 34-4 2 10-10 14-14 6M-40 -8c10-20 30-20 34-4 2 10-10 14-14 6M-80 -12c-10 14-30 14-34 2M2 -12c-10 14-30 14-34 2'));
        for (const bx of [-160, 60]) { D_circ(g, bx, -10, 8, trim, K); }
      } else { g.strokeStyle = bodyDark; g.lineWidth = 4; g.stroke(P('M-180 -30h276c-6 20-22 36-50 38H-146c-20 0-32-16-34-38z')); }
      g.fillStyle = 'rgba(255,255,255,.2)'; g.fill(P('M-194 -40h300c4 0 6 3 5 6H-194z'));
      if (!red) { g.strokeStyle = 'rgba(90,55,25,.35)'; g.lineWidth = 2; g.stroke(P('M-170 -20c60 4 140-4 250 2M-160 2c70 4 120-2 210 2')); }
      fill('M-202 -50h320c6 0 8 8 2 10H-202c-6 0-6-10 0-10z', trim, 3);
    } else ghost(SETE);
    // teppet henger over kanten
    if (ok('teppe')) { const p = fill('M-40 -60h76l6 56c-14 6-28 2-42 6-16 4-30-2-42-4z', '#2e7d32', 4); g.save(); g.clip(p); g.strokeStyle = '#e0453a'; g.lineWidth = 7; g.stroke(P('M-26 -64v80M2 -64v80M28 -64v80M-50 -38h100M-50 -14h100')); g.strokeStyle = '#ffcf2e'; g.lineWidth = 2; g.stroke(P('M-32 -64v80M-4 -64v80M22 -64v80M-50 -44h100M-50 -20h100')); g.restore(); g.strokeStyle = '#f4f1ea'; g.lineWidth = 3; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(-36 + i * 12, 2 - (i % 2) * 2); g.lineTo(-36 + i * 12, 12); g.stroke(); } }
    // bjeller langs kassa
    if (ok('bjelleklang')) { g.strokeStyle = '#6b3a1e'; g.lineWidth = 4; g.beginPath(); g.moveTo(-180, 2); g.quadraticCurveTo(-60, 22, 96, 2); g.stroke(); for (let i = 0; i < 6; i++) { const bx = -170 + i * 52, by = 10 + Math.sin(i / 5 * Math.PI) * 9 + Math.sin(t * 6 + i) * 1.5; D_circ(g, bx, by, 9, lin(bx, by - 9, bx, by + 9, ['#fff1a8', '#e0a81e']), K); g.fillStyle = K; g.beginPath(); g.arc(bx, by + 4, 2.5, 0, 7); g.fill(); } }
    // hornet på siden
    if (ok('horn')) { g.save(); g.translate(-96, -24); g.scale(.8, .8); fill('M-40 4c24-2 46-14 56-30 4-6 12-4 12 4v34c-2 6-8 8-12 4-14-8-34-10-56-8z', lin(0, -30, 0, 20, ['#fff1a8', '#e0a81e']), 3); D_circ(g, -42, 6, 5, '#c08a12', K); g.restore(); }
    // høyre mei foran, med stivere
    runner('meiH', 0, 0, false);
    if (ok('setet')) struts(0, 0);
    // fotbrettet
    const FOT = 'M110 -12h64c10 0 14 8 10 16l-8 16H104z';
    if (ok('fot')) { fill(FOT, lin(0, -12, 0, 20, ['#a06c3a', '#6e4520'])); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2; g.stroke(P('M116 0h60')); } else ghost(FOT);
    // skjæra: framstykket som bøyer seg opp i en krøll
    const SKJ = 'M160 22c42-10 58-56 46-102-4-16 10-26 22-18 14 10 8 30-6 26 12 52-6 96-56 108z';
    if (ok('skjaera')) { fill(SKJ, bodyFill); if (gold) { g.strokeStyle = trim; g.lineWidth = 4; g.stroke(P('M172 8c26-14 38-46 32-84')); D_circ(g, 214, -92, 5, trim, K); } }
    else ghost(SKJ);
    // styrestanga
    if (ok('styre')) { g.strokeStyle = K; g.lineWidth = 11; g.stroke(P('M124 -16l34-88')); g.strokeStyle = gold ? '#f2c230' : '#8a5a2a'; g.lineWidth = 6; g.stroke(P('M124 -16l34-88')); D_circ(g, 159, -108, 10, '#e0453a', K); }
    // kompasset og nøkkelen på fronten
    if (ok('kompass')) { D_circ(g, 94, -24, 15, trim, K); D_circ(g, 94, -24, 10, '#f4f1ea', null); g.save(); g.translate(94, -24); g.rotate(Math.sin(t * 2) * .6); g.fillStyle = '#e0453a'; g.beginPath(); g.moveTo(0, -9); g.lineTo(3, 0); g.lineTo(-3, 0); g.fill(); g.fillStyle = '#121736'; g.beginPath(); g.moveTo(0, 9); g.lineTo(3, 0); g.lineTo(-3, 0); g.fill(); g.restore(); }
    if (ok('nokkel')) { g.save(); g.translate(150, -30); g.rotate(-.2); g.fillStyle = '#f2c230'; g.strokeStyle = K; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); g.stroke(); g.fillStyle = K; g.beginPath(); g.arc(0, 0, 3, 0, 7); g.fill(); g.fillStyle = '#f2c230'; g.fillRect(8, -3, 24, 6); g.strokeRect(8, -3, 24, 6); g.fillRect(24, 2, 4, 7); g.fillRect(30, 2, 3, 5); g.restore(); }
    // tømmene og seletøyet fram til reinsdyrene
    if (ok('tommer')) { g.strokeStyle = '#6b3a1e'; g.lineWidth = 5; g.beginPath(); g.moveTo(-20, -60); g.quadraticCurveTo(140, -40 + Math.sin(t * 3) * 6, o.reinsX || 300, o.reinsY || -60); g.stroke(); }
    if (ok('sele')) { g.strokeStyle = '#5a2e14'; g.lineWidth = 9; g.beginPath(); g.moveTo(200, -30); g.lineTo(o.reinsX || 300, (o.reinsY || -60) + 30); g.stroke(); g.strokeStyle = '#f2c230'; g.lineWidth = 2; g.setLineDash([4, 10]); g.stroke(); g.setLineDash([]); }
    // reinsdyrbjella henger i krølla foran
    if (ok('reinbjelle')) { const sw = Math.sin(t * 4) * .3; g.save(); g.translate(222, -88); g.rotate(sw); g.strokeStyle = '#e0453a'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 14); g.stroke(); fill('M-12 34c0-16 4-22 12-22s12 6 12 22z', lin(0, 12, 0, 34, ['#ffffff', '#a8b0bc']), 3); D_circ(g, 0, 36, 3, K, null); g.restore(); }
    // lykta på en buet stang
    if (ok('lykt')) { g.strokeStyle = K; g.lineWidth = 6; g.stroke(P('M142 -34c0-50 10-70 34-74')); const lx = 178, ly = -104; g.fillStyle = `rgba(255,214,90,${.28 + .14 * Math.sin(t * 6)})`; g.beginPath(); g.arc(lx, ly + 20, 30, 0, 7); g.fill(); fill(`M${lx - 10} ${ly + 6}h20v26h-20z`, '#ffdf6e', 4); fill(`M${lx - 13} ${ly}h26l-4 7h-18z`, '#333', 3); fill(`M${lx - 12} ${ly + 32}h24v5h-24z`, '#333', 3); }
    // flagget og julestjerna bak
    if (ok('flagg')) { g.strokeStyle = K; g.lineWidth = 5; g.stroke(P('M-204 -150v-90')); const w = Math.sin(t * 5) * 6; fill(`M-204 -240c20 ${-6 + w} 40 ${6 - w} 58 0v34c-18 ${6 - w} -38 ${-6 + w} -58 0z`, '#e0453a', 3); }
    if (ok('stjerne')) { g.fillStyle = `rgba(255,240,150,${.3 + .2 * Math.sin(t * 4)})`; g.beginPath(); g.arc(-204, ok('flagg') ? -250 : -196, 30, 0, 7); g.fill(); g.fillStyle = '#ffe36b'; g.strokeStyle = K; g.lineWidth = 3; star(g, -204, ok('flagg') ? -250 : -196, 20, true); }
    g.restore();
  }
  function star(g, x, y, r, stroke) {
    g.beginPath(); for (let j = 0; j < 10; j++) { const rr = j % 2 ? r * .45 : r, a = j * Math.PI / 5 - Math.PI / 2; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); if (stroke) g.stroke();
  }
  // reinsdyr fra siden, mot høyre. ph: gangen.
  function reindeer(g, x, y, s, ph, nose) {
    g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.lineCap = 'round';
    const leg = (lx, a) => { g.strokeStyle = K; g.lineWidth = 9; g.beginPath(); g.moveTo(lx, 10); g.lineTo(lx + Math.sin(a) * 16, 50); g.stroke(); g.strokeStyle = '#8a5a34'; g.lineWidth = 5; g.beginPath(); g.moveTo(lx, 10); g.lineTo(lx + Math.sin(a) * 16, 50); g.stroke(); };
    leg(-30, ph); leg(-18, ph + 2); leg(26, ph + 1); leg(38, ph + 3);
    g.fillStyle = '#9a6a40'; g.strokeStyle = K; g.lineWidth = 4; g.beginPath(); g.ellipse(0, 0, 48, 22, 0, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#f4e6d0'; g.beginPath(); g.ellipse(4, 10, 30, 8, 0, 0, 7); g.fill();
    g.fillStyle = '#9a6a40'; g.beginPath(); g.moveTo(34, -8); g.lineTo(58, -40); g.lineTo(72, -32); g.lineTo(50, 4); g.closePath(); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(70, -42, 20, 12, -.3, 0, 7); g.fill(); g.stroke();
    D_circ(g, 88, -48, 6, nose ? '#e0302a' : '#2a1a10', K);
    g.fillStyle = K; g.beginPath(); g.arc(70, -48, 3, 0, 7); g.fill();
    g.strokeStyle = '#6b4a2a'; g.lineWidth = 5; g.beginPath(); g.moveTo(62, -52); g.lineTo(52, -84); g.moveTo(56, -70); g.lineTo(42, -76); g.moveTo(54, -78); g.lineTo(62, -94); g.moveTo(68, -54); g.lineTo(74, -86); g.moveTo(72, -72); g.lineTo(86, -80); g.stroke();
    g.fillStyle = '#9a6a40'; g.beginPath(); g.ellipse(-50, -6, 8, 5, -.6, 0, 7); g.fill();
    g.restore();
  }
  // hele spannet: sleden med julenissen og to reinsdyr foran
  function team(g, x, y, s, t, o = {}) {
    g.save(); g.translate(x, y); g.scale(s, s);
    const ph = t * 10;
    reindeer(g, 460, -40, 0.9, ph, false); reindeer(g, 330, -30, 0.9, ph + 1.5, true);
    sled(g, 0, 0, 1, () => true, { all: true, t, reinsX: 330, reinsY: -60 });
    // julenissen sitter i sleden
    g.save(); g.translate(-60, -70); g.scale(.42, .42); julenisse(g, 0, 0, 1, { mood: o.mood || 'glad', t, wave: o.wave }); g.restore();
    g.restore();
  }

  // natthimmel med stjerner og måne (tegnes én gang)
  function nightSky(D, w, h, moon) {
    return D.tex('nattsky' + w + 'x' + h + (moon ? 'm' : ''), w, h, (c, W, H, R) => {
      const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0b1030'); gr.addColorStop(.7, '#26336b'); gr.addColorStop(1, '#45508a'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 140; i++) { c.fillStyle = `rgba(255,255,255,${.25 + R() * .7})`; c.beginPath(); c.arc(R() * W, R() * H * .75, .6 + R() * 1.7, 0, 7); c.fill(); }
      if (moon) { const mg = c.createRadialGradient(W * .8, H * .2, 10, W * .8, H * .2, 140); mg.addColorStop(0, 'rgba(255,250,220,.5)'); mg.addColorStop(1, 'rgba(255,250,220,0)'); c.fillStyle = mg; c.fillRect(0, 0, W, H); c.fillStyle = '#fff7d6'; c.beginPath(); c.arc(W * .8, H * .2, 44, 0, 7); c.fill(); c.fillStyle = 'rgba(0,0,0,.06)'; c.beginPath(); c.arc(W * .8 - 12, H * .2 - 8, 10, 0, 7); c.arc(W * .8 + 14, H * .2 + 10, 7, 0, 7); c.fill(); }
    });
  }
  // snødekte hus med lys i vinduene (Maihaugen om natta)
  function village(D, w, h, seed) {
    return D.tex('landsby' + w + 'x' + h + (seed || 0), w, h, (c, W, H, R) => {
      // fjell og skog bak
      c.fillStyle = '#2c3866'; c.beginPath(); c.moveTo(0, H * .55); for (let x = 0; x <= W; x += 60) c.lineTo(x, H * .42 + Math.sin(x * .01 + 1) * 30 + R() * 20); c.lineTo(W, H); c.lineTo(0, H); c.fill();
      c.fillStyle = '#e8eefc'; c.fillRect(0, H * .72, W, H * .28);
      const gr = c.createLinearGradient(0, H * .72, 0, H); gr.addColorStop(0, '#f4f7ff'); gr.addColorStop(1, '#c9d4f0'); c.fillStyle = gr; c.fillRect(0, H * .72, W, H * .28);
      for (let i = 0; i < 16; i++) { const tx = R() * W, ty = H * .62 + R() * 30, ts = 30 + R() * 30; c.fillStyle = '#1f4a3a'; c.beginPath(); c.moveTo(tx, ty - ts * 2); c.lineTo(tx - ts * .7, ty); c.lineTo(tx + ts * .7, ty); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(tx, ty - ts * 2); c.lineTo(tx - ts * .25, ty - ts * 1.3); c.lineTo(tx + ts * .25, ty - ts * 1.3); c.fill(); }
      const houses = 7;
      for (let i = 0; i < houses; i++) {
        const hw = 120 + R() * 70, hh = 70 + R() * 40, hx = i * W / houses + R() * 30, hy = H * .78 - hh * .2;
        c.fillStyle = ['#7a3b2a', '#6b4a2a', '#8a2f2f', '#5a4a3a'][i % 4]; c.fillRect(hx, hy - hh, hw, hh);
        c.fillStyle = '#3a2a22'; c.beginPath(); c.moveTo(hx - 12, hy - hh); c.lineTo(hx + hw / 2, hy - hh - 50); c.lineTo(hx + hw + 12, hy - hh); c.fill();
        c.fillStyle = '#fff'; c.beginPath(); c.moveTo(hx - 14, hy - hh + 2); c.lineTo(hx + hw / 2, hy - hh - 50); c.lineTo(hx + hw + 14, hy - hh + 2); c.lineTo(hx + hw + 8, hy - hh + 10); c.lineTo(hx + hw / 2, hy - hh - 36); c.lineTo(hx - 8, hy - hh + 10); c.fill();
        for (let k = 0; k < 3; k++) { const wx = hx + 16 + k * (hw - 40) / 2, wy = hy - hh + 22; const lg = c.createRadialGradient(wx + 10, wy + 10, 2, wx + 10, wy + 10, 34); lg.addColorStop(0, 'rgba(255,214,110,.6)'); lg.addColorStop(1, 'rgba(255,214,110,0)'); c.fillStyle = lg; c.fillRect(wx - 24, wy - 24, 68, 68); c.fillStyle = '#ffd86e'; c.fillRect(wx, wy, 20, 20); c.strokeStyle = '#3a2a22'; c.lineWidth = 3; c.strokeRect(wx, wy, 20, 20); c.beginPath(); c.moveTo(wx + 10, wy); c.lineTo(wx + 10, wy + 20); c.moveTo(wx, wy + 10); c.lineTo(wx + 20, wy + 10); c.stroke(); }
      }
    });
  }
  // snø som faller
  function makeSnow(n) { const a = []; for (let i = 0; i < n; i++) a.push({ x: Math.random() * 1200, y: Math.random() * 800, r: 1.5 + Math.random() * 3.5, v: 30 + Math.random() * 50, p: Math.random() * 6 }); return a; }
  function snowStep(a, dt, t, wind) { for (const f of a) { f.y += f.v * dt; f.x += (Math.sin(t + f.p) * 14 + (wind || 0)) * dt; if (f.y > 810) { f.y = -10; f.x = Math.random() * 1200; } if (f.x > 1210) f.x = -10; if (f.x < -10) f.x = 1210; } }
  function snowDraw(g, a) { g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); for (const f of a) { g.moveTo(f.x + f.r, f.y); g.arc(f.x, f.y, f.r, 0, 7); } g.fill(); }
  const LETT = () => document.body.classList.contains('lett');

  // tekst som kommer fram litt etter litt, i en boks
  function wrap(g, text, maxW, size) {
    g.font = `900 ${size}px "Trebuchet MS", system-ui, sans-serif`;
    const words = text.split(' '), lines = []; let cur = '';
    for (const w of words) { const t = cur ? cur + ' ' + w : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
    if (cur) lines.push(cur); return lines;
  }
  function textBox(g, D, text, shown, y, size, o = {}) {
    const lines = wrap(g, text, o.maxW || 1000, size);
    const lh = size * 1.2, h = lines.length * lh + size * .9, w = Math.min(1120, Math.max(...lines.map(l => g.measureText(l).width)) + size * 1.6);
    D.rr(600 - w / 2, y - h / 2, w, h, size * .6, o.bg || 'rgba(255,255,255,.94)', o.stroke || '#e0457b', 5);
    let left = shown;
    lines.forEach((l, i) => { const part = l.slice(0, Math.max(0, left)); left -= l.length + 1; D.text(part, 600 - g.measureText(l).width / 2 + g.measureText(part).width / 2, y - h / 2 + size * .45 + lh * i + lh / 2, size, o.fg || '#121736'); });
  }
  // en snakkeboble fra julenissen
  function bubble(g, D, text, shown, x, y, w, size, tail) {
    const lines = wrap(g, text, w - size * 1.4, size), lh = size * 1.2, h = lines.length * lh + size;
    D.rr(x, y, w, h, 26, '#fff', '#121736', 5);
    if (tail) { g.fillStyle = '#fff'; g.strokeStyle = '#121736'; g.lineWidth = 5; g.beginPath(); g.moveTo(tail[0], y + h - 3); g.lineTo(tail[1], y + h + tail[2]); g.lineTo(tail[0] + 44, y + h - 3); g.fill(); g.stroke(); g.fillRect(tail[0] + 3, y + h - 9, 38, 10); }
    let left = shown;
    lines.forEach((l, i) => { const part = l.slice(0, Math.max(0, left)); left -= l.length + 1; D.text(part, x + size * .7 + g.measureText(part).width / 2, y + size * .5 + lh * i + lh / 2, size, '#121736'); });
    return h;
  }
  // knapper over tegneflaten (høyttaler, hopp over, og en stor knapp)
  function overlay(api, btns) {
    const el = document.createElement('div');
    el.style.cssText = 'position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none';
    for (const b of btns) {
      const e = document.createElement('button'); e.type = 'button'; e.className = b.cls || 'btn'; e.innerHTML = b.html; e.style.cssText = 'position:absolute;pointer-events:auto;' + (b.css || '');
      e.onclick = ev => { ev.stopPropagation(); b.fn(); }; el.appendChild(e); b.el = e;
    }
    api.layer(el); return el;
  }
  const SAY_BTN = { cls: 'sayb' };

  // ---------- introduksjonen (omtrent 20 sekunder) ----------
  const SCENES = [
    { d: 3.0, txt: 'DET ER NATT TIL 1. DESEMBER …', say: 'Det er natt til første desember.' },
    { d: 3.2, txt: 'JULENISSEN ER UTE PÅ PRØVETUR MED SLEDEN SIN.', say: 'Julenissen er ute på prøvetur med sleden sin.' },
    { d: 3.0, txt: 'MEN PLUTSELIG … KNAKK!', say: 'Men plutselig. Knakk!' },
    { d: 2.2, txt: 'KRASJ!', say: 'Krasj!' },
    { d: 3.2, txt: '24 DELER ER SPREDT OVER HELE MAIHAUGEN!', say: 'Tjuefire deler er spredt over hele Maihaugen!' },
    { d: 3.0, txt: 'UTEN SLEDEN BLIR DET INGEN JUL …', say: 'Uten sleden blir det ingen jul.' },
    { d: 4.2, txt: 'NISSEN NILS, KAN DU HJELPE MEG Å FINNE ALLE DELENE FØR JULAFTEN?', say: 'Nissen Nils, kan du hjelpe meg å finne alle delene før julaften?' },
    { d: 99, txt: 'JULENISSEN PÅ MAIHAUGEN', say: 'Julenissen på Maihaugen!' }
  ];
  MG.games.intro = {
    title: 'Julenissen på Maihaugen', pauseOnDialog: false, noAutoFx: true,
    init(api) {
      this.t = 0; this.sc = 0; this.st = 0; this.snow = makeSnow(LETT() ? 40 : 90); this.flying = []; this.shake = 0; this.done = false;
      this.parts = PARTS.map((p, i) => ({ em: p.em, x: 600, y: 420, tx: 120 + (i % 8) * 136 + Math.random() * 40, ty: 250 + Math.floor(i / 8) * 150 + Math.random() * 40, d: i * .06 }));
      const btns = [{ ...SAY_BTN, html: MG.SAY_SVG, css: 'left:16px;bottom:16px', fn: () => api.say(SCENES[this.sc].say) }];
      if (api.opts.canSkip) btns.push({ html: 'HOPP OVER ⏭', css: 'right:16px;bottom:16px;font-size:22px;padding:10px 20px;background:#8fd3ff;color:#08324d;box-shadow:0 5px 0 #3b8ec2', fn: () => this.end() });
      this.yes = { html: 'JA, JEG HJELPER!', css: 'left:50%;bottom:7%;transform:translateX(-50%);font-size:34px;padding:16px 40px;display:none', fn: () => this.end() };
      btns.push(this.yes);
      overlay(api, btns);
      this.enter(0);
    },
    enter(i) {
      this.sc = i; this.st = 0; const a = this.api;
      if (i === 0) a.sfx('bells');
      if (i === 1) a.sfx('bells');
      if (i === 2) a.sfx('drama');
      if (i === 3) { a.sfx('crash'); this.shake = .8; a.fx.burst(600, 560, { kind: 'puff', n: 26, speed: 380, size: 1.6 }); a.fx.burst(600, 560, { kind: 'spark', n: 20, speed: 420 }); }
      if (i === 4) a.sfx('whoosh');
      if (i === 6) a.sfx('happy');
      if (i === 7) { a.sfx('fanfare'); this.yes.el.style.display = 'block'; a.fx.burst(600, 330, { kind: 'star', n: 24, speed: 420 }); a.fx.burst(600, 330, { kind: 'confetti', n: 30, speed: 380 }); }
    },
    end() { if (this.done) return; this.done = true; this.api.clearPanel(); this.api.close({ intro: true }); },
    update(dt) {
      this.t += dt; this.st += dt; this.shake = Math.max(0, this.shake - dt);
      snowStep(this.snow, dt, this.t, this.sc === 2 ? 60 : 0);
      const s = SCENES[this.sc];
      if (this.st >= s.d && this.sc < SCENES.length - 1) this.enter(this.sc + 1);
      if (this.sc === 4) for (const p of this.parts) if (!p.lit && this.st > p.d + .9) { p.lit = true; this.api.fx.burst(p.tx, p.ty, { kind: 'spark', n: 5, speed: 120 }); }
      if (this.sc === 7 && Math.random() < dt * 4) this.api.fx.burst(200 + Math.random() * 800, 200 + Math.random() * 260, { kind: 'star', n: 4, speed: 140 });
    },
    draw(g) {
      const D = this.api.D, t = this.t, st = this.st, sc = this.sc;
      g.save();
      if (this.shake > 0) g.translate((Math.random() - .5) * 30 * this.shake, (Math.random() - .5) * 30 * this.shake);
      D.img(nightSky(D, 1200, 800, true), 0, 0, 1200, 800);
      if (sc <= 3 || sc >= 5) D.img(village(D, 1200, 800, 1), 0, 0, 1200, 800);
      if (sc === 1) {
        // et lys og bjeller på himmelen
        const k = Math.min(1, st / 1.4), lx = -50 + st * 260, ly = 270 + Math.sin(st * 2) * 20;
        const gr = g.createRadialGradient(lx, ly, 2, lx, ly, 80); gr.addColorStop(0, `rgba(255,240,180,${k})`); gr.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = gr; g.fillRect(lx - 80, ly - 80, 160, 160);
        if (st > 1.2) team(g, -300 + (st - 1.2) * 420, 300, .38, t, { wave: true });
      }
      if (sc === 2) {
        // sleden suser over takene, slingrer og hikster
        const x = 100 + st * 330, y = 260 + Math.sin(st * 9) * 26 + st * 10, a = Math.sin(st * 11) * .18;
        g.save(); g.translate(x, y); g.rotate(a); team(g, 0, 0, .42, t); g.restore();
        if (st > 1.8) { g.save(); g.translate(x + 40, y + 20); D.label('KNAKK!', 0, 0, 46, '#e0453a'); g.restore(); }
      }
      if (sc === 3) {
        // sleden stuper mot bakken
        const k = Math.min(1, st / .5), x = 120 + 480 * k, y = 300 + 300 * k * k;
        if (st < .6) { g.save(); g.translate(x, y); g.rotate(.6 * k); team(g, 0, 0, .42, t, { mood: 'lei' }); g.restore(); }
        else { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(600, 640, 260, 70, 0, 0, 7); g.fill(); g.save(); g.translate(560, 600); g.rotate(2.6); sled(g, 0, 0, .35, () => true, { all: true, t }); g.restore(); }
        if (st > .5) { g.save(); const s = 1 + Math.min(1, (st - .5) * 3) * .4; g.translate(600, 220); g.scale(s, s); D.text('KRASJ!', 0, 0, 120, '#ffcf2e'); g.strokeStyle = '#e0453a'; g.lineWidth = 6; g.strokeText('KRASJ!', 0, 0); g.restore(); }
      }
      if (sc === 4) {
        // delene flyr ut over hele Maihaugen
        D.img(D.tex('introkart', 1200, 800, (c, W, H, R) => {
          c.fillStyle = '#dfe8f7'; c.fillRect(0, 0, W, H);
          for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { c.fillStyle = (i + j) % 2 ? '#eef3fb' : '#e3ebf8'; c.fillRect(60 + i * 360, 170 + j * 200, 350, 190); }
          c.strokeStyle = '#c9b48a'; c.lineWidth = 14; c.lineCap = 'round'; c.beginPath(); c.moveTo(60, 400); c.bezierCurveTo(400, 300, 700, 520, 1140, 380); c.moveTo(600, 170); c.bezierCurveTo(560, 400, 660, 500, 600, 760); c.stroke();
          for (let i = 0; i < 30; i++) { const x = 70 + R() * 1060, y = 180 + R() * 570; c.fillStyle = '#7a3b2a'; c.fillRect(x, y, 40, 26); c.fillStyle = '#fff'; c.fillRect(x - 3, y - 6, 46, 9); }
          for (let i = 0; i < 40; i++) { const x = 70 + R() * 1060, y = 180 + R() * 570; c.fillStyle = '#2f5d46'; c.beginPath(); c.arc(x, y, 12, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - 3, y - 4, 5, 0, 7); c.fill(); }
        }), 0, 0, 1200, 800);
        for (const p of this.parts) {
          const k = Math.max(0, Math.min(1, (st - p.d) / .9)), x = p.x + (p.tx - p.x) * k, y = p.y + (p.ty - p.y) * k - Math.sin(k * Math.PI) * 220;
          if (p.lit) { g.fillStyle = `rgba(255,240,160,${.4 + .3 * Math.sin(t * 6 + p.tx)})`; g.beginPath(); g.arc(x, y, 30, 0, 7); g.fill(); }
          MG.emo(g, p.em, x, y, 40);
        }
      }
      if (sc === 5) {
        // julenissen kryper ut av snøfonna
        const up = Math.min(1, st / 1.2);
        julenisse(g, 600, 760 + (1 - up) * 220, 1.05, { mood: 'lei', t, snow: Math.max(0, 1 - Math.max(0, st - 1.4) * 1.5) });
        g.fillStyle = '#fff'; g.beginPath(); g.ellipse(600, 780, 300, 70, 0, 0, 7); g.fill();
        if (st > 1.4 && st < 1.9 && !this.shook) { this.shook = true; this.api.fx.burst(600, 520, { kind: 'puff', n: 16, speed: 300 }); }
      }
      if (sc === 6) {
        julenisse(g, 760, 770, 1.0, { mood: 'lei', t });
        const k = Math.min(1, st / 1.0), nx = -100 + 420 * k;
        D.nils(nx, 770 + (k < 1 ? Math.abs(Math.sin(st * 14)) * -14 : 0), 1.05, { coat: '#b3242a' });
      }
      if (sc === 7) {
        julenisse(g, 840, 780, .85, { mood: 'glad', t, wave: true });
        D.nils(330, 780, .95, { coat: '#b3242a' });
        const s = Math.min(1, st / .6);
        g.save(); g.translate(600, 250); g.scale(s, s);
        g.lineJoin = 'round'; g.font = '900 86px "Trebuchet MS", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
        for (const [txt, y] of [['JULENISSEN', -55], ['PÅ MAIHAUGEN', 45]]) { g.lineWidth = 14; g.strokeStyle = '#e0457b'; g.strokeText(txt, 0, y + 6); g.lineWidth = 10; g.strokeStyle = '#121736'; g.strokeText(txt, 0, y); g.fillStyle = '#ffcf2e'; g.fillText(txt, 0, y); }
        g.restore();
      }
      snowDraw(g, this.snow);
      g.restore();
      if (sc < 7) { const s = SCENES[sc]; textBox(g, D, s.txt, Math.floor(st * 42), sc === 4 ? 100 : 96, sc === 3 ? 64 : 48); }
      D.vignette(.35);
    }
  };

  // ---------- julekalenderen ----------
  // opts: { mode: 'auto' | 'view', G, now, lukes, today, hint(n), partOf(n) → del bak luke n, onOpen(n), firstDay }
  const CAL = { x: 330, y: 110, w: 560, h: 420, cols: 6, rows: 4 };
  const cell = n => { const i = n - 1, cw = CAL.w / CAL.cols, ch = CAL.h / CAL.rows; return { x: CAL.x + (i % CAL.cols) * cw + 8, y: CAL.y + 60 + Math.floor(i / CAL.cols) * (ch - 14) + 4, w: cw - 16, h: ch - 26 }; };
  MG.games.kalender = {
    title: 'Julekalenderen', pauseOnDialog: false, noAutoFx: true,
    init(api) {
      const o = api.opts; this.o = o; this.t = 0; this.snow = makeSnow(LETT() ? 25 : 60); this.state = 'wall'; this.zoom = 0; this.openAnim = {}; this.done = false;
      this.opened = new Set(o.G.luker || []);
      this.today = o.lukes; // den nyeste luka som er åpnet
      this.locked = o.today >= 1 && o.today <= 24 && o.lukes < o.today ? o.today : 0;
      const btns = [{ ...SAY_BTN, html: MG.SAY_SVG, css: 'left:16px;bottom:16px', fn: () => api.say(this.sayText()) }];
      this.goBtn = { html: 'TIL KARTET ➜', css: 'right:16px;bottom:16px;font-size:26px;padding:12px 26px', fn: () => this.leave() };
      btns.push(this.goBtn);
      overlay(api, btns);
      api.sfx('bells');
      this.msg = this.wallText();
      if (this.locked && o.mode !== 'view') this.autoT = o.firstDay ? 9 : 4.5;
    },
    wallText() {
      if (this.locked) return this.o.firstDay && this.o.lukes === 0 ? 'Kom tilbake i kveld kl. 18, så leter vi etter den første slededelen!' : `Luka åpnes kl. ${lukeKl(this.locked)}. Til da kan du gå rundt og spille!`;
      if (this.today && !this.opened.has(this.today)) return 'Trykk på luke ' + this.today + '!';
      const miss = this.missing(); if (miss.length) return 'Luker som glitrer, kan du ta igjen. Trykk på dem!';
      return 'God jul fra julenissen!';
    },
    missing() { const a = []; for (let n = 1; n <= Math.min(24, this.today); n++) if (!this.opened.has(n)) a.push(n); return a; },
    sayText() { return this.state === 'nisse' ? this.nisseText : this.msg; },
    down(x, y) {
      if (this.state === 'nisse') { if (this.revealed >= this.nisseText.length) this.closeNisse(); else this.revealed = 999; return; }
      if (this.state !== 'wall') return;
      for (let n = 1; n <= 24; n++) {
        const c = cell(n);
        if (x > c.x && x < c.x + c.w && y > c.y && y < c.y + c.h) {
          if (n <= this.today && !this.opened.has(n)) return this.openLuke(n);
          if (n === this.locked) { this.api.sfx('bad'); this.msg = `Luka åpnes kl. ${lukeKl(n)}.`; this.shakeN = n; this.shakeT = .5; return; }
          if (n > this.today) { this.api.sfx('tick'); this.msg = `Luke ${n} åpnes ${n}. desember kl. ${lukeKl(n)}.`; return; }
          if (this.opened.has(n)) { const p = this.o.partOf(n); this.msg = p ? `Bak luke ${n} fant du ${p.name}.` : `Luke ${n} er åpnet. Delen kan du fortsatt finne!`; this.api.sfx('tick'); return; }
        }
      }
    },
    openLuke(n) {
      const a = this.api; this.opened.add(n); this.openAnim[n] = 0; a.sfx('fanfare');
      const c = cell(n); a.fx.burst(c.x + c.w / 2, c.y + c.h / 2, { kind: 'star', n: 16, speed: 320 }); a.fx.burst(c.x + c.w / 2, c.y + c.h / 2, { kind: 'spark', n: 14, speed: 240 });
      this.o.onOpen(n);
      const h = this.o.hint(n);
      this.nisseText = (n === this.today ? `Luke ${n}! ` : `Luke ${n}! Den tar vi igjen nå. `) + 'Dagens oppdrag: finn en slededel! ' + h;
      setTimeout(() => { if (this.dead) return; this.state = 'nisse'; this.revealed = 0; this.nT = 0; a.sfx('happy'); }, 900);
    },
    closeNisse() { this.state = 'wall'; this.msg = this.wallText(); this.api.sfx('pop'); },
    leave() { if (this.done) return; this.done = true; this.state = 'out'; this.zoom = 0; this.api.sfx('whoosh'); setTimeout(() => { if (this.dead) return; this.api.clearPanel(); this.api.close({ seen: [...this.opened] }); }, 650); },
    update(dt) {
      this.t += dt; snowStep(this.snow, dt, this.t, 0);
      for (const n in this.openAnim) this.openAnim[n] = Math.min(1, this.openAnim[n] + dt * 1.6);
      if (this.shakeT) this.shakeT = Math.max(0, this.shakeT - dt);
      if (this.state === 'nisse') { this.nT += dt; this.revealed = Math.max(this.revealed, Math.floor(this.nT * 30)); }
      if (this.state === 'out') this.zoom = Math.min(1, this.zoom + dt * 1.8);
      if (this.autoT != null && this.state === 'wall') { this.autoT -= dt; if (this.autoT <= 0) { this.autoT = null; this.leave(); } }
      if (!LETT() && Math.random() < dt * 2) for (const n of this.missing()) if (n !== this.today && Math.random() < .3) { const c = cell(n); this.api.fx.burst(c.x + Math.random() * c.w, c.y + Math.random() * c.h, { kind: 'spark', n: 2, speed: 60, life: .6 }); }
    },
    draw(g) {
      const D = this.api.D, t = this.t, o = this.o;
      g.save();
      if (this.state === 'out') { const s = 1 + this.zoom * 1.5; g.translate(600, 400); g.scale(1 / s, 1 / s); g.translate(-600, -400); g.globalAlpha = 1 - this.zoom; }
      // veggen i Nissens verksted
      D.img(D.tex('kalvegg', 1200, 800, (c, W, H, R) => {
        const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#7a4a2a'); gr.addColorStop(1, '#5a3418'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
        for (let y = 0; y < H; y += 48) { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, y, W, 3); for (let i = 0; i < 6; i++) { c.fillStyle = 'rgba(255,255,255,.04)'; c.fillRect(R() * W, y + 8 + R() * 30, 60 + R() * 120, 2); } }
        c.fillStyle = '#3a2010'; c.fillRect(0, H - 90, W, 90);
      }), 0, 0, 1200, 800);
      // vinduet med snø ute
      g.save(); g.beginPath(); g.roundRect(950, 120, 210, 260, 14); g.clip();
      D.img(nightSky(D, 1200, 800, false), 0, 0, 1200, 800);
      g.fillStyle = '#eef3ff'; g.fillRect(950, 330, 210, 60);
      g.fillStyle = 'rgba(255,255,255,.9)'; for (const f of this.snow) { const fx = 950 + (f.x % 210), fy = 120 + (f.y % 260); g.beginPath(); g.arc(fx, fy, f.r * .8, 0, 7); g.fill(); }
      g.restore();
      D.rr(950, 120, 210, 260, 14, null, '#3a2010', 14); g.strokeStyle = '#3a2010'; g.lineWidth = 10; g.beginPath(); g.moveTo(1055, 120); g.lineTo(1055, 380); g.moveTo(950, 250); g.lineTo(1160, 250); g.stroke();
      // girlander og lys
      for (let i = 0; i < 14; i++) { const x = 40 + i * 85, y = 40 + Math.sin(i * .8) * 10; D.circ(x, y, 9, ['#ffcf2e', '#e0453a', '#7ee081', '#8fd3ff'][i % 4], null); if (!LETT()) { g.fillStyle = `rgba(255,240,170,${.15 + .15 * Math.sin(t * 3 + i)})`; g.beginPath(); g.arc(x, y, 20, 0, 7); g.fill(); } }
      // selve kalenderen
      D.shadow(CAL.x + CAL.w / 2 + 10, CAL.y + CAL.h + 30, CAL.w / 2, 18, .3);
      D.rr(CAL.x - 20, CAL.y - 20, CAL.w + 40, CAL.h + 60, 22, '#c8302a', '#121736', 6);
      D.gloss(CAL.x - 20, CAL.y - 20, CAL.w + 40, CAL.h + 60, 22, .2);
      D.text('JULEKALENDER', CAL.x + CAL.w / 2, CAL.y + 22, 40, '#fff');
      for (let n = 1; n <= 24; n++) {
        const c = cell(n), isOpen = this.opened.has(n), anim = this.openAnim[n] != null ? this.openAnim[n] : 1;
        let sx = 0; if (this.shakeN === n && this.shakeT) sx = Math.sin(this.shakeT * 50) * 6;
        // bak luka
        D.rr(c.x + sx, c.y, c.w, c.h, 10, '#2a1408', '#121736', 3);
        if (isOpen) { const p = o.partOf(n); if (p) MG.emo(g, p.em, c.x + c.w / 2, c.y + c.h / 2, 42); else { D.text('?', c.x + c.w / 2, c.y + c.h / 2, 34, 'rgba(255,255,255,.4)'); } }
        // døra svinger opp
        const k = isOpen ? anim : 0;
        if (k < 1) {
          const dw = c.w * (1 - k);
          const isToday = n === this.today && !isOpen, isMiss = n < this.today && !isOpen, lock = n === this.locked;
          let col = '#f4efe2'; if (isToday) col = `rgb(255,${220 + Math.round(20 * Math.sin(t * 5))},120)`; if (isMiss) col = '#fff6c0';
          const pulse = isToday ? 1 + Math.sin(t * 5) * .05 : 1;
          g.save(); g.translate(c.x + sx, c.y + c.h / 2); g.scale(pulse, pulse);
          D.rr(0, -c.h / 2, dw, c.h, 10, col, '#121736', 3);
          if (dw > 30) D.text(String(n), dw / 2, 2, 34, lock ? '#8a8fa3' : '#121736');
          if (lock && dw > 30) MG.emo(g, '🔒', dw - 16, -c.h / 2 + 16, 22);
          g.restore();
          if (isToday && !LETT()) { g.strokeStyle = `rgba(255,207,46,${.5 + .5 * Math.sin(t * 5)})`; g.lineWidth = 6; g.beginPath(); g.roundRect(c.x - 4, c.y - 4, c.w + 8, c.h + 8, 12); g.stroke(); }
        }
      }
      // julenissen ved siden av kalenderen
      julenisse(g, 160, 760, .82, { mood: 'glad', t, wave: this.state === 'wall' });
      // beskjed
      if (this.state === 'wall') textBox(g, D, this.msg.toUpperCase(), 999, 640, 30, { maxW: 820 });
      g.restore();
      if (this.state === 'nisse') {
        // zoom inn: julenissen står bak luka og forteller dagens oppdrag
        g.fillStyle = 'rgba(10,14,40,.72)'; g.fillRect(0, 0, 1200, 800);
        D.rr(140, 90, 920, 620, 40, '#2a1408', '#ffcf2e', 10);
        g.save(); g.beginPath(); g.roundRect(150, 100, 900, 600, 32); g.clip();
        D.img(nightSky(D, 1200, 800, true), 0, 0, 1200, 800);
        julenisse(g, 330, 720, 1.05, { mood: 'glad', t, wave: true });
        g.restore();
        bubble(g, D, this.nisseText.toUpperCase(), this.revealed, 520, 150, 500, 34, [560, 440, 60]);
        D.text('TRYKK FOR Å GÅ VIDERE', 780, 670, 24, '#ffcf2e');
      }
      D.vignette(.25);
    }
  };

  // ---------- sledeverkstedet: sleden, julenissen, kjøp av deler og hint ----------
  // opts: { G, limit(), buy() → { ok, text }, hint() → { ok, text }, next: id på neste del som kan kjøpes, price, hintPrice(), go(navn) }
  MG.games.slede = {
    title: 'Sledeverkstedet', pauseOnDialog: false, noAutoFx: true,
    init(api) {
      this.t = 0; this.o = api.opts; this.msg = this.o.welcome(); this.shown = 0; this.bump = 0;
      const el = document.createElement('div'); el.style.cssText = 'position:absolute;left:0;top:0;right:0;bottom:0;pointer-events:none';
      const col = document.createElement('div'); col.className = 'sledeBtns'; el.appendChild(col);
      const mk = (html, fn, cls) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn ' + (cls || ''); b.innerHTML = html; b.onclick = e => { e.stopPropagation(); fn(); }; col.appendChild(b); return b; };
      this.bBuy = mk('', () => this.buy());
      this.bHint = mk('', () => this.hint(), 'alt');
      mk('📅 KALENDER', () => this.go('kalender'), 'alt');
      mk('🎬 SE INTROEN', () => this.go('intro'), 'alt');
      mk('⚙️ NYTT SPILL', () => this.go('innst'), 'alt');
      const say = document.createElement('button'); say.type = 'button'; say.className = 'sayb'; say.innerHTML = MG.SAY_SVG; say.style.cssText = 'position:absolute;left:16px;bottom:16px;pointer-events:auto';
      say.onclick = e => { e.stopPropagation(); api.say(this.msg); }; el.appendChild(say);
      api.layer(el); this.refresh();
      api.sfx('bells');
    },
    refresh() {
      const o = this.o, nx = o.nextBuy();
      this.bBuy.innerHTML = nx ? `🛒 KJØP ${nx.name.toUpperCase()} · ${nx.price} KR` : '🛒 ALT ER KJØPT';
      this.bBuy.disabled = !nx; this.bBuy.style.opacity = nx ? 1 : .5;
      const hp = o.hintPrice(); this.bHint.innerHTML = hp ? `💡 HINT · ${hp} KR` : '💡 HINT · GRATIS';
    },
    say(text, snd) { this.msg = text; this.shown = 0; if (snd) this.api.sfx(snd); },
    buy() { const r = this.o.buy(); this.say(r.text, r.ok ? 'fanfare' : 'bad'); if (r.ok) { this.bump = 1; this.api.fx.burst(470, 420, { kind: 'star', n: 24, speed: 360 }); this.api.fx.burst(470, 420, { kind: 'confetti', n: 24, speed: 320 }); } this.refresh(); },
    hint() { const r = this.o.hint(); this.say(r.text, r.ok ? 'pop' : 'bad'); this.refresh(); },
    go(name) { if (this.done) return; this.done = true; this.api.clearPanel(); this.api.close({ next: name }); },
    tiles() { return PARTS.map((p, i) => ({ p, x: 64 + (i % 12) * 66, y: 652 + Math.floor(i / 12) * 66 })); },
    down(x, y) {
      for (const tl of this.tiles()) if (Math.abs(x - tl.x) < 31 && Math.abs(y - tl.y) < 31) {
        const p = tl.p, G = this.o.G, own = (G.deler || []).includes(p.id), wait = (G.venter || []).includes(p.id);
        const how = p.kind === 'buy' ? `Den kan du kjøpe her for ${p.price} kroner.` : p.kind === 'gold' ? `Den får du for topp 5 i ${GAME_NAME[p.game]}, eller hvis du spiller det 3 ganger.` : `Den er gjemt ${p.where}.`;
        this.say(own ? `${p.name[0].toUpperCase() + p.name.slice(1)}. Den har du allerede!` : wait ? `${p.name[0].toUpperCase() + p.name.slice(1)}. Den venter hos meg til neste luke åpnes.` : `${p.name[0].toUpperCase() + p.name.slice(1)}. ${how}`, 'tick');
        return;
      }
    },
    update(dt) { this.t += dt; this.shown += dt * 40; this.bump = Math.max(0, this.bump - dt * 1.5); },
    draw(g) {
      const D = this.api.D, t = this.t, G = this.o.G, own = id => (G.deler || []).includes(id);
      D.img(D.tex('verksted', 1200, 800, (c, W, H, R) => {
        const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#6b3f22'); gr.addColorStop(1, '#4a2a14'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
        for (let y = 0; y < 560; y += 46) { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, y, W, 3); }
        for (let x = 0; x < W; x += 140) { c.fillStyle = 'rgba(0,0,0,.1)'; c.fillRect(x, 0, 4, 560); }
        c.fillStyle = '#3a2010'; c.fillRect(0, 560, W, 240);
        for (let x = 0; x < W; x += 90) { c.fillStyle = 'rgba(255,255,255,.04)'; c.fillRect(x, 560, 2, 240); }
        const lg = c.createRadialGradient(470, 200, 20, 470, 300, 520); lg.addColorStop(0, 'rgba(255,220,140,.35)'); lg.addColorStop(1, 'rgba(255,220,140,0)'); c.fillStyle = lg; c.fillRect(0, 0, W, H);
        // verktøy på veggen
        c.strokeStyle = '#2a1a10'; c.lineWidth = 6; c.beginPath(); c.moveTo(60, 120); c.lineTo(60, 220); c.moveTo(110, 120); c.lineTo(110, 200); c.stroke();
        c.fillStyle = '#9aa3ad'; c.fillRect(46, 110, 28, 16); c.fillRect(100, 110, 20, 30);
      }), 0, 0, 1200, 800);
      // lampe
      const n = (G.deler || []).length, s = 1 + this.bump * .06;
      D.label(`🛷 DELER ${n}/24`, 220, 46, 34, '#121736', '#ffcf2e');
      if ((G.venter || []).length) D.label(`🎁 ${G.venter.length} ${G.venter.length === 1 ? 'DEL VENTER' : 'DELER VENTER'} TIL NESTE LUKE`, 260, 96, 20, '#e0457b', '#fff');
      D.shadow(430, 500, 250, 22, .35);
      g.save(); g.translate(430, 440); g.scale(s, s); sled(g, 0, 0, .95, own, { t }); g.restore();
      julenisse(g, 1010, 600, .52, { mood: 'glad', t, wave: this.bump > 0 });
      // snakkeboble
      bubble(g, D, this.msg.toUpperCase(), Math.floor(this.shown), 520, 24, 360, 22, null);
      // delene nederst
      D.rr(24, 612, 790, 146, 20, 'rgba(0,0,0,.3)');
      for (const tl of this.tiles()) {
        const got = own(tl.p.id), wait = (G.venter || []).includes(tl.p.id);
        D.rr(tl.x - 29, tl.y - 29, 58, 58, 12, got ? '#fff6d6' : 'rgba(255,255,255,.18)', got ? '#ffcf2e' : 'rgba(255,255,255,.3)', 3);
        g.globalAlpha = got ? 1 : wait ? .8 : .3; MG.emo(g, tl.p.em, tl.x, tl.y, 34); g.globalAlpha = 1;
        if (wait) MG.emo(g, '🎁', tl.x + 18, tl.y - 18, 20);
        if (!got && !wait) D.text(tl.p.kind === 'buy' ? '🛒' : tl.p.kind === 'gold' ? '🏆' : '🔍', tl.x + 18, tl.y + 18, 14);
      }
      D.text('TRYKK PÅ EN DEL FOR Å HØRE HVOR DEN ER', 420, 784, 18, 'rgba(255,255,255,.7)');
      D.vignette(.25);
    }
  };

  // ---------- startskjermen: natt over Maihaugen med sleden ----------
  function startScene(cv) {
    const g = cv.getContext('2d'); let t = 0, last = performance.now(), on = true;
    const snow = makeSnow(LETT() ? 30 : 80);
    // et eget lite tegneverktøy for startskjermen (MG.draw tegner bare i spillvinduet)
    const tex = {}; const D = { tex: (k, w, h, paint) => { if (!tex[k]) { const c = document.createElement('canvas'); c.width = w; c.height = h; let x = 1; const R = () => { x = (x * 9301 + 49297) % 233280; return x / 233280; }; paint(c.getContext('2d'), w, h, R); tex[k] = c; } return tex[k]; } };
    function frame(tt) {
      if (!on) return;
      const dt = Math.min(.05, (tt - last) / 1000); last = tt; t += dt;
      const w = cv.clientWidth, h = cv.clientHeight, dpr = LETT() ? 1 : Math.min(2, devicePixelRatio || 1);
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
      const s = Math.max(w / 1200, h / 800);
      g.setTransform(dpr * s, 0, 0, dpr * s, dpr * (w - 1200 * s) / 2, dpr * (h - 800 * s) / 2);
      g.drawImage(nightSky(D, 1200, 800, true), 0, 0);
      const x = -500 + ((t * 120) % 1900), y = 190 + Math.sin(t * 1.2) * 30;
      team(g, x, y, .32, t);
      g.drawImage(village(D, 1200, 800, 2), 0, 0);
      snowStep(snow, dt, t, 0); snowDraw(g, snow);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    return { stop() { on = false; } };
  }

  window.JUL = { YEAR, START, END, at, lukeTime, lukeKl, now, trusted, sync, gotServer, lukes, day, canStart, isTest: () => test, isSynced: () => synced,
    PARTS, PART, GAME_PART, GAME_NAME, BUY_ORDER, has, hintFor, draw: { julenisse, sled, reindeer, team, star }, startScene };
})();
