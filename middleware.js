// Vakt foran hele ludvigr: uten gyldig innlogging sendes man til /login/.
// Innloggingen er en kake (lr_inn) med utløpstid og signatur. Koden ligger i Vercel som LUDVIGR_KODE.
export const config = {
  matcher: ['/((?!login|api/login|icons/|manifest\\.webmanifest|sw\\.js|favicon).*)']
};

const enc = new TextEncoder();

async function sign(text, secret) {
  const key = await crypto.subtle.importKey('raw', enc.encode('ludvigr:' + secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(text));
  return [...new Uint8Array(sig)].map(b => b.toString(16).padStart(2, '0')).join('');
}

async function loggedIn(req) {
  const kode = process.env.LUDVIGR_KODE;
  if (!kode) return true; // uten kode i Vercel er siden åpen, så den aldri låser seg helt
  const m = (req.headers.get('cookie') || '').match(/(?:^|;\s*)lr_inn=(\d+)\.([0-9a-f]{64})/);
  if (!m) return false;
  if (Number(m[1]) < Date.now()) return false;
  return (await sign(m[1], kode)) === m[2];
}

export default async function middleware(req) {
  if (await loggedIn(req)) return;
  const url = new URL(req.url);
  if (url.pathname.startsWith('/api/')) {
    return new Response(JSON.stringify({ error: 'ikke logget inn' }), { status: 401, headers: { 'Content-Type': 'application/json' } });
  }
  const neste = url.pathname + url.search;
  const to = new URL('/login/', url);
  if (neste !== '/') to.searchParams.set('neste', neste);
  return Response.redirect(to, 307);
}
