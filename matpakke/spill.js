// Matpakkespillet: kjøkken, gang, klasserom, butikk og lagring. Bilturen ligger i kjor.js.
import { KATEGORIER, MAT, matMed, BARN, liker, BOKSER, SEKKER, BILER, finn } from './data.js';
import { person, helKropp, LAERER, sekk, boksLukket, bilIkon, matIkon, tegnBrod, brodForm, skivePaa, mork } from './tegn.js';
import { spill, si, byttLyd, lydPa, motorAv } from './lyd.js';

const $ = id => document.getElementById(id);
const NOKKEL = 'matpakke-v1';
const ny = () => ({ dag: 1, stjerner: 0, penger: 200, spurt: false, bil: 'rod', biler: ['rod'],
  barn: Object.fromEntries(BARN.map(b => [b.id, { bokser: [], boks: null, sekker: [], sekk: null, lart: {} }])) });
let S = ny();
try { const l = JSON.parse(localStorage.getItem(NOKKEL)); if (l && l.barn) { S = Object.assign(ny(), l); } } catch (e) {}
const lagre = () => { try { localStorage.setItem(NOKKEL, JSON.stringify(S)); } catch (e) {} };

let valgt = BARN[0], kategori = 'brod', smorer = null, brett = null, dagen = {}, tur = null, skoleNr = 0;
const ikoner = {}; const ikon = id => ikoner[id] || (ikoner[id] = matIkon(id));
const tilfeldig = l => l[Math.floor(Math.random() * l.length)];

// ---------- felles ----------
let bobleT;
function boble(t, ms = 2300) { const b = $('boble'); b.textContent = t; b.classList.add('pa'); clearTimeout(bobleT); bobleT = setTimeout(() => b.classList.remove('pa'), ms); }
function vis(id) { document.querySelectorAll('.side').forEach(s => s.classList.toggle('pa', s.id === id)); $('kniv').style.display = 'none'; $('boble').classList.remove('pa'); $('boble').style.top = id === 'bil' ? 'max(24%, 148px)' : '30%'; topp(); }
function topp() { $('dagM').textContent = 'Dag ' + S.dag; $('stjM').textContent = '⭐ ' + S.stjerner; $('pengM').textContent = S.penger + ' kr'; $('lydKnapp').textContent = lydPa() ? '🔊' : '🔇'; $('lydKnapp').setAttribute('aria-label', lydPa() ? 'Slå av lyd' : 'Slå på lyd'); }
$('lydKnapp').onclick = () => { byttLyd(); topp(); };

// ---------- ny dag ----------
const ONSKER = ['smor', 'sjokopalegg', 'leverpostei', 'syltetoy', 'peanottsmor', 'brunost', 'gulost', 'skinke', 'salami', 'egg', 'agurk', 'gulrot', 'mais', 'paprika', 'eple', 'banan', 'druer', 'jordbaer', 'blabaer', 'vannmelon', 'paere', 'pizza', 'spagetti', 'taco', 'pannekaker', 'polse', 'croissant'];
function nyDag() {
  dagen = {};
  BARN.forEach((b, i) => {
    const gode = MAT.filter(x => liker(b, x.id) && ONSKER.includes(x.id)), fristelse = (S.dag + i) % 4 === 0;
    const onske = fristelse ? tilfeldig(['melkesjokolade', 'iskrem', 'kjeks']) : tilfeldig(gode).id, ikke = tilfeldig(b.misliker);
    const navn = matMed[onske].navn.replace(/ (fra|i) .*/, '').toLowerCase();
    dagen[b.id] = { mat: [], lukket: false, iSekk: false, med: false, onske, sier: fristelse ? `Kan jeg få ${navn}? Vær så snill!` : `Jeg har lyst på ${navn}! Men jeg liker ikke ${matMed[ikke].navn.replace(/ (fra|i) .*/, '').toLowerCase()}.` };
    S.barn[b.id].lart[ikke] = -1;
  });
  valgt = BARN[0]; kategori = 'brod'; smorer = null; brett = null; visKjokken(); si(dagen[valgt.id].sier, valgt.tone);
}

// ---------- kjøkken ----------
$('kjVegg').innerHTML = `<svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMin slice">
  <rect width="1200" height="700" fill="#8fb3a7"/><g fill="none" stroke="#7ea598" stroke-width="3">${Array.from({ length: 13 }, (_, i) => `<path d="M0 ${150 + i * 34}h1200"/>`).join('')}${Array.from({ length: 13 * 17 }, (_, i) => { const r = Math.floor(i / 17); return `<path d="M${(i % 17) * 74 + (r % 2) * 37} ${150 + r * 34}v34"/>`; }).join('')}</g>
  <rect x="430" y="20" width="340" height="250" rx="6" fill="#fffaf0"/><rect x="446" y="36" width="308" height="218" fill="#ffd9a0"/><rect x="446" y="36" width="308" height="130" fill="#a9d4ee"/><circle cx="690" cy="136" r="26" fill="#fff0b0"/><path d="M446 178l70 -54 60 40 70 -70 108 80v80h-308z" fill="#7f9db5"/><path d="M446 206q90 -34 170 -6t138 -14v68h-308z" fill="#5f8f55"/><path d="M596 36v218M446 140h308" stroke="#fffaf0" stroke-width="10"/><path d="M414 14h372v28q-46 26 -93 0q-46 26 -93 0q-46 26 -93 0q-46 26 -93 0z" fill="#b8342f"/>
  ${[[20, 5], [210, 5], [800, 5], [990, 5]].map(([x]) => `<rect x="${x}" y="-10" width="182" height="200" rx="6" fill="#f3ead8"/><rect x="${x + 16}" y="6" width="150" height="168" rx="4" fill="none" stroke="#d8c9ac" stroke-width="5"/><circle cx="${x + (x % 400 < 200 ? 158 : 24)}" cy="150" r="7" fill="#9b7440"/>`).join('')}
  <g transform="translate(850 210)"><path d="M0 70h90M14 70v-44q0 -10 10 -10h42q10 0 10 10v44" fill="#b8342f" stroke="#7a1f22" stroke-width="4"/></g><g transform="translate(250 200)"><path d="M0 80q-8 -60 0 -60h46q8 0 0 60z" fill="#fffaf0"/><path d="M8 20q4 -46 -10 -60M22 20q2 -50 4 -70M36 20q0 -40 18 -54" stroke="#4d7d42" stroke-width="6" fill="none"/></g></svg>`;
$('lommebok').innerHTML = `<svg viewBox="0 0 140 100"><rect x="26" y="4" width="84" height="40" rx="3" fill="#8fc49a" transform="rotate(-5 60 20)"/><rect x="30" y="10" width="84" height="40" rx="3" fill="#7bb3d8" transform="rotate(4 60 20)"/><rect x="4" y="24" width="132" height="72" rx="13" fill="#6b3b1c"/><rect x="10" y="30" width="120" height="60" rx="9" fill="none" stroke="#c99a62" stroke-width="2.5" stroke-dasharray="6 4"/><rect x="104" y="40" width="34" height="22" rx="8" fill="#85502a"/><circle cx="118" cy="51" r="5" fill="#ffcf2e"/></svg><b id="lomPenger"></b>`;

function visKjokken() { vis('kjokken'); tegnKjokken(); tegnHylle(); tegnBrett(); }
function tegnKjokken() {
  const d = dagen[valgt.id], e = S.barn[valgt.id];
  $('lomPenger').textContent = S.penger + ' kr';
  $('barna').innerHTML = BARN.map(b => `<button class="barn ${b === valgt ? 'valgt' : ''}" data-b="${b.id}" aria-label="Velg ${b.navn}">${dagen[b.id].iSekk ? '<span class="ok">✅</span>' : ''}${person(b, dagen[b.id].humor || 'vanlig')}<b>${b.navn}</b></button>`).join('') + `<div class="snakk">${d.sier}</div>`;
  const boks = finn(BOKSER, e.boks), sk = finn(SEKKER, e.sekk);
  let h;
  if (!boks) h = `<button class="ingen" data-a="butikk">${valgt.navn} har ingen matboks.<br>Trykk her for å kjøpe!</button>`;
  else if (d.iSekk) h = `<div class="ingen">Matboksen ligger i sekken 👍<br><button class="knapp hv" data-a="utAvSekk">Ta den ut igjen</button></div>`;
  else if (d.lukket) h = `<button class="lukket" data-a="apne" aria-label="Åpne matboksen">${boksLukket(boks)}</button><button class="knapp gr" data-a="iSekk">Legg i sekken 🎒</button>`;
  else h = `<div class="boks" style="background:${boks.farge}">${ruter(d.mat, true)}</div><button class="knapp gr" data-a="lukk" ${d.mat.length ? '' : 'disabled'}>Lukk matboksen</button>`;
  $('boksplass').innerHTML = h;
  $('sekkplass').innerHTML = sk ? `${sekk(sk, !d.iSekk)}<span>${valgt.navn}s sekk</span>` : `<button class="ingen" data-a="butikk">Ingen sekk. Kjøp en!</button>`;
}
const ruter = (mat, knapper) => Array.from({ length: 6 }, (_, i) => mat[i] ? (knapper ? `<button data-ut="${i}" aria-label="Ta ut ${mat[i].navn}">${mat[i].bilde}</button>` : `<span class="tom" style="--v:${Math.random() * 90 - 45}deg;--x:${Math.random() * 40 - 20}%;--y:${Math.random() * 40 - 20}%">${mat[i].bilde}</span>`) : '<span class="tom"></span>').join('');

function tegnHylle() {
  $('faner').innerHTML = KATEGORIER.map(k => `<button data-k="${k.id}" class="${k.id === kategori ? 'valgt' : ''}">${k.ikon} ${k.navn}</button>`).join('');
  const vf = $('faner').querySelector('.valgt'); $('faner').scrollLeft = vf.offsetLeft - 70;
  const l = S.barn[valgt.id].lart;
  $('hylle').innerHTML = MAT.filter(x => x.kat === kategori).map(x => `<button class="vare ${smorer === x.id ? 'valgt' : ''}" data-m="${x.id}">${l[x.id] ? `<i>${l[x.id] > 0 ? '💚' : '🚫'}</i>` : ''}${ikon(x.id)}<span>${x.navn}</span></button>`).join('');
}
$('faner').onclick = e => { const k = e.target.closest('[data-k]'); if (!k) return; kategori = k.dataset.k; spill('trykk'); tegnHylle(); $('hylle').scrollLeft = 0; };
$('barna').onclick = e => {
  const k = e.target.closest('[data-b]'); if (!k) return; if (brett) return boble('Legg brødskiva i matboksen først!');
  valgt = finn(BARN, k.dataset.b); smorer = null; spill('trykk'); tegnKjokken(); tegnHylle(); si(dagen[valgt.id].sier, valgt.tone);
};
$('hylle').onclick = e => { const k = e.target.closest('[data-m]'); if (k) velgMat(matMed[k.dataset.m]); };

function kanPakke() {
  const d = dagen[valgt.id];
  if (!S.barn[valgt.id].boks) { boble(`${valgt.navn} trenger en matboks. Trykk på lommeboka!`); spill('feil'); return false; }
  if (d.lukket) { boble('Matboksen er lukket. Trykk på den for å åpne!'); spill('feil'); return false; }
  if (d.mat.length >= 6) { boble('Matboksen er full!'); spill('feil'); return false; }
  return true;
}
function velgMat(x) {
  const d = dagen[valgt.id];
  if (x.type === 'bit') {
    if (!kanPakke()) return;
    d.mat.push({ navn: x.navn, ider: [x.id], hoved: x.hoved, bilde: ikon(x.id) }); spill('legg');
    d.humor = S.barn[valgt.id].lart[x.id] === -1 ? 'kvalm' : x.godteri ? 'glad' : 'vanlig'; tegnKjokken(); return;
  }
  if (x.type === 'brod') {
    if (brett && brett.lag.length) return boble('Legg den første brødskiva i matboksen først!');
    brett = { brod: x.id, lag: [], dekket: new Set() }; spill('legg'); kategori = 'palegg'; smorer = null; tegnBrett(); tegnHylle(); $('hylle').scrollLeft = 0; return;
  }
  if (!brett) { spill('feil'); return boble('Ta en brødskive først!'); }
  if (smorer && brett.dekket.size) ferdigSmurt();
  if (x.type === 'skive') { smorer = null; $('kniv').style.display = 'none'; skivePaa(g, x); brett.lag.push(x.id); spill('legg'); }
  else { smorer = x.id; brett.dekket = new Set(); $('knivSmor').setAttribute('fill', x.farge); }
  tegnHylle(); tips();
}
const lerret = $('brett'), g = lerret.getContext('2d', { willReadFrequently: true });
function tegnBrett() { g.clearRect(0, 0, 320, 320); if (brett) tegnBrod(g, matMed[brett.brod]); tips(); }
function tips() {
  $('brettTips').textContent = !brett ? 'Velg en brødskive' : ''; $('iBoks').style.display = brett && brett.lag.length && !smorer ? 'block' : 'none';
  if (brett && smorer && !brett.dekket.size) boble('Smør med kniven: dra over brødskiva!', 1600);
}
// --- selve smøringen: kniven drar pålegget utover brødet ---
let drar = null;
function punkt(e) { const r = lerret.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 320, (e.clientY - r.top) / r.height * 320]; }
function strok(a, b) {
  const x = matMed[smorer], br = matMed[brett.brod];
  g.save(); brodForm(g, br, 13); g.clip(); g.lineCap = 'round';
  g.strokeStyle = x.farge; g.lineWidth = 60; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1] + .1); g.stroke();
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; // striper etter kniven
  for (let i = -2; i <= 2; i++) { const o = i * 11 + 3; g.strokeStyle = i % 2 ? 'rgba(255,255,255,.12)' : 'rgba(0,0,0,.05)'; g.lineWidth = 4; g.beginPath(); g.moveTo(a[0] - dy / l * o, a[1] + dx / l * o); g.lineTo(b[0] - dy / l * o, b[1] + dx / l * o); g.stroke(); }
  if (x.id === 'syltetoy' || x.id === 'makrell') for (let i = 0; i < 2; i++) { g.fillStyle = mork(x.farge, .7); g.beginPath(); g.arc(b[0] + Math.random() * 44 - 22, b[1] + Math.random() * 44 - 22, 3 + Math.random() * 4, 0, 7); g.fill(); }
  g.restore();
  const n = Math.ceil(l / 14);
  for (let k = 0; k <= n; k++) { const px = a[0] + dx * k / n, py = a[1] + dy * k / n;
    for (let u = 0; u < 10; u++) for (let w = 0; w < 10; w++) { const cx = u * 32 + 16, cy = w * 32 + 16; if (Math.hypot(cx - px, cy - py) < 30) { brodForm(g, br, 13); if (g.isPointInPath(cx, cy)) brett.dekket.add(u * 10 + w); } } }
}
function antallRuter() { let n = 0; brodForm(g, matMed[brett.brod], 13); for (let u = 0; u < 10; u++) for (let w = 0; w < 10; w++) if (g.isPointInPath(u * 32 + 16, w * 32 + 16)) n++; return n; }
function ferdigSmurt() { for (let y = 40; y < 300; y += 36) strok([30, y], [290, y + 4]); brett.lag.push(smorer); smorer = null; drar = null; brett.dekket = new Set(); $('kniv').style.display = 'none'; spill('ferdig'); tegnHylle(); tips(); }
function knivTil(e) { const k = $('kniv'); k.style.display = smorer && brett ? 'block' : 'none'; k.style.left = e.clientX + 'px'; k.style.top = e.clientY + 'px'; }
lerret.addEventListener('pointerdown', e => {
  if (!brett) return boble('Velg en brødskive først!'); if (!smorer) return boble(brett.lag.length ? 'Vil du ha mer pålegg, eller er den ferdig?' : 'Velg pålegg først!');
  try { lerret.setPointerCapture(e.pointerId); } catch (x) {} drar = punkt(e); $('boble').classList.remove('pa'); strok(drar, drar); knivTil(e); spill('smor');
});
let smorLyd = 0;
lerret.addEventListener('pointermove', e => {
  if (smorer && e.pointerType === 'mouse') knivTil(e); if (!drar || !smorer) return;
  const p = punkt(e); if (Math.hypot(p[0] - drar[0], p[1] - drar[1]) < 4) return; strok(drar, p); drar = p; knivTil(e);
  if (e.timeStamp - smorLyd > 110) { spill('smor'); smorLyd = e.timeStamp; }
  if (brett.dekket.size >= antallRuter() * .86) ferdigSmurt();
});
const slipp = () => { if (drar && smorer && brett.dekket.size >= antallRuter() * .5) ferdigSmurt(); drar = null; };
lerret.addEventListener('pointerup', slipp); lerret.addEventListener('pointercancel', slipp);
lerret.addEventListener('pointerleave', e => { if (!drar) $('kniv').style.display = 'none'; });
$('iBoks').onclick = () => {
  if (!brett || !kanPakke()) return;
  const b = matMed[brett.brod];
  dagen[valgt.id].mat.push({ navn: b.navn, ider: [brett.brod, ...brett.lag], hoved: true, bilde: `<img alt="" src="${lerret.toDataURL()}">` });
  brett = null; kategori = 'gront'; spill('legg'); tegnBrett(); tegnHylle(); tegnKjokken();
};
$('kjokken').addEventListener('click', e => {
  const ut = e.target.closest('[data-ut]'), a = e.target.closest('[data-a]'), d = dagen[valgt.id];
  if (ut) { d.mat.splice(+ut.dataset.ut, 1); spill('trykk'); d.humor = 'vanlig'; return tegnKjokken(); }
  if (!a) return;
  const h = a.dataset.a;
  if (h === 'butikk') return apneButikk();
  if (h === 'lukk') { d.lukket = true; spill('klikk'); }
  if (h === 'apne') { d.lukket = false; spill('klikk'); }
  if (h === 'utAvSekk') { d.iSekk = false; spill('legg'); }
  if (h === 'iSekk') { if (!S.barn[valgt.id].sekk) { spill('feil'); return boble(`${valgt.navn} har ingen sekk. Trykk på lommeboka!`); } d.iSekk = true; d.humor = 'glad'; spill('ferdig');
    const neste = BARN.find(b => !dagen[b.id].iSekk); if (neste) setTimeout(() => { if (!brett && $('kjokken').classList.contains('pa') && dagen[valgt.id].iSekk) { valgt = neste; kategori = 'brod'; tegnKjokken(); tegnHylle(); si(dagen[neste.id].sier, neste.tone); } }, 900); else boble('Alle matpakkene er klare! Gå ut i gangen.'); }
  tegnKjokken();
});
$('lommebok').onclick = () => apneButikk();
$('gaUt').onclick = () => { if (brett) return boble('Du har en brødskive på fjøla!'); spill('trykk'); visGang(); };

// ---------- butikk ----------
let bBarn = BARN[0];
function apneButikk(sporsmal) { bBarn = valgt; $('butikk').classList.add('pa'); $('kniv').style.display = 'none'; sporsmal ? tegnSporsmal() : tegnButikk(); }
function lukkButikk() { $('butikk').classList.remove('pa'); S.spurt = true; lagre(); topp(); if ($('kjokken').classList.contains('pa')) { tegnKjokken(); tegnHylle(); } }
function tegnSporsmal() {
  $('ark').innerHTML = `<div id="sporsmal"><div class="tegn">${sekk(SEKKER[0])}${boksLukket(BOKSER[0])}</div><h2>Vil du kjøpe sekk og matboks?</h2><p>Ludvig, Karin og Olav trenger en hver. Du har ${S.penger} kr.</p>
    <button class="knapp gr stor" data-q="alle">Ja, til alle tre (150 kr)</button><br><button class="knapp" data-q="velg">Jeg vil velge selv</button><button class="knapp hv" data-q="nei">Nei</button></div>`;
  si('Vil du kjøpe sekk og matboks?');
}
function kort(v, bilde, eier, bruk, type) {
  const extra = v.taaler ? `<small>Tåler ${v.taaler === 1 ? 'et krasj' : v.taaler + ' krasj'}</small>` : '';
  return `<button class="kort ${bruk ? 'bruk' : ''} ${!eier && S.penger < v.pris ? 'dyr' : ''}" data-kjop="${type}:${v.id}">${bilde}${v.navn}${extra}<em>${bruk ? 'I bruk' : eier ? 'Bytt til' : v.pris + ' kr'}</em></button>`;
}
function tegnButikk() {
  const e = S.barn[bBarn.id];
  $('ark').innerHTML = `<div class="hode"><h2>Butikken</h2><span class="merke">${S.penger} kr</span><button class="knapp gr" data-q="nei">Ferdig</button></div>
    <div class="velgbarn">${BARN.map(b => `<button data-vb="${b.id}" class="${b === bBarn ? 'valgt' : ''}">${b.navn}</button>`).join('')}</div>
    <h3>Matboks til ${bBarn.navn}</h3><div class="varer">${BOKSER.map(v => kort(v, boksLukket(v), e.bokser.includes(v.id), e.boks === v.id, 'boks')).join('')}</div>
    <h3>Sekk til ${bBarn.navn}</h3><div class="varer">${SEKKER.map(v => kort(v, sekk(v), e.sekker.includes(v.id), e.sekk === v.id, 'sekk')).join('')}</div>
    <h3>Bil</h3><div class="varer">${BILER.map(v => kort(v, bilIkon(v), S.biler.includes(v.id), S.bil === v.id, 'bil')).join('')}</div>`;
}
function kjop(type, id) {
  const e = S.barn[bBarn.id], liste = { boks: BOKSER, sekk: SEKKER, bil: BILER }[type], v = finn(liste, id), har = type === 'bil' ? S.biler : type === 'boks' ? e.bokser : e.sekker;
  if (!har.includes(id)) { if (S.penger < v.pris) { spill('feil'); return boble('Du har ikke nok penger. Få stjerner, så tjener du mer!'); } S.penger -= v.pris; har.push(id); spill('kjop'); } else spill('trykk');
  if (type === 'bil') S.bil = id; else e[type] = id; lagre(); topp();
}
$('ark').onclick = ev => {
  const q = ev.target.closest('[data-q]'), k = ev.target.closest('[data-kjop]'), vb = ev.target.closest('[data-vb]');
  if (vb) { bBarn = finn(BARN, vb.dataset.vb); spill('trykk'); return tegnButikk(); }
  if (k) { kjop(...k.dataset.kjop.split(':')); const t = $('ark').scrollTop; tegnButikk(); $('ark').scrollTop = t; return; }
  if (!q) return;
  if (q.dataset.q === 'velg') return tegnButikk();
  if (q.dataset.q === 'alle') BARN.forEach((b, i) => { const e = S.barn[b.id]; bBarn = b; if (!e.boks) kjop('boks', 'enkel'); if (!e.sekk) kjop('sekk', i % 2 ? 'gronn' : 'rod'); });
  lukkButikk();
};

// ---------- gang ----------
$('gaVegg').innerHTML = `<svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMax slice"><rect width="1200" height="700" fill="#b5654a"/>${Array.from({ length: 20 }, (_, i) => `<rect x="${i * 60}" y="0" width="30" height="700" fill="#bd6f54"/>`).join('')}<rect y="440" width="1200" height="260" fill="#a87a48"/>${Array.from({ length: 7 }, (_, i) => `<path d="M0 ${470 + i * i * 6}h1200" stroke="#8d6237" stroke-width="3"/>`).join('')}<rect y="424" width="1200" height="20" fill="#f3ead8"/><rect x="60" y="150" width="620" height="22" rx="6" fill="#f3ead8"/>${[['#2f7fd6', 120], ['#d8457a', 270], ['#2f9a62', 420], ['#ffcf2e', 570]].map(([f, x]) => `<path d="M${x} 176q-34 10 -38 60l-8 120h100l-8 -120q-4 -50 -38 -60z" fill="${f}"/><path d="M${x + 4} 180v176" stroke="#0003" stroke-width="4"/>`).join('')}</svg>`;
let maser;
function visGang() { vis('gang'); tegnGang(); const b = tilfeldig(BARN); clearTimeout(maser); maser = setTimeout(() => { if ($('gang').classList.contains('pa')) { const t = tilfeldig(['Kom da, mamma!', 'Skynd deg, mamma!', 'Vi må dra nå!']); boble(`${b.navn}: ${t}`); si(t, b.tone, 1.15); } }, 1800); }
function tegnGang() {
  $('gangTekst').textContent = 'Nå skal vi til skolen!';
  $('gangRad').innerHTML = BARN.map(b => { const d = dagen[b.id], s = finn(SEKKER, S.barn[b.id].sekk);
    return `<div class="plass"><button class="hvor" data-sk="${b.id}" aria-label="${d.med ? 'Sett ned' : 'Ta med'} sekken til ${b.navn}">${helKropp(b, d.med && s)}${s && !d.med ? `<span class="sk">${sekk(s)}</span>` : ''}</button><span class="etikett">${b.navn}</span></div>`; }).join('') +
    `<button class="dor" id="dor" aria-label="Gå ut til bilen"><svg viewBox="0 0 200 330"><rect width="200" height="330" fill="#f3ead8"/><rect x="16" y="16" width="168" height="314" fill="#2d5a4c"/><rect x="42" y="42" width="116" height="104" rx="4" fill="#bfe0f2"/><path d="M42 118l30 -24 30 20 24 -22 32 26v28h-116z" fill="#7fa36b"/><path d="M100 42v104" stroke="#2d5a4c" stroke-width="8"/><rect x="42" y="176" width="116" height="122" fill="none" stroke="#234a3e" stroke-width="7"/><circle cx="166" cy="180" r="9" fill="#ffcf2e"/><rect x="44" y="196" width="112" height="46" rx="10" fill="#55b85f"/><text x="100" y="227" font-size="25" font-weight="bold" text-anchor="middle" fill="#fff" font-family="Trebuchet MS, sans-serif">Til bilen</text></svg></button>`;
}
$('gangRad').onclick = e => {
  const s = e.target.closest('[data-sk]'); if (s) { const d = dagen[s.dataset.sk]; if (!S.barn[s.dataset.sk].sekk) { spill('feil'); return boble('Ingen sekk! Du må kjøpe en med lommeboka på kjøkkenet.'); } d.med = !d.med; spill('legg'); return tegnGang(); }
  if (e.target.closest('#dor')) { spill('klikk'); startTur(); }
};
const tilbake = document.createElement('button'); tilbake.className = 'knapp hv'; tilbake.textContent = '← Kjøkkenet'; tilbake.style.cssText = 'position:absolute;left:12px;top:60px'; tilbake.onclick = () => visKjokken(); $('gang').appendChild(tilbake);

// ---------- biltur ----------
async function startTur() {
  clearTimeout(maser); vis('bil'); $('laster').style.display = 'flex'; $('laster').textContent = 'Starter bilen …';
  try {
    const { startKjoring } = await import('./kjor.js');
    await new Promise(r => setTimeout(r, 60));
    tur = await startKjoring({ dag: S.dag, farge: finn(BILER, S.bil).farge, boble, barn: BARN, si, spill });
  } catch (err) {
    console.error(err); tur = null; $('laster').textContent = '';
    const k = document.createElement('button'); k.className = 'knapp'; k.textContent = 'Bilen startet ikke. Prøv igjen'; k.onclick = startTur; $('laster').appendChild(k); return;
  }
  motorAv(); visSkole();
}

// ---------- klasserommet ----------
$('skVegg').innerHTML = `<svg viewBox="0 0 1200 800" preserveAspectRatio="xMidYMid slice"><rect width="1200" height="800" fill="#f1e2b8"/><rect y="470" width="1200" height="330" fill="#b78a5a"/><path d="M0 470h1200" stroke="#8d6237" stroke-width="12"/>
  <rect x="300" y="120" width="600" height="280" rx="6" fill="#8d6237"/><rect x="316" y="136" width="568" height="248" fill="#24493d"/><text x="346" y="190" font-size="38" fill="#e8f0e6" font-family="Comic Sans MS, cursive">Matpause</text><text x="730" y="190" font-size="32" fill="#f7d774" font-family="Comic Sans MS, cursive">2 + 3 = 5</text><path d="M346 204h168" stroke="#e8f0e6" stroke-width="4"/><g fill="none" stroke="#e8f0e6" stroke-width="5"><circle cx="390" cy="300" r="34"/><path d="M390 266q2 -20 16 -24M780 330h70v-46h-70zM780 284l35 -30 35 30"/></g><rect x="316" y="384" width="568" height="14" fill="#a87a48"/>
  <rect x="30" y="130" width="210" height="260" fill="#fffaf0"/><rect x="44" y="144" width="182" height="232" fill="#a9d4ee"/><path d="M44 300q60 -40 110 -8t72 -10v94h-182z" fill="#6fa35f"/><path d="M135 144v232M44 260h182" stroke="#fffaf0" stroke-width="9"/>
  ${['A a', 'B b', 'C c'].map((t, i) => `<rect x="${950 + i * 78}" y="60" width="68" height="60" fill="${['#e98a7b', '#8fc0e0', '#9fcf8f'][i]}"/><text x="${984 + i * 78}" y="101" font-size="28" text-anchor="middle" font-weight="bold" font-family="Trebuchet MS, sans-serif">${t}</text>`).join('')}
  <circle cx="600" cy="62" r="38" fill="#fff" stroke="#2b2320" stroke-width="7"/><path d="M600 62v-24M600 62l18 10" stroke="#2b2320" stroke-width="5" stroke-linecap="round"/>
  <g transform="translate(960 160)"><rect width="200" height="230" fill="#8d6237"/><rect x="10" y="10" width="180" height="98" fill="#6b4724"/><rect x="10" y="120" width="180" height="98" fill="#6b4724"/>${['#d8423f', '#2f7fd6', '#ffcf2e', '#55b85f', '#6a3fb5', '#f09a3e', '#d8457a', '#3f8fe0'].map((f, i) => `<rect x="${18 + i * 20}" y="${28 + (i % 3) * 7}" width="17" height="${80 - (i % 3) * 7}" fill="${f}"/><rect x="${18 + i * 20}" y="${140 + (i % 2) * 9}" width="17" height="${78 - (i % 2) * 9}" fill="${f}" opacity=".85"/>`).join('')}</g>
  ${[[70, 560, '#4a2d1a', '#ffcf2e'], [890, 560, '#e8c26a', '#6a3fb5']].map(([x, y, h, f]) => `<g transform="translate(${x} ${y})"><path d="M40 180q0 -90 80 -90t80 90z" fill="${f}"/><circle cx="120" cy="50" r="52" fill="${h}"/><rect x="-10" y="130" width="260" height="22" fill="#c98f52"/><rect x="10" y="150" width="14" height="110" fill="#777"/><rect x="216" y="150" width="14" height="110" fill="#777"/></g>`).join('')}</svg>`;

function laererHel(humor) { // hele læreren, stående foran tavla
  const hode = person(LAERER, humor).replace('<svg viewBox="0 0 200 240"', '<svg x="100" y="0" width="200" height="240"');
  const hud = humor === 'kjempesint' ? '#e8604c' : LAERER.hud, f = LAERER.genser;
  const armer = humor === 'glad' ? `<path d="M128 206q-70 -20 -78 -96M272 206q70 -20 78 -96" stroke="${f}" stroke-width="36" fill="none" stroke-linecap="round"/><circle cx="49" cy="96" r="20" fill="${hud}"/><circle cx="351" cy="96" r="20" fill="${hud}"/>`
    : humor === 'kjempesint' ? `<path d="M128 206q-60 10 -60 90l50 36M272 206q60 -20 74 -90" stroke="${f}" stroke-width="36" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="350" cy="102" r="21" fill="${hud}"/><path d="M350 96v-46" stroke="${hud}" stroke-width="13" stroke-linecap="round"/>`
      : `<path d="M128 206q-62 20 -56 84l56 36M272 206q62 20 56 84l-56 36" stroke="${f}" stroke-width="36" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<svg viewBox="0 0 400 520"><path d="M124 226q76 -50 152 0l14 160h-180z" fill="${f}"/><path d="M110 380h180l14 140h-208z" fill="#3b3346"/>${armer}${hode}</svg>`;
}
function vurder(b) {
  const d = dagen[b.id], e = S.barn[b.id], boks = finn(BOKSER, e.boks), N = b.navn, n = d.mat.length;
  const alle = d.mat.flatMap(x => x.ider);
  const uliker = d.mat.filter(x => x.ider.some(i => !liker(b, i)) || (x.ider.length === 1 && matMed[x.ider[0]].type === 'brod'));
  const ut = (humor, sier, barn, barnHumor, stjerne) => ({ humor, sier, barn, barnHumor, stjerne, mat: d.mat, boks, d });
  if (!d.med) return ut('kjempesint', `Hvor er sekken til ${N}?! Mamma har ikke tatt med sekken engang!`, 'Jeg er så sulten …', 'lei', -1);
  if (!d.iSekk || !n) return ut('sint', `${N} har ingen matpakke! Mamma må huske å lage mat!`, 'Magen min rumler.', 'lei', 0);
  d.apnet = true; alle.forEach(i => { e.lart[i] = liker(b, i) ? 1 : -1; });
  if (tur && tur.krasj > boks.taaler) return ut('sint', `Maten er ristet i stykker! Mamma må kjøre forsiktig!`, 'Æsj, alt er blitt grøt!', 'kvalm', 0);
  const snop = alle.map(i => matMed[i]).find(x => x.godteri);
  if (snop) return ut('sint', snop.id === 'iskrem' ? 'Iskrem på skolen? Den har jo smeltet! Det er ikke lov, mamma!' : `${snop.navn} på skolen? Det er ikke lov, mamma!`, 'Men det er jo kjempegodt!', 'glad', 0);
  if (uliker.length * 2 >= n) { const u = uliker[0], i = u.ider.find(i => !liker(b, i)); return ut('sint', `${N} vil ikke spise maten! Mamma må lage noe ${N} liker.`, i ? `Æsj! Jeg liker ikke ${matMed[i].navn.toLowerCase()}!` : 'Det er jo ikke noe pålegg på!', 'kvalm', 0); }
  if (!d.mat.some(x => x.hoved)) return ut('sint', `${N} blir ikke mett av dette! Matpakken trenger brødskive eller middagsmat.`, 'Er det ikke noe mer?', 'lei', 0);
  d.fikkOnske = alle.includes(d.onske);
  return ut('glad', tilfeldig([`For en fin matpakke til ${N}! Bra jobba, mamma!`, `Nå blir ${N} god og mett! Veldig bra, mamma!`, `Så flott matpakke ${N} har!`]), d.fikkOnske ? `Jeg fikk det jeg ønsket meg! Takk, mamma!` : 'Nam nam! Takk, mamma!', 'glad', 1);
}
let dom = [];
function visSkole() { dom = BARN.map(vurder); skoleNr = 0; vis('skole'); tegnSkole(); }
const HAND = (hud, genser) => `<svg viewBox="0 0 200 130"><path d="M0 130q0 -60 60 -74l40 34q-30 20 -32 40z" fill="${genser}"/><path d="M62 60q40 -42 92 -34q18 4 10 16l-30 6q40 -4 42 8t-40 16q34 -2 32 10t-60 14q-26 2 -38 -4z" fill="${hud}"/></svg>`;
function tegnSkole() {
  const v = dom[skoleNr], b = BARN[skoleNr];
  $('laerer').className = 'laerer ' + v.humor; $('laerer').innerHTML = laererHel(v.humor);
  $('sagt').className = v.humor; $('sagt').textContent = v.sier;
  $('barnsier').innerHTML = `<div>${v.barn}</div>${person(b, v.barnHumor)}`;
  const ristet = tur && v.d.apnet && tur.krasj > v.boks.taaler;
  $('pult').innerHTML = `<span class="hand hv">${HAND(b.hud, b.genser)}</span>` + (v.d.apnet ? `<div class="boks ${ristet ? 'ristet' : ''}" style="background:${v.boks.farge}">${ruter(v.mat, false)}</div>` : `<div class="tomt">${v.d.med ? 'Sekken er med, men det er ingen matboks i den.' : 'Pulten er tom. Sekken står hjemme.'}</div>`) + `<span class="hand hh">${HAND(b.hud, b.genser)}</span>`;
  $('premie').textContent = v.stjerne > 0 ? '+1 ⭐' : v.stjerne < 0 ? '−1 ⭐' : 'Ingen ⭐'; $('skoleNeste').textContent = skoleNr < 2 ? `Se ${BARN[skoleNr + 1].navn}` : 'Ferdig';
  spill(v.humor === 'glad' ? 'stjerne' : 'sint'); setTimeout(() => si(v.sier, v.humor === 'glad' ? 1.1 : .7, v.humor === 'glad' ? 1 : 1.1), 350);
}
$('skoleNeste').onclick = () => { spill('trykk'); if (++skoleNr < 3) tegnSkole(); else resultat(); };

function resultat() {
  const nye = dom.filter(v => v.stjerne > 0).length, tap = dom.filter(v => v.stjerne < 0).length, onsker = dom.filter(v => v.d.fikkOnske).length, blink = tur ? tur.blinkOk : 0;
  const kr = 10 + nye * 20 + onsker * 10 + blink * 5;
  S.stjerner = Math.max(0, S.stjerner + nye - tap); S.penger += kr; const dag = S.dag; S.dag++; lagre();
  $('resultat').innerHTML = `<h2>${nye === 3 ? 'Alle er fornøyde!' : nye ? 'Dagen er ferdig!' : 'Oi, det gikk ikke så bra!'}</h2><div class="rad">${dom.map((v, i) => `<div>${person(BARN[i], v.barnHumor)}${BARN[i].navn}<div class="st">${v.stjerne > 0 ? '⭐' : v.stjerne < 0 ? '💢' : '☆'}</div></div>`).join('')}</div>
    <p>Du tjente ${kr} kr${onsker ? `, med bonus for ${onsker} oppfylt${onsker > 1 ? 'e' : ''} ønske${onsker > 1 ? 'r' : ''}` : ''}.</p><p>${tur && tur.svinger ? `Du blinket riktig ${blink} av ${tur.svinger} ganger.` : ''} ${tur && tur.krasj ? `Du krasjet ${tur.krasj} gang${tur.krasj > 1 ? 'er' : ''}.` : 'Ingen krasj!'}</p>
    <p>Du har ${S.stjerner} stjerner.</p><button class="knapp gr stor" id="nesteDag">Dag ${dag + 1}</button>`;
  vis('resultat'); $('nesteDag').onclick = () => { spill('trykk'); tur = null; nyDag(); }; if (nye) spill('stjerne');
}

// ---------- start ----------
$('fam').innerHTML = BARN.map(b => person(b, 'glad')).join('');
$('startKnapp').textContent = S.dag > 1 ? `Fortsett på dag ${S.dag}` : 'Spill';
$('startKnapp').onclick = () => { spill('trykk'); nyDag(); if (!S.spurt) apneButikk(true); };
if (S.dag > 1) { const k = document.createElement('button'); k.className = 'knapp hv'; k.textContent = 'Begynn på nytt'; k.style.marginTop = '14px'; let sikker = false;
  k.onclick = () => { if (!sikker) { sikker = true; k.textContent = 'Trykk igjen for å slette alt'; return; } S = ny(); lagre(); location.reload(); }; $('start').appendChild(k); }
addEventListener('contextmenu', e => e.preventDefault());
vis('start');
