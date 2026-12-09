// Felles for forsiden og loginsiden: husker når innloggingen går ut, og ber service workeren laste ned spillene.
window.lrNett = {
  async husk(utlop) {
    try {
      const c = await caches.open('lr-meta');
      if (utlop > Date.now()) await c.put('/__utlop', new Response(String(utlop)));
      else await c.delete('/__utlop');
    } catch (e) {}
  },
  async lastNed() {
    try {
      if (!('serviceWorker' in navigator)) return;
      const reg = await navigator.serviceWorker.ready;
      (reg.active || navigator.serviceWorker.controller)?.postMessage('forhandslast');
    } catch (e) {}
  },
  async sjekk() {
    if (!navigator.onLine) return;
    try {
      const r = await fetch('/api/login?utlop=1', { cache: 'no-store' });
      const j = await r.json();
      await this.husk(j.utlop || 0);
      if (j.utlop > Date.now()) this.lastNed();
    } catch (e) {}
  },
  async loggUt() { try { await (await caches.open('lr-meta')).delete('/__utlop'); } catch (e) {} }
};
