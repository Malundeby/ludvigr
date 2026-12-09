// Innlogging for ludvigr.
// POST /api/login { kode }  -> { ok } og kaka lr_inn, som varer i 7 dager
//                           -> 401 { feil, igjen }  feil kode (igjen = forsøk før stenging)
//                           -> 429 { stengt }        for mange feil, stengt i så mange sekunder
// GET  /api/login?ut=1      -> logger ut og sender til /login/
// GET  /api/login?utlop=1   -> { utlop } når innloggingen går ut (0 hvis ikke logget inn). Brukes for spill uten nett.
// Feiltelling per IP i Redis (lr:login:feil:<ip>): 5 feil gir 15 minutter stengt.
const crypto = require('crypto');

const envFind = re => { for (const k of Object.keys(process.env)) if (re.test(k) && !/READ_ONLY/.test(k) && process.env[k]) return process.env[k]; return null; };
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || envFind(/REST_API_URL$|REDIS_REST_URL$/);
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || envFind(/REST_API_TOKEN$|REDIS_REST_TOKEN$/);
const MAKS = 5;
const STENGT = 15 * 60;

async function redis(cmd) {
  if (!URL_ || !TOKEN) return null;
  try {
    const r = await fetch(URL_, {
      method: 'POST',
      headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(cmd)
    });
    const j = await r.json();
    return j.error ? null : j.result;
  } catch (e) { return null; }
}

const VARER = 7 * 24 * 3600 * 1000; // innloggingen varer i 7 dager

const sign = (text, secret) => crypto.createHmac('sha256', 'ludvigr:' + secret).update(text).digest('hex');

function lik(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const url = new URL(req.url, 'https://x');

  if (req.method === 'GET' && url.searchParams.get('ut')) {
    res.setHeader('Set-Cookie', 'lr_inn=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0');
    res.statusCode = 302;
    res.setHeader('Location', '/login/');
    return res.end();
  }
  if (req.method === 'GET' && url.searchParams.get('utlop')) {
    const kode = process.env.LUDVIGR_KODE;
    const m = String(req.headers.cookie || '').match(/(?:^|;\s*)lr_inn=(\d+)\.([0-9a-f]{64})/);
    const exp = kode && m && Number(m[1]) > Date.now() && lik(sign(m[1], kode), m[2]) ? Number(m[1]) : 0;
    return res.status(200).json({ utlop: kode ? exp : Date.now() + VARER });
  }
  if (req.method !== 'POST') return res.status(405).json({ error: 'bruk POST' });

  const kode = process.env.LUDVIGR_KODE;
  if (!kode) return res.status(500).json({ error: 'LUDVIGR_KODE mangler i Vercel' });

  const ip = String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || 'ukjent').split(',')[0].trim();
  const nokkel = 'lr:login:feil:' + ip;
  const feil = Number(await redis(['GET', nokkel])) || 0;
  if (feil >= MAKS) {
    const ttl = Number(await redis(['TTL', nokkel])) || STENGT;
    return res.status(429).json({ stengt: ttl > 0 ? ttl : STENGT });
  }

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch (e) { body = {}; } }
  const forsok = String((body && body.kode) || '');

  if (!lik(forsok, kode)) {
    const n = Number(await redis(['INCR', nokkel])) || feil + 1;
    if (n === 1 || n >= MAKS) await redis(['EXPIRE', nokkel, STENGT]);
    if (n >= MAKS) return res.status(429).json({ stengt: STENGT });
    return res.status(401).json({ feil: true, igjen: MAKS - n });
  }

  await redis(['DEL', nokkel]);
  const exp = Date.now() + VARER;
  const verdi = exp + '.' + sign(String(exp), kode);
  res.setHeader('Set-Cookie', `lr_inn=${verdi}; Path=/; HttpOnly; Secure; SameSite=Lax; Expires=${new Date(exp).toUTCString()}`);
  return res.status(200).json({ ok: true, utlop: exp });
};
