// Flerspiller for Racing 911 (Upstash Redis, samme database som de andre spillene, nøkler som begynner på «r911:»).
// Spillet ligger på /racing911/ og kaller hit, så bare den som er logget inn på ludvigr kommer til.
// GET  /api/r911?g=<bane>.<vær>          -> { list: [{ key, name, car, time, sectors, tags, at }] }   beste runde per fører, raskest først
// GET  /api/r911?f=<bane>.<vær>.<key>    -> { frames }                                               kjøringen bak én runde
// POST { op: 'ghost', g, name, car, time, sectors, tags, frames } -> { kept, best }                   lagres bare hvis den er raskere enn førerens forrige
// POST { op: 'room', pid }               -> { code }                                                 nytt rom, varer i to timer
// POST { op: 'join', code }              -> { host } eller 404
// POST { op: 'x', code, pid, send: [{ to, d }] } -> { got: [d, ...] }                                 legg i andres postkasser og tøm min egen
// Selve løpet går direkte mellom enhetene (WebRTC). Postkassene brukes til å finne hverandre, og som reserve når nettet stenger for det.
const envFind = re => { for (const k of Object.keys(process.env)) if (re.test(k) && process.env[k]) return process.env[k]; return ''; };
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

const LETTERS = 'ABCDEFGHJKLMNPRSTUVWXYZ';
const okCode = v => typeof v === 'string' && /^[A-Z]{4}$/.test(v);
const okPid = v => typeof v === 'string' && /^[a-z0-9]{6,16}$/.test(v);
const okGroup = v => typeof v === 'string' && /^\d\.[0-2]$/.test(v);
const okName = v => typeof v === 'string' && v.trim().length > 0 && v.length <= 16 && !/[\u0000-\u001f<>]/.test(v);
const num = v => typeof v === 'number' && Number.isFinite(v);
const keyOf = name => Buffer.from(name.trim().toLowerCase(), 'utf8').toString('hex');

// KEYS: liste, kjøringer   ARGV: fører, runde (JSON), tid, kjøring. Bare en raskere runde erstatter den gamle.
const GHOST_LUA = `--r911g1
local old = redis.call('HGET', KEYS[1], ARGV[1])
if old then local o = cjson.decode(old); if tonumber(o.time) <= tonumber(ARGV[3]) then return { 0, tostring(o.time) } end
elseif redis.call('HLEN', KEYS[1]) >= 30 then return { 0, '0' } end
redis.call('HSET', KEYS[1], ARGV[1], ARGV[2])
redis.call('HSET', KEYS[2], ARGV[1], ARGV[4])
return { 1, ARGV[3] }`;
// KEYS: rom, min postkasse, andres postkasser ...   ARGV: melding til hver av de andre
const X_LUA = `--r911x1
if redis.call('EXISTS', KEYS[1]) == 0 then return nil end
for i = 3, #KEYS do
  redis.call('RPUSH', KEYS[i], ARGV[i - 2]); redis.call('LTRIM', KEYS[i], -80, -1); redis.call('EXPIRE', KEYS[i], 60)
end
local got = redis.call('LRANGE', KEYS[2], 0, -1)
if #got > 0 then redis.call('DEL', KEYS[2]) end
return got`;

async function readBody(req) {
  if (req.body !== undefined && req.body !== null) return typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body;
  let s = '';
  for await (const c of req) { s += c; if (s.length > 700000) throw new Error('for stor'); }
  return JSON.parse(s || '{}');
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const bad = (m, code = 400) => res.status(code).json({ error: m });
  try {
    if (!URL_ || !TOKEN) return bad('mangler database', 500);
    const q = new URL(req.url, 'http://x').searchParams;
    if (req.method === 'GET') {
      if (q.has('g')) {
        const g = q.get('g'); if (!okGroup(g)) return bad('bane');
        const all = await redis(['HGETALL', 'r911:g:' + g]) || [], list = [];
        for (let i = 0; i < all.length; i += 2) try { list.push({ key: all[i], ...JSON.parse(all[i + 1]) }); } catch (e) {}
        return res.status(200).json({ list: list.sort((a, b) => a.time - b.time) });
      }
      if (q.has('f')) {
        const m = /^(\d\.[0-2])\.([0-9a-f]{2,128})$/.exec(q.get('f')); if (!m) return bad('runde');
        const f = await redis(['HGET', 'r911:f:' + m[1], m[2]]); if (!f) return bad('finnes ikke', 404);
        return res.status(200).json({ frames: JSON.parse(f) });
      }
      return res.status(200).json({ ok: 1 });
    }
    if (req.method !== 'POST') return bad('metode', 405);
    const b = await readBody(req);
    if (b.op === 'ghost') {
      const f = b.frames;
      if (!okGroup(b.g) || !okName(b.name) || !Number.isInteger(b.car) || b.car < 0 || b.car > 60 || !num(b.time) || b.time < 5 || b.time > 600) return bad('runde');
      if (!Array.isArray(f) || f.length < 2 || f.length > 1600 || !f.every((r, i) => Array.isArray(r) && r.length === 2 && num(r[0]) && (!i || r[0] > f[i - 1][0]) && Array.isArray(r[1]) && r[1].length === 15 && r[1].every(num))) return bad('kjøring');
      const name = b.name.trim(), sectors = Array.isArray(b.sectors) ? b.sectors.filter(num).slice(0, 3) : [];
      const tags = { aid: !!(b.tags && b.tags.aid), child: !!(b.tags && b.tags.child) };
      const [kept, best] = await redis(['EVAL', GHOST_LUA, '2', 'r911:g:' + b.g, 'r911:f:' + b.g, keyOf(name), JSON.stringify({ name, car: b.car, time: b.time, sectors, tags, at: Date.now() }), String(b.time), JSON.stringify(f)]);
      return res.status(200).json({ kept: !!kept, best: Number(best) });
    }
    if (b.op === 'room') {
      if (!okPid(b.pid)) return bad('spiller');
      for (let i = 0; i < 8; i++) {
        const code = Array.from({ length: 4 }, () => LETTERS[Math.floor(Math.random() * LETTERS.length)]).join('');
        if (await redis(['SET', 'r911:r:' + code, b.pid, 'NX', 'EX', '7200'])) return res.status(200).json({ code });
      }
      return bad('fullt', 503);
    }
    if (b.op === 'join') {
      if (!okCode(b.code)) return bad('kode');
      const host = await redis(['GET', 'r911:r:' + b.code]);
      return host ? res.status(200).json({ host }) : bad('finnes ikke', 404);
    }
    if (b.op === 'x') {
      if (!okCode(b.code) || !okPid(b.pid)) return bad('kode');
      const send = Array.isArray(b.send) ? b.send : [];
      if (send.length > 12 || !send.every(s => s && okPid(s.to) && s.d && typeof s.d === 'object')) return bad('melding');
      const msgs = send.map(s => JSON.stringify(s.d)); if (msgs.some(m => m.length > 24000)) return bad('for stor');
      const box = p => 'r911:m:' + b.code + ':' + p, keys = ['r911:r:' + b.code, box(b.pid), ...send.map(s => box(s.to))];
      const got = await redis(['EVAL', X_LUA, String(keys.length), ...keys, ...msgs]);
      return got === null ? bad('finnes ikke', 404) : res.status(200).json({ got: got.map(s => JSON.parse(s)) });
    }
    return bad('op');
  } catch (e) {
    res.status(500).json({ error: 'feil på serveren' });
  }
};
