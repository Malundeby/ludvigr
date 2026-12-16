// Tegninger: folk, matbokser, sekker, pålegg og brødskiver.
import { matMed } from './data.js';

// humor: glad, vanlig, lei, kvalm, sint, kjempesint
export function person(p, humor = 'vanlig') {
  const h = p.hud, rod = humor === 'kjempesint', hud = rod ? '#e8604c' : humor === 'kvalm' ? '#c3d39a' : h;
  const bryn = { glad: 'M64 78q14 -15 28 -2M108 76q14 -13 28 2', vanlig: 'M68 84q11 -6 22 -2M110 82q11 -4 22 2', lei: 'M68 80q11 -8 22 -8M110 72q11 0 22 8',
    kvalm: 'M68 80q11 -8 22 -6M110 74q11 -2 22 6', sint: 'M66 76l24 10M134 76l-24 10', kjempesint: 'M62 70l30 16M138 70l-30 16' }[humor];
  const munn = { glad: '<path d="M76 130q24 34 48 0z" fill="#8a1f2b"/><path d="M84 132h32l-3 5h-26z" fill="#fff"/>',
    vanlig: '<path d="M82 136q18 10 36 0" fill="none" stroke="#7a3226" stroke-width="5" stroke-linecap="round"/>',
    lei: '<path d="M82 146q18 -14 36 0" fill="none" stroke="#7a3226" stroke-width="5" stroke-linecap="round"/>',
    kvalm: '<path d="M80 142q8 -10 16 0t16 0t10 0" fill="none" stroke="#51682c" stroke-width="5" stroke-linecap="round"/>',
    sint: '<path d="M80 146q20 -18 40 0" fill="none" stroke="#6b1c16" stroke-width="6" stroke-linecap="round"/>',
    kjempesint: '<path d="M74 150q26 -44 52 0z" fill="#5b0d12"/><path d="M86 134q14 -10 28 0l-2 4h-24z" fill="#fff"/>' }[humor];
  const oye = x => humor === 'glad' ? `<path d="M${x - 9} 102q9 -12 18 0" fill="none" stroke="#2b2320" stroke-width="5" stroke-linecap="round"/>`
    : `<ellipse cx="${x}" cy="100" rx="10" ry="11" fill="#fff"/><circle cx="${x}" cy="101" r="6" fill="${p.oye || '#3a5f8a'}"/><circle cx="${x}" cy="101" r="3" fill="#15110f"/><circle cx="${x + 2}" cy="98" r="1.8" fill="#fff"/>`;
  const c = p.har;
  const bak = p.frisyre === 'fletter' ? `<path d="M48 92q-26 40 -18 92l14 2q4 -50 16 -80zM152 92q26 40 18 92l-14 2q-4 -50 -16 -80z" fill="${c}"/><circle cx="36" cy="184" r="8" fill="#ffcf2e"/><circle cx="164" cy="184" r="8" fill="#ffcf2e"/>`
    : p.frisyre === 'knute' ? `<circle cx="100" cy="24" r="22" fill="${c}"/>` : '';
  const foran = { kort: `<path d="M44 92q-6 -62 56 -62t56 62q-8 -26 -22 -34q-30 14 -62 2q-20 8 -28 32z" fill="${c}"/>`,
    fletter: `<path d="M43 98q-4 -68 57 -68t57 68q-10 -32 -57 -44q-47 12 -57 44z" fill="${c}"/>`,
    krolle: [[52, 72], [60, 50], [80, 36], [102, 32], [124, 38], [140, 52], [148, 74], [74, 52], [98, 48], [122, 54]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="${c}"/>`).join(''),
    knute: `<path d="M43 96q-4 -66 57 -66t57 66q-12 -40 -57 -40t-57 40z" fill="${c}"/>` }[p.frisyre];
  return `<svg viewBox="0 0 200 240" class="person ${humor}">
    ${rod ? '<g class="damp" fill="#fff" opacity=".9"><circle cx="26" cy="60" r="12"/><circle cx="14" cy="42" r="9"/><circle cx="174" cy="60" r="12"/><circle cx="186" cy="42" r="9"/></g>' : ''}
    ${bak}<path d="M24 240q4 -58 50 -62h52q46 4 50 62z" fill="${p.genser}"/><path d="M78 176q22 22 44 0l-2 -18h-40z" fill="${hud}"/>
    <path d="M74 178q26 26 52 0" fill="none" stroke="#0002" stroke-width="5"/>
    <circle cx="45" cy="108" r="11" fill="${hud}"/><circle cx="155" cy="108" r="11" fill="${hud}"/>
    <path d="M46 92q0 -54 54 -54t54 54v18q-4 58 -54 62q-50 -4 -54 -62z" fill="${hud}"/>
    <ellipse cx="66" cy="124" rx="11" ry="7" fill="#ff7a6b" opacity=".35"/><ellipse cx="134" cy="124" rx="11" ry="7" fill="#ff7a6b" opacity=".35"/>
    ${oye(78)}${oye(122)}${p.briller ? '<g fill="none" stroke="#2a2a33" stroke-width="4"><circle cx="78" cy="101" r="18"/><circle cx="122" cy="101" r="18"/><path d="M96 101h8"/></g>' : ''}
    <path d="M98 108q-6 12 4 13" fill="none" stroke="#0003" stroke-width="4" stroke-linecap="round"/>
    <path d="${bryn}" fill="none" stroke="${p.voksen ? '#5a4a44' : c}" stroke-width="6" stroke-linecap="round"/>${munn}${foran}</svg>`;
}
export function helKropp(p, s) { // barnet stående, med sekken på ryggen hvis den er med
  const m = mork(p.genser, .85);
  return `<svg viewBox="0 0 200 400">${s ? sekk(s).replace('<svg ', '<svg x="20" y="138" width="160" height="180" ') : ''}<path d="M62 280h76l4 92h-34l-8 -62l-8 62h-34z" fill="#35456b"/><path d="M52 372h44v16h-52q-4 -12 8 -16zM104 372h44q12 4 8 16h-52z" fill="#d8423f"/>
    <path d="M44 214q-16 40 -10 84M156 214q16 40 10 84" stroke="${m}" stroke-width="26" fill="none" stroke-linecap="round"/><circle cx="35" cy="306" r="13" fill="${p.hud}"/><circle cx="165" cy="306" r="13" fill="${p.hud}"/><path d="M48 232h104l-6 62h-92z" fill="${p.genser}"/>
    ${person(p, s ? 'glad' : 'vanlig').replace('<svg ', '<svg x="0" y="0" width="200" height="240" ')}${s ? `<path d="M62 182q-6 50 2 96M138 182q6 50 -2 96" stroke="${mork(s.farge, .7)}" stroke-width="13" fill="none"/>` : ''}</svg>`;
}
export const LAERER = { voksen: true, har: '#8f8a88', frisyre: 'knute', genser: '#5a3b6e', hud: '#f3c8a8', briller: true, oye: '#4a6b3a' };

const mork = (hex, f) => '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * f))).toString(16).padStart(2, '0')).join('');
export { mork };

export function sekk(s, apen) {
  const f = s.farge;
  return `<svg viewBox="0 0 160 180"><path d="M58 34q0 -24 22 -24t22 24" fill="none" stroke="${mork(f, .55)}" stroke-width="9"/>
    <path d="M20 70q0 -44 60 -44t60 44v84q0 18 -18 18h-84q-18 0 -18 -18z" fill="${f}"/><path d="M20 70q0 -44 60 -44q-34 10 -36 50v96h-6q-18 0 -18 -18z" fill="#fff" opacity=".13"/>
    ${apen ? `<ellipse cx="80" cy="54" rx="50" ry="15" fill="${mork(f, .3)}"/>` : `<path d="M28 66q52 -26 104 0" fill="none" stroke="${mork(f, .55)}" stroke-width="5" stroke-dasharray="7 3"/><rect x="126" y="62" width="6" height="16" rx="3" fill="#ddd"/>`}
    <path d="M38 108h84v42q0 12 -12 12h-60q-12 0 -12 -12z" fill="${mork(f, .82)}"/><path d="M42 116h76" stroke="${mork(f, .5)}" stroke-width="4" stroke-dasharray="6 3"/>
    <text x="80" y="${s.merke ? 100 : 96}" font-size="34" text-anchor="middle">${s.merke}</text></svg>`;
}
export function boksLukket(b) {
  const f = b.farge;
  return `<svg viewBox="0 0 200 130"><path d="M12 56h176v46q0 18 -18 18h-140q-18 0 -18 -18z" fill="${mork(f, .75)}"/><rect x="6" y="18" width="188" height="46" rx="16" fill="${f}"/>
    <rect x="16" y="24" width="168" height="9" rx="4" fill="#fff" opacity=".35"/><rect x="36" y="54" width="22" height="24" rx="5" fill="${mork(f, .5)}"/><rect x="142" y="54" width="22" height="24" rx="5" fill="${mork(f, .5)}"/>
    <text x="100" y="${104}" font-size="36" text-anchor="middle">${b.merke}</text></svg>`;
}
export const bilIkon = b => `<svg viewBox="0 0 200 110"><path d="M10 78v-20q4 -12 30 -16l26 -24q6 -6 16 -6h52q12 0 20 8l22 22q16 4 18 20v16z" fill="${b.farge}"/><path d="M52 42l22 -20h24v20zM106 22h28q6 0 10 5l14 15h-52z" fill="#bfe0f2"/><path d="M14 60h172" stroke="#fff5" stroke-width="3"/><circle cx="50" cy="80" r="19" fill="#17181c"/><circle cx="50" cy="80" r="10" fill="#c9ced6"/><circle cx="150" cy="80" r="19" fill="#17181c"/><circle cx="150" cy="80" r="10" fill="#c9ced6"/></svg>`;

const SVGER = {
  paprika: '<svg viewBox="0 0 100 100"><path d="M50 32q-34 -16 -36 20t22 40q8 4 14 -2q6 6 14 2q24 -4 22 -40t-36 -20z" fill="#e02a23"/><path d="M50 32q-16 20 0 58q16 -38 0 -58z" fill="#b81a18"/><path d="M26 44q-6 14 2 28" stroke="#ff9a8a" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M36 34q14 -10 28 0q-6 8 -14 4q-8 4 -14 -4zM48 32l-4 -20h9l3 20z" fill="#3c8f3a"/></svg>',
  blabaer: '<svg viewBox="0 0 100 100">' + [[32, 62, 24], [68, 62, 24], [50, 34, 24]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#35509c"/><circle cx="${x - 8}" cy="${y - 8}" r="6" fill="#8fa6e0"/><circle cx="${x + 5}" cy="${y + 5}" r="7" fill="#1f2f66"/>`).join('') + '</svg>',
  vann: '<svg viewBox="0 0 100 100"><rect x="38" y="4" width="24" height="13" rx="4" fill="#2874c9"/><path d="M40 17h20q0 10 8 16q4 4 4 10v44q0 9 -9 9h-26q-9 0 -9 -9v-44q0 -6 4 -10q8 -6 8 -16z" fill="#bfe6ff"/><path d="M28 50h44v37q0 9 -9 9h-26q-9 0 -9 -9z" fill="#5db6f2"/><rect x="28" y="56" width="44" height="20" fill="#fff"/><path d="M34 66q8 -8 16 0t16 0" stroke="#2874c9" stroke-width="4" fill="none"/></svg>'
};
function beholder(x) {
  const f = x.farge;
  if (x.beholder === 'glass') return `<svg viewBox="0 0 100 100"><rect x="20" y="22" width="60" height="72" rx="12" fill="#dff1f5"/><rect x="24" y="30" width="52" height="60" rx="9" fill="${f}"/><rect x="18" y="6" width="64" height="18" rx="5" fill="#d8423f"/><rect x="24" y="46" width="52" height="28" fill="#fffaf0"/><path d="M34 60h32" stroke="${f}" stroke-width="10" stroke-linecap="round"/><rect x="28" y="32" width="6" height="54" rx="3" fill="#fff8"/></svg>`;
  if (x.beholder === 'tube') return `<svg viewBox="0 0 100 100"><g transform="rotate(35 50 50)"><path d="M28 4h44l-6 66h-32z" fill="#f2f5f8"/><path d="M29 14h42l-2 26h-38z" fill="${mork(f, .9)}"/><rect x="26" y="0" width="48" height="8" fill="#c4ccd4"/><rect x="39" y="70" width="22" height="18" rx="3" fill="#2864b4"/></g></svg>`;
  return `<svg viewBox="0 0 100 100"><path d="M10 40h80l-8 44q-2 8 -10 8h-44q-8 0 -10 -8z" fill="#f4efe4"/><path d="M16 60h68l-3 16h-62z" fill="#3a7fc4"/><ellipse cx="50" cy="40" rx="40" ry="16" fill="#fff"/><ellipse cx="50" cy="40" rx="34" ry="12" fill="${f}"/><path d="M32 40q10 -8 20 0t18 -2" stroke="#fff6" stroke-width="4" fill="none"/></svg>`;
}
export function matIkon(id) {
  const x = matMed[id];
  if (x.ikon) return x.ikon.startsWith('svg:') ? SVGER[x.ikon.slice(4)] : `<span class="emo">${x.ikon}</span>`;
  if (x.type === 'smor') return beholder(x);
  const c = document.createElement('canvas'); c.width = c.height = 140; const g = c.getContext('2d'); g.scale(140 / 320, 140 / 320);
  if (x.type === 'brod') tegnBrod(g, x); else { g.translate(160, 160); g.scale(1.5, 1.5); g.translate(-160, -160); skivePaa(g, x, true); }
  return `<img alt="" src="${c.toDataURL()}">`;
}

// ---- brødskive på lerret, 320 x 320 ----
export function brodForm(g, x, inn = 0) {
  g.beginPath();
  if (x.form === 'knekk') { g.rect(40 + inn, 62 + inn, 240 - 2 * inn, 196 - 2 * inn); return; }
  if (x.form === 'rund') { g.arc(160, 160, 134 - inn, 0, 7); return; }
  const i = inn;
  g.moveTo(58 + i, 290 - i); g.lineTo(58 + i, 150); g.bezierCurveTo(4 + i, 120, 14 + i, 28 + i, 104, 30 + i);
  g.bezierCurveTo(140, 16 + i, 180, 16 + i, 216, 30 + i); g.bezierCurveTo(306 - i, 28 + i, 316 - i, 120, 262 - i, 150);
  g.lineTo(262 - i, 290 - i); g.closePath();
}
let fro = 1; const rnd = () => { fro = (fro * 16807) % 2147483647; return fro / 2147483647; };
export function tegnBrod(g, x) {
  fro = 77;
  g.save(); g.shadowColor = '#0006'; g.shadowBlur = 14; g.shadowOffsetY = 8; brodForm(g, x); g.fillStyle = x.skorpe; g.fill(); g.restore();
  g.save(); brodForm(g, x, 11); g.fillStyle = x.midt; g.fill(); g.clip();
  for (let i = 0; i < 520; i++) { // porer
    const r = rnd() * 4 + .6; g.fillStyle = rnd() < .6 ? 'rgba(90,50,10,.13)' : 'rgba(255,255,255,.28)';
    g.beginPath(); g.ellipse(rnd() * 320, rnd() * 320, r * 1.5, r, rnd() * 3, 0, 7); g.fill();
  }
  if (x.korn) for (let i = 0; i < 60; i++) { g.fillStyle = rnd() < .5 ? '#7d4f22' : '#f0d9a0'; g.beginPath(); g.ellipse(rnd() * 320, rnd() * 320, 5, 2.4, rnd() * 3, 0, 7); g.fill(); }
  if (x.form === 'knekk') { g.fillStyle = 'rgba(80,45,10,.35)'; for (let a = 66; a < 280; a += 24) for (let b = 86; b < 250; b += 24) { g.beginPath(); g.arc(a, b, 3.4, 0, 7); g.fill(); } }
  g.restore();
}
export function skivePaa(g, x, ikon) {
  const f = x.farge; g.save(); g.shadowColor = '#0005'; g.shadowBlur = 8; g.shadowOffsetY = 4;
  const sirkel = (cx, cy, r, farge) => { g.fillStyle = farge; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); };
  const plasser = ikon ? [[160, 160]] : [[112, 98], [208, 98], [110, 204], [210, 204], [160, 150]];
  if (x.skive === 'ost') {
    g.translate(160, 164); g.rotate(-.06); g.fillStyle = f; g.fillRect(-92, -84, 184, 168); g.shadowColor = 'transparent';
    g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(-92, -84, 184, 12);
    if (x.id === 'gulost') [[-50, -30, 13], [30, -44, 9], [46, 26, 15], [-24, 40, 10], [-64, 52, 7]].forEach(([a, b, r]) => sirkel(a, b, r, '#e5ad24'));
  } else if (x.skive === 'skinke') {
    for (const [a, b, r] of ikon ? [[160, 160, 0]] : [[134, 132, .2], [186, 194, .9]]) {
      g.save(); g.translate(a, b); g.rotate(r); g.fillStyle = '#fff1ec'; g.beginPath(); g.ellipse(0, 0, 94, 74, 0, 0, 7); g.fill(); g.shadowColor = 'transparent';
      g.fillStyle = f; g.beginPath(); g.ellipse(0, 0, 86, 66, 0, 0, 7); g.fill(); g.strokeStyle = '#e58990'; g.lineWidth = 5; g.beginPath(); g.ellipse(6, 0, 52, 34, .4, .3, 4); g.stroke(); g.restore();
    }
  } else if (x.skive === 'salami') {
    for (const [a, b] of plasser) {
      const r = ikon ? 88 : 54; g.shadowColor = '#0005'; sirkel(a, b, r, '#7a1f22'); g.shadowColor = 'transparent'; sirkel(a, b, r * .93, f);
      fro = Math.round(a * 7 + b); for (let i = 0; i < 24; i++) { const v = rnd() * 7, q = rnd() * r * .82; sirkel(a + Math.cos(v) * q, b + Math.sin(v) * q, 2 + rnd() * r * .06, 'rgba(255,225,215,.75)'); }
    }
  } else for (const [a, b] of plasser) { const r = ikon ? 84 : 47; g.shadowColor = '#0004'; sirkel(a, b, r, '#fff'); g.shadowColor = 'transparent'; sirkel(a, b, r * .58, '#f9b820'); sirkel(a - r * .16, b - r * .18, r * .14, '#ffe08a'); }
  g.restore();
}
