// 3 på rad på nett (Upstash Redis via Vercel).
// POST /api/trepa { p, op, z?, pc?, c?, r? } -> { g, lobby: [{p,z}], score: {L: seire, ...}, now }
//   op: 'wait'  stå i lobbyen (sendes hvert sekund). Finnes en annen med samme brett, lages en kamp.
//       'poll'  hent kampen.  'move' { c: rute, r: runde }  'again' { r: runden som er ferdig }  'leave'
// Nøkler: tp:lobby (hash spiller -> {z,pc,t}), tp:g:<id> (kampen), tp:cur:<p> (kampen spilleren er i), tp:score (seire på nett).
// Kampen: { id, a, b, pa, pb, z, r, m: [ruter i rekkefølge], st: 'play'|'quit', res?: 0|1|-1, ta, tb }
//   Spiller a er nr. 0. Runde r startes av nr. r % 2, så trekk nr. k (fra 0) er spiller (r + k) % 2.
const PLAYERS = ['L', 'K', 'Ø', 'M', 'V', 'G'];
const PIECES = ['esel', 'bil', 'dino', 'katt', 'rakett', 'pizza', 'x', 'o', 'L', 'M', 'V', 'K', 'Ø', 'G'];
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

const LUA = `--tp1
local p, op, now = ARGV[1], ARGV[2], tonumber(ARGV[4])
local a = cjson.decode(ARGV[3])
local function get(id) if not id then return nil end local r = redis.call('GET', 'tp:g:' .. id) if r then return cjson.decode(r) end return nil end
local function put(d) redis.call('SET', 'tp:g:' .. d.id, cjson.encode(d), 'EX', 3600) end
local function board(d) local b = {} local s = d.r % 2 for i, c in ipairs(d.m) do b[c] = (s + i - 1) % 2 end return b end
local function result(d)
  local b, n = board(d), d.z
  local k = 4 if n == 3 then k = 3 end
  local dirs = { {0, 1}, {1, 0}, {1, 1}, {1, -1} }
  for r = 0, n - 1 do for c = 0, n - 1 do
    local v = b[r * n + c]
    if v ~= nil then for _, dd in ipairs(dirs) do
      local er, ec = r + dd[1] * (k - 1), c + dd[2] * (k - 1)
      if er >= 0 and er < n and ec >= 0 and ec < n then
        local ok = true
        for i = 1, k - 1 do if b[(r + dd[1] * i) * n + c + dd[2] * i] ~= v then ok = false break end end
        if ok then return v end
      end
    end end
  end end
  if #d.m >= n * n then return -1 end
  return nil
end
local d = get(redis.call('GET', 'tp:cur:' .. p))
if d and d.st == 'play' then
  if p == d.a then d.ta = now else d.tb = now end
end
if op == 'wait' then
  if not (d and d.st == 'play') then
    redis.call('DEL', 'tp:cur:' .. p); d = nil
    redis.call('HSET', 'tp:lobby', p, cjson.encode({ z = a.z, pc = a.pc, t = now }))
    local all = redis.call('HGETALL', 'tp:lobby')
    local best, be = nil, nil
    for i = 1, #all, 2 do
      local q, e = all[i], cjson.decode(all[i + 1])
      if now - e.t > 6000 then redis.call('HDEL', 'tp:lobby', q)
      elseif q ~= p and e.z == a.z and (be == nil or e.t < be.t) then best = q; be = e end
    end
    if best then
      d = { id = best .. p .. now, a = best, b = p, pa = be.pc, pb = a.pc, z = a.z, r = 0, m = {}, st = 'play', ta = now, tb = now }
      redis.call('SET', 'tp:cur:' .. p, d.id, 'EX', 3600)
      redis.call('SET', 'tp:cur:' .. best, d.id, 'EX', 3600)
      redis.call('HDEL', 'tp:lobby', p, best)
    end
  end
elseif op == 'leave' then
  redis.call('HDEL', 'tp:lobby', p)
  if d and d.st == 'play' then d.st = 'quit'; d.quit = p; put(d) end
  redis.call('DEL', 'tp:cur:' .. p); d = nil
elseif op == 'move' then
  if d and d.st == 'play' and d.res == nil and a.r == d.r then
    local idx = 1 if p == d.a then idx = 0 end
    local c = a.c
    if (d.r % 2 + #d.m) % 2 == idx and c >= 0 and c < d.z * d.z and board(d)[c] == nil then
      d.m[#d.m + 1] = c
      local w = result(d)
      if w ~= nil then
        d.res = w
        if w == 0 then redis.call('HINCRBY', 'tp:score', d.a, 1) elseif w == 1 then redis.call('HINCRBY', 'tp:score', d.b, 1) end
      end
    end
  end
elseif op == 'again' then
  if d and d.st == 'play' and d.res ~= nil and a.r == d.r then d.r = d.r + 1; d.m = {}; d.res = nil end
end
if d and d.st == 'play' then put(d) end
local g = ''
if d then g = cjson.encode(d) end
return { g, redis.call('HGETALL', 'tp:lobby'), redis.call('HGETALL', 'tp:score') }`;

function readBody(req) {
  if (req.body && typeof req.body === 'object') return Promise.resolve(req.body);
  if (typeof req.body === 'string') return Promise.resolve(JSON.parse(req.body || '{}'));
  return new Promise((ok, bad) => {
    let s = ''; req.on('data', c => { s += c; if (s.length > 1e4) req.destroy(); });
    req.on('end', () => { try { ok(JSON.parse(s || '{}')); } catch (e) { bad(e); } });
  });
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!URL_ || !TOKEN) { res.status(503).json({ error: 'no-store' }); return; }
  if (req.method !== 'POST') { res.status(405).json({ error: 'method' }); return; }
  try {
    const b = await readBody(req);
    const p = String(b.p || ''), op = String(b.op || '');
    if (!PLAYERS.includes(p)) { res.status(400).json({ error: 'player' }); return; }
    if (!['wait', 'poll', 'move', 'again', 'leave'].includes(op)) { res.status(400).json({ error: 'op' }); return; }
    const z = [3, 4, 5].includes(+b.z) ? +b.z : 3;
    const pc = PIECES.includes(b.pc) ? b.pc : 'x';
    const c = Number.isInteger(b.c) ? b.c : -1;
    const r = Number.isInteger(b.r) ? b.r : -1;
    const now = Date.now();
    const [gj, lob, sc] = await redis(['EVAL', LUA, '0', p, op, JSON.stringify({ z, pc, c, r }), String(now)]);
    let g = null;
    try { g = gj ? JSON.parse(gj) : null; } catch (e) {}
    if (g && !Array.isArray(g.m)) g.m = [];
    if (g) g.now = now;
    const lobby = [];
    for (let i = 0; i < (lob || []).length; i += 2) {
      try { const e = JSON.parse(lob[i + 1]); if (now - e.t < 6000) lobby.push({ p: lob[i], z: e.z }); } catch (e) {}
    }
    const score = {};
    for (let i = 0; i < (sc || []).length; i += 2) score[sc[i]] = +sc[i + 1] || 0;
    res.status(200).json({ g, lobby, score, now });
  } catch (e) {
    res.status(500).json({ error: String(e.message || e) });
  }
};
