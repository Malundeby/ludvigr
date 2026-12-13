// Lagring og felles verden for Blokkverden (Upstash Redis, samme database som Maihaugenspillet, nøkler som begynner på «bv:»).
// Fra 10. desember 2026 er verden 256 × 256 (nøkler «bv2:»). Den gamle øya (56 × 56) ligger midt i, flyttet 100 ruter.
// Første gang den nye verdenen hentes, regnes de gamle endringene om (bv:world -> bv2:world).
// GET  /api/bv?figs=1    -> { figs: [{ id, by, s, t }, ...] }                     lagrede figurer, felles for alle
// GET  /api/bv?pets=1    -> { pets: { id: { k, x, z, fol, t } }, pv }            dyr og menn som er flyttet eller satt ut
// POST i tillegg: pets: [{ id, k?, x, z, fol, del? }], fig: { id, s }, figDel: id   (svaret har pv)
// GET  /api/bv?p=L       -> { world: [[rute, blokk], ...], ver, skin, inv, now }   alt for å starte
// GET  /api/bv?skin=K    -> { skin, sv }                                        tegningen til en annen spiller
// POST /api/bv { p, since, pos?, ops?, inv?, skin?, car?, gift? }
//      -> { ver, ops: [[rute, blokk], ...] | full: 1, others: { K: pos, ... }, car, gifts: { blokk: antall }, sv: { K: n }, now }
//   pos:  { x, y, z, h, c, m, mn } c: 0 går, 1 kjører, 2 sitter på, 3 båt, 4 helikopter, 5 fly, 6 hest, 7 flyr selv, 8 racerbil (rs bil, rl runde, rt start, rf tid i mål). m: snakkeboble, mn: nummeret på den.  car: { x, z, h } når du kjører (by settes her).
//   ops:  endringer i verden siden sist. Alle endringer får et nummer (ver). Svaret har endringene etter «since».
//   gift: { to, t, n } gi n blokker av typen t til spilleren to. Gaver hentes og tømmes i neste svar til mottakeren.
// Endringslista (bv:log) kortes ned når den blir lang. Den som er for langt bak, får full: 1 og henter hele verden.
const PLAYERS = ['L', 'K', 'Ø', 'M', 'V', 'G'];
const envFind = re => { for (const k of Object.keys(process.env)) if (re.test(k) && !/READ_ONLY/.test(k) && process.env[k]) return process.env[k]; return null; };
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || envFind(/REST_API_URL$|REDIS_REST_URL$/);
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || envFind(/REST_API_TOKEN$|REDIS_REST_TOKEN$/);
const WORLD_SIZE = 256 * 24 * 256;
const KINDS = ['sau', 'gris', 'høne', 'hest', 'ku', 'hund', 'mann'];
const okId = v => typeof v === 'string' && /^[a-z0-9]{1,16}$/.test(v);
const MAX_BLOCK = 40;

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

// KEYS: world, log, base, pos, inv, mygift, car, skinver, giftTo
// ARGV: p, posJson, since, opsJson, invJson, carJson, giftTo, giftT, giftN, now
const LUA = `--bv2
local p = ARGV[1]
if ARGV[2] ~= '' then redis.call('HSET', KEYS[4], p, ARGV[2]) end
if ARGV[4] ~= '' then
  local ops = cjson.decode(ARGV[4])
  for i, o in ipairs(ops) do
    redis.call('HSET', KEYS[1], tostring(o[1]), tostring(o[2]))
    redis.call('RPUSH', KEYS[2], o[1] .. ',' .. o[2])
  end
end
if ARGV[5] ~= '' then redis.call('SET', KEYS[5], ARGV[5]) end
if ARGV[6] ~= '' then redis.call('SET', KEYS[7], ARGV[6]) end
if ARGV[7] ~= '' then redis.call('HINCRBY', KEYS[9], ARGV[8], tonumber(ARGV[9])) end
local gifts = redis.call('HGETALL', KEYS[6])
if #gifts > 0 then redis.call('DEL', KEYS[6]) end
local len = redis.call('LLEN', KEYS[2])
if len > 3000 then redis.call('LTRIM', KEYS[2], 1500, -1); redis.call('INCRBY', KEYS[3], 1500); len = len - 1500 end
local base = tonumber(redis.call('GET', KEYS[3]) or '0') or 0
local since = tonumber(ARGV[3]) or 0
local ops = {}
local full = 0
if since < base then full = 1
elseif since < base + len then ops = redis.call('LRANGE', KEYS[2], since - base, -1) end
return { base + len, full, ops, gifts, redis.call('HGETALL', KEYS[4]), redis.call('GET', KEYS[7]) or '', redis.call('HGETALL', KEYS[8]), redis.call('GET', KEYS[10]) or '0' }`;

// Regner om den gamle øya til den store verdenen, én gang.
const MIGRATE = `--bv2mig
if redis.call('EXISTS', 'bv2:migrated') == 1 then return 0 end
local old = redis.call('HGETALL', 'bv:world')
for i = 1, #old, 2 do
  local k = tonumber(old[i])
  local x = k % 56
  local z = math.floor(k / 56) % 56
  local y = math.floor(k / 3136)
  redis.call('HSET', 'bv2:world', tostring((y * 256 + z + 100) * 256 + x + 100), old[i + 1])
end
redis.call('SET', 'bv2:migrated', '1')
return #old / 2`;

const pairs = a => { if (a && !Array.isArray(a)) return a; const o = {}; for (let i = 0; i + 1 < (a || []).length; i += 2) o[a[i]] = a[i + 1]; return o; };
const num = (v, lo, hi) => { v = Number(v); return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : 0; };
const okSkin = s => Array.isArray(s) && s.length === 16 * 32 && s.every(c => c === null || (typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c)));

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!URL_ || !TOKEN) { res.status(503).json({ error: 'no-store' }); return; }
  try {
    if (req.method === 'GET') {
      const q = req.query || {};
      if (q.skin) {
        if (!PLAYERS.includes(q.skin)) return res.status(400).json({ error: 'ukjent spiller' });
        const [s, sv] = await Promise.all([redis(['GET', 'bv:skin:' + q.skin]), redis(['HGET', 'bv:skinver', q.skin])]);
        return res.status(200).json({ skin: s ? JSON.parse(s) : null, sv: Number(sv) || 0 });
      }
      if (q.figs) {
        const f = pairs(await redis(['HGETALL', 'bv:figs']));
        const figs = Object.entries(f).map(([id, v]) => { try { const o = JSON.parse(v); return { id, by: o.by, s: o.s, t: o.t }; } catch (e) { return null; } })
          .filter(Boolean).sort((a, b) => b.t - a.t);
        return res.status(200).json({ figs });
      }
      if (q.pets) {
        const [h, pv] = await Promise.all([redis(['HGETALL', 'bv2:pets']), redis(['GET', 'bv2:petsver'])]);
        const pets = {}; for (const [id, v] of Object.entries(pairs(h))) { try { pets[id] = JSON.parse(v); } catch (e) {} }
        return res.status(200).json({ pets, pv: Number(pv) || 0 });
      }
      const p = q.p;
      if (!PLAYERS.includes(p)) return res.status(400).json({ error: 'ukjent spiller' });
      await redis(['EVAL', MIGRATE, 0]);
      const [w, len, base, skin, inv] = await Promise.all([
        redis(['HGETALL', 'bv2:world']), redis(['LLEN', 'bv2:log']), redis(['GET', 'bv2:base']),
        redis(['GET', 'bv:skin:' + p]), redis(['GET', 'bv:inv:' + p])]);
      const world = Object.entries(pairs(w)).map(([k, v]) => [Number(k), Number(v)]);
      return res.status(200).json({ world, ver: (Number(base) || 0) + (Number(len) || 0),
        skin: skin ? JSON.parse(skin) : null, inv: inv ? JSON.parse(inv) : null, now: Date.now() });
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'bruk GET eller POST' });

    let b = req.body;
    if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
    b = b || {};
    const p = b.p;
    if (!PLAYERS.includes(p)) return res.status(400).json({ error: 'ukjent spiller' });
    const now = Date.now();

    let pos = '';
    if (b.pos) pos = JSON.stringify({ x: num(b.pos.x, -100, 360), y: num(b.pos.y, -10, 120), z: num(b.pos.z, -100, 360), h: num(b.pos.h, -100, 100),
      c: num(b.pos.c, 0, 9) | 0, s: num(b.pos.s, 0, 40) | 0, w: num(b.pos.w, 0, 60), a: okId(b.pos.a) ? b.pos.a : '',
      m: typeof b.pos.m === 'string' ? b.pos.m.replace(/[\u0000-\u001f]/g, '').slice(0, 40) : '', mn: num(b.pos.mn, 0, 1e7) | 0,
      rs: num(b.pos.rs, 0, 1) | 0, rl: num(b.pos.rl, 0, 9) | 0, rt: Math.round(num(b.pos.rt, 0, 1e14)), rf: Math.round(num(b.pos.rf, 0, 1e7)), t: now });
    let ops = '';
    if (Array.isArray(b.ops) && b.ops.length) {
      const clean = b.ops.slice(0, 400).filter(o => Array.isArray(o) && Number.isInteger(o[0]) && o[0] >= 0 && o[0] < WORLD_SIZE && Number.isInteger(o[1]) && o[1] >= 0 && o[1] <= MAX_BLOCK);
      if (clean.length) ops = JSON.stringify(clean);
    }
    let inv = '';
    if (b.inv && typeof b.inv === 'object') {
      const o = { ts: num(b.inv.ts, 0, 1e15) }, s = b.inv.inv || {};
      o.inv = {}; for (const k of Object.keys(s).slice(0, 60)) if (/^\d+$/.test(k)) o.inv[k] = num(s[k], 0, 99999) | 0;
      inv = JSON.stringify(o);
    }
    let car = '';
    if (b.car) car = JSON.stringify({ x: num(b.car.x, -100, 360), z: num(b.car.z, -100, 360), y: num(b.car.y, -10, 40), h: num(b.car.h, -1000, 1000), by: b.car.park ? '' : p, t: now });
    let gTo = '', gT = '', gN = '0';
    if (b.gift && PLAYERS.includes(b.gift.to) && b.gift.to !== p && Number.isInteger(b.gift.t) && b.gift.t > 0 && b.gift.t <= MAX_BLOCK) {
      gTo = b.gift.to; gT = String(b.gift.t); gN = String(num(b.gift.n, 1, 999) | 0);
    }
    if (b.skin && okSkin(b.skin)) {
      await redis(['SET', 'bv:skin:' + p, JSON.stringify(b.skin)]);
      await redis(['HINCRBY', 'bv:skinver', p, 1]);
    }

    // dyr og menn som er satt ut, flyttet eller følger noen
    if (Array.isArray(b.pets) && b.pets.length) {
      let placed = false;
      for (const o of b.pets.slice(0, 30)) {
        if (!o || !okId(o.id)) continue;
        if (o.del) { await redis(['HDEL', 'bv2:pets', o.id]); continue; }
        const v = { k: KINDS.includes(o.k) ? o.k : '', x: num(o.x, -100, 360), z: num(o.z, -100, 360), fol: PLAYERS.includes(o.fol) ? o.fol : '', t: now };
        if (o.id[0] === 'p') { if (!v.k) continue; placed = true; }
        await redis(['HSET', 'bv2:pets', o.id, JSON.stringify(v)]);
      }
      await redis(['INCR', 'bv2:petsver']);
      if (placed) {   // høyst 100 utsatte dyr: de eldste går hjem
        // id-ene er «p» + tidspunkt i 36-tallsystem, så sortert id = eldst først
        const all = (await redis(['HKEYS', 'bv2:pets'])).filter(id => id[0] === 'p').sort();
        for (const id of all.slice(0, Math.max(0, all.length - 100))) await redis(['HDEL', 'bv2:pets', id]);
      }
    }
    // lagrede figurer (felles for alle). Høyst 60; de eldste forsvinner.
    if (b.fig && okId(b.fig.id) && okSkin(b.fig.s)) {
      await redis(['HSET', 'bv:figs', b.fig.id, JSON.stringify({ by: p, s: b.fig.s, t: now })]);
      const f = Object.entries(pairs(await redis(['HGETALL', 'bv:figs']))).map(([id, v]) => { try { return [id, JSON.parse(v).t || 0]; } catch (e) { return [id, 0]; } });
      if (f.length > 60) { f.sort((a, c) => a[1] - c[1]); for (const [id] of f.slice(0, f.length - 60)) await redis(['HDEL', 'bv:figs', id]); }
    }
    if (okId(b.figDel)) await redis(['HDEL', 'bv:figs', b.figDel]);

    const r = await redis(['EVAL', LUA, 10, 'bv2:world', 'bv2:log', 'bv2:base', 'bv2:pos', 'bv:inv:' + p, 'bv:gift:' + p, 'bv2:car', 'bv:skinver', 'bv:gift:' + (gTo || p), 'bv2:petsver',
      p, pos, String(Number(b.since) || 0), ops, inv, car, gTo, gT, gN, String(now)]);
    const [ver, full, newOps, gifts, posAll, carRaw, sv, pv] = r;
    // others: de som er inne nå. away: hvor de andre var sist (for kartet), de siste 30 dagene
    const others = {}, away = {};
    for (const [q, v] of Object.entries(pairs(posAll))) {
      if (q === p) continue;
      try { const o = JSON.parse(v); if (now - o.t < 8000) others[q] = o; else if (now - o.t < 30 * 86400000) away[q] = { x: o.x, z: o.z, t: o.t }; } catch (e) {}
    }
    const out = { ver, others, away, gifts: pairs(gifts), sv: pairs(sv), pv: Number(pv) || 0, now };
    if (full) out.full = 1;
    else out.ops = (newOps || []).map(s => s.split(',').map(Number));
    try { out.car = carRaw ? JSON.parse(carRaw) : null; } catch (e) { out.car = null; }
    return res.status(200).json(out);
  } catch (e) {
    return res.status(500).json({ error: String(e.message || e) });
  }
};
