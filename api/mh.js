// Lagring for Maihaugenspillet (Upstash Redis via Vercel).
// GET  /api/mh?p=L            -> { state }
// POST /api/mh  { p, state?, pos? } -> { ok, others: [{p,map,x,y,ang}] }
const PLAYERS = ['L', 'K', 'Ø', 'M', 'V'];
// Vercel kan legge et prefiks foran navnene (for eksempel STORAGE_KV_REST_API_URL)
const envFind = re => { for (const k of Object.keys(process.env)) if (re.test(k) && !/READ_ONLY/.test(k) && process.env[k]) return process.env[k]; return null; };
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || envFind(/REST_API_URL$|REDIS_REST_URL$/);
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || envFind(/REST_API_TOKEN$|REDIS_REST_TOKEN$/);

async function redis(cmd) {
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd)
  });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}

// Ett kall: lagre egen posisjon (og evt. tilstand) og hent alles posisjoner.
const LUA = `
if ARGV[2] ~= '' then redis.call('HSET', KEYS[1], ARGV[1], ARGV[2]) end
if ARGV[3] ~= '' then redis.call('SET', KEYS[2], ARGV[3]) end
return redis.call('HGETALL', KEYS[1])`;

function readBody(req) {
  if (req.body && typeof req.body === 'object') return Promise.resolve(req.body);
  if (typeof req.body === 'string') return Promise.resolve(JSON.parse(req.body || '{}'));
  return new Promise((ok, bad) => {
    let s = ''; req.on('data', c => { s += c; if (s.length > 2e5) req.destroy(); });
    req.on('end', () => { try { ok(JSON.parse(s || '{}')); } catch (e) { bad(e); } });
  });
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!URL_ || !TOKEN) { res.status(503).json({ error: 'no-store' }); return; }
  try {
    if (req.method === 'GET') {
      const p = String(req.query.p || '');
      if (!PLAYERS.includes(p)) { res.status(400).json({ error: 'player' }); return; }
      const v = await redis(['GET', 'mh:state:' + p]);
      res.status(200).json({ state: v ? JSON.parse(v) : null });
      return;
    }
    if (req.method === 'POST') {
      const b = await readBody(req);
      const p = String(b.p || '');
      if (!PLAYERS.includes(p)) { res.status(400).json({ error: 'player' }); return; }
      const now = Date.now();
      let pos = '';
      if (b.pos && typeof b.pos === 'object') {
        const { map, x, y, ang } = b.pos;
        pos = JSON.stringify({ map: String(map).slice(0, 10), x: +x || 0, y: +y || 0, ang: +ang || 0, t: now });
      }
      const st = b.state && typeof b.state === 'object' ? JSON.stringify(b.state).slice(0, 100000) : '';
      const all = await redis(['EVAL', LUA, '2', 'mh:pres', 'mh:state:' + p, p, pos, st]);
      const others = [];
      for (let i = 0; i < all.length; i += 2) {
        if (all[i] === p) continue;
        try { const o = JSON.parse(all[i + 1]); if (now - o.t < 15000) others.push({ p: all[i], map: o.map, x: o.x, y: o.y, ang: o.ang }); } catch (e) {}
      }
      res.status(200).json({ ok: true, others });
      return;
    }
    res.status(405).json({ error: 'method' });
  } catch (e) {
    res.status(500).json({ error: String(e.message || e) });
  }
};
