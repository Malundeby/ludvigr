// Lagring for Maihaugenspillet (Upstash Redis via Vercel).
// GET  /api/mh?p=L                 -> { state }
// GET  /api/mh?bygg=1              -> { cash, ver, items: { id: item } }
// POST /api/mh { p, pos?, state?, parkAdd?, ops? }
//      -> { ok, others: [{p,map,x,y,ang}], cash, ver, results, trickle }
//   trickle: 1 når enheten har besøkende i parken. Parkkassa får 10 kr hvert 5. minutt totalt (mh:park:trickle).
//   ops: [{ op: 'put', id, item, cost } | { op: 'del', id, refund }]
// GET  /api/mh?top=1               -> { top: { fiske: [{p,s,t}], ... } }   topp 10 per lek (mh:top:<lek>)
// POST /api/mh { p, top: { g, s } } -> { ok, list, rank }   rank er plassen (1-10), eller 0 hvis ikke på lista
const PLAYERS = ['L', 'K', 'Ø', 'M', 'V'];
// Vercel kan legge et prefiks foran navnene (for eksempel STORAGE_KV_REST_API_URL)
const envFind = re => { for (const k of Object.keys(process.env)) if (re.test(k) && !/READ_ONLY/.test(k) && process.env[k]) return process.env[k]; return null; };
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || envFind(/REST_API_URL$|REDIS_REST_URL$/);
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || envFind(/REST_API_TOKEN$|REDIS_REST_TOKEN$/);
const START_CASH = 100;
const TOP_GAMES = ['fiske', 'ved', 'labyrint', 'kjerre', 'billett', 'post', 'stol', 'leker', 'hytte', 'ender', 'ro', 'honer'];
// Legg inn et resultat og behold de 10 beste. Lik skår: den eldste står først.
const TOP_LUA = `--mhtop1
local list = {}
local raw = redis.call('GET', KEYS[1])
if raw then list = cjson.decode(raw) end
local e = { p = ARGV[1], s = tonumber(ARGV[2]), t = tonumber(ARGV[3]) }
list[#list + 1] = e
table.sort(list, function(a, b) if a.s ~= b.s then return a.s > b.s end return a.t < b.t end)
local rank = 0
local out = {}
for i, v in ipairs(list) do
  if i <= 10 then out[i] = v; if v == e then rank = i end end
end
redis.call('SET', KEYS[1], cjson.encode(out))
return { cjson.encode(out), rank }`;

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

// Ett kall: posisjon, tilstand, parkkasse og byggeendringer, og hent alles posisjoner.
// KEYS: pres, state, cash, ver, items, trickle   ARGV: player, pos, state, parkAdd, opsJson, startCash, trickle, now
const LUA = `--mh3
redis.call('SETNX', KEYS[3], ARGV[6])
if ARGV[2] ~= '' then redis.call('HSET', KEYS[1], ARGV[1], ARGV[2]) end
if ARGV[3] ~= '' then redis.call('SET', KEYS[2], ARGV[3]) end
local add = tonumber(ARGV[4]) or 0
if add ~= 0 then redis.call('INCRBY', KEYS[3], add) end
local tr = 0
if ARGV[7] == '1' then
  local now = tonumber(ARGV[8])
  local last = tonumber(redis.call('GET', KEYS[6]) or '0') or 0
  if now - last > 600000 or now < last then redis.call('SET', KEYS[6], now)
  elseif now - last >= 300000 then redis.call('SET', KEYS[6], now); redis.call('INCRBY', KEYS[3], 10); tr = 10 end
end
local res = {}
if ARGV[5] ~= '' then
  local ops = cjson.decode(ARGV[5])
  for i, o in ipairs(ops) do
    local cash = tonumber(redis.call('GET', KEYS[3])) or 0
    if o.op == 'put' then
      local cost = tonumber(o.cost) or 0
      if cash >= cost then
        redis.call('HSET', KEYS[5], o.id, cjson.encode(o.item))
        redis.call('DECRBY', KEYS[3], cost)
        res[#res + 1] = 1
      else res[#res + 1] = 0 end
    elseif o.op == 'del' then
      if redis.call('HDEL', KEYS[5], o.id) == 1 then
        redis.call('INCRBY', KEYS[3], tonumber(o.refund) or 0)
        res[#res + 1] = 1
      else res[#res + 1] = 0 end
    end
  end
  redis.call('INCR', KEYS[4])
end
return { redis.call('HGETALL', KEYS[1]), redis.call('GET', KEYS[3]), redis.call('GET', KEYS[4]) or '0', cjson.encode(res), tr }`;

function readBody(req) {
  if (req.body && typeof req.body === 'object') return Promise.resolve(req.body);
  if (typeof req.body === 'string') return Promise.resolve(JSON.parse(req.body || '{}'));
  return new Promise((ok, bad) => {
    let s = ''; req.on('data', c => { s += c; if (s.length > 3e5) req.destroy(); });
    req.on('end', () => { try { ok(JSON.parse(s || '{}')); } catch (e) { bad(e); } });
  });
}
const clean = it => ({ t: String(it.t || '').slice(0, 20), x: Math.round(+it.x || 0), y: Math.round(+it.y || 0), r: Math.abs(Math.round(+it.r || 0)) % 4, m: String(it.m || '').slice(0, 10), by: String(it.by || '').slice(0, 2) });

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!URL_ || !TOKEN) { res.status(503).json({ error: 'no-store' }); return; }
  try {
    if (req.method === 'GET') {
      if (req.query.top) {
        const vals = await redis(['MGET', ...TOP_GAMES.map(g => 'mh:top:' + g)]);
        const top = {};
        TOP_GAMES.forEach((g, i) => { try { top[g] = vals[i] ? JSON.parse(vals[i]) : []; } catch (e) { top[g] = []; } if (!Array.isArray(top[g])) top[g] = []; });
        res.status(200).json({ top });
        return;
      }
      if (req.query.bygg) {
        await redis(['SETNX', 'mh:park:cash', String(START_CASH)]);
        const [cash, ver, all] = await Promise.all([redis(['GET', 'mh:park:cash']), redis(['GET', 'mh:park:ver']), redis(['HGETALL', 'mh:bygg'])]);
        const items = {};
        for (let i = 0; i < (all || []).length; i += 2) { try { items[all[i]] = JSON.parse(all[i + 1]); } catch (e) {} }
        res.status(200).json({ cash: +cash || 0, ver: +ver || 0, items });
        return;
      }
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
      if (b.top && typeof b.top === 'object') {
        const g = String(b.top.g || ''), sc = Math.round(+b.top.s || 0);
        if (!TOP_GAMES.includes(g) || sc <= 0 || sc > 10000) { res.status(400).json({ error: 'top' }); return; }
        const [lj, rank] = await redis(['EVAL', TOP_LUA, '1', 'mh:top:' + g, p, String(sc), String(now)]);
        let list = []; try { list = JSON.parse(lj); if (!Array.isArray(list)) list = []; } catch (e) {}
        res.status(200).json({ ok: true, list, rank: +rank || 0 });
        return;
      }
      let pos = '';
      if (b.pos && typeof b.pos === 'object') {
        const { map, x, y, ang } = b.pos;
        pos = JSON.stringify({ map: String(map).slice(0, 10), x: +x || 0, y: +y || 0, ang: +ang || 0, t: now });
      }
      const st = b.state && typeof b.state === 'object' ? JSON.stringify(b.state).slice(0, 100000) : '';
      const add = Math.max(0, Math.min(1000, Math.round(+b.parkAdd || 0)));
      let ops = '';
      if (Array.isArray(b.ops) && b.ops.length) {
        ops = JSON.stringify(b.ops.slice(0, 200).map(o => o.op === 'put'
          ? { op: 'put', id: String(o.id).slice(0, 40), item: clean(o.item || {}), cost: Math.max(0, Math.min(500, Math.round(+o.cost || 0))) }
          : { op: 'del', id: String(o.id).slice(0, 40), refund: Math.max(0, Math.min(250, Math.round(+o.refund || 0))) }));
      }
      const [all, cash, ver, rj, tr] = await redis(['EVAL', LUA, '6', 'mh:pres', 'mh:state:' + p, 'mh:park:cash', 'mh:park:ver', 'mh:bygg', 'mh:park:trickle', p, pos, st, String(add), ops, String(START_CASH), b.trickle ? '1' : '0', String(now)]);
      const others = [];
      for (let i = 0; i < all.length; i += 2) {
        if (all[i] === p) continue;
        try { const o = JSON.parse(all[i + 1]); if (now - o.t < 15000) others.push({ p: all[i], map: o.map, x: o.x, y: o.y, ang: o.ang }); } catch (e) {}
      }
      let results; try { results = JSON.parse(rj); if (!Array.isArray(results)) results = []; } catch (e) { results = []; }
      res.status(200).json({ ok: true, others, cash: +cash || 0, ver: +ver || 0, results, trickle: +tr || 0 });
      return;
    }
    res.status(405).json({ error: 'method' });
  } catch (e) {
    res.status(500).json({ error: String(e.message || e) });
  }
};
