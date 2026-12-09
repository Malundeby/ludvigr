// Service worker for ludvigr: nett først, lagret kopi uten nett.
// Med nett hentes alt fra nettet som før, så oppdateringer kommer med en gang, og en kopi lagres på iPaden.
// Uten nett brukes kopien. Sider åpnes bare uten nett hvis innloggingen (7 dager) ikke er utløpt.
// Ved innlogging (og når forsiden åpnes) lastes alle filene i /filer.json ned i bakgrunnen.
// filer.json lages med verktoy/lag-filliste.py når det kommer nye filer.
const CACHE = 'lr-filer-v1';
const META = 'lr-meta';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== CACHE && k !== META) await caches.delete(k);
  await self.clients.claim();
})()));

async function utlop() {
  const r = await (await caches.open(META)).match('/__utlop');
  return r ? Number(await r.text()) || 0 : 0;
}

function lagres(req, res) {
  const u = new URL(req.url);
  return res && res.ok && !res.redirected && res.type === 'basic' && u.origin === location.origin && !u.pathname.startsWith('/api/');
}

async function hent(req) {
  const u = new URL(req.url);
  const side = req.mode === 'navigate';
  try {
    const res = await fetch(req);
    if (lagres(req, res)) {
      const kopi = res.clone();
      caches.open(CACHE).then(c => c.put(side ? u.origin + u.pathname : req, kopi)).catch(() => {});
    }
    return res;
  } catch (e) {
    const c = await caches.open(CACHE);
    if (side) {
      if (u.pathname.startsWith('/login')) return (await c.match('/login/')) || offlineSvar();
      if (await utlop() > Date.now()) {
        const r = await c.match(u.origin + u.pathname) || await c.match(u.origin + u.pathname + (u.pathname.endsWith('/') ? 'index.html' : '/'));
        if (r) return r;
      }
      return (await c.match('/login/')) || offlineSvar();
    }
    const r = await c.match(req, { ignoreSearch: true });
    if (r) return r;
    throw e;
  }
}

function offlineSvar() {
  return new Response('<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font:bold 26px system-ui;background:#121736;color:#fff;display:flex;align-items:center;justify-content:center;height:100vh;text-align:center">Du trenger nett for å åpne denne siden 📶</body>',
    { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (u.origin !== location.origin || u.pathname.startsWith('/api/')) return;
  e.respondWith(hent(req));
});

// Last ned alle spillene i bakgrunnen. Filer som allerede er lagret, hoppes over (de oppdateres når de brukes).
let laster = null;
async function forhandslast() {
  if (await utlop() <= Date.now()) return;
  const res = await fetch('/filer.json', { cache: 'no-store' });
  if (!res.ok || res.redirected) return;
  const filer = await res.json();
  const c = await caches.open(CACHE);
  for (const f of filer) {
    try {
      const key = location.origin + f;
      if (await c.match(key)) continue;
      const r = await fetch(f, { cache: 'no-cache' });
      if (r.ok && !r.redirected) await c.put(key, r);
      else if (r.redirected) return; // logget ut underveis
    } catch (e) { return; } // nettet forsvant, prøv igjen neste gang
  }
}
self.addEventListener('message', e => {
  if (e.data === 'forhandslast') { if (!laster) laster = forhandslast().catch(() => {}).finally(() => { laster = null; }); e.waitUntil(laster); }
  if (e.data === 'loggut') e.waitUntil(caches.open(META).then(c => c.delete('/__utlop')));
});
