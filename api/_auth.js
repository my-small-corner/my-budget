// Shared authentication for the budget API functions.
//
// The site password lives only in the APP_PASSWORD environment variable
// (Vercel > Settings > Environment Variables). It is never sent to the
// browser and never appears in index.html.
//
// Login (api/auth.js) checks the password on the server and returns a
// signed token. Every other API function requires that token in an
// "Authorization: Bearer <token>" header. Changing APP_PASSWORD in Vercel
// immediately invalidates every existing token, because the token is signed
// with the password itself.
const crypto = require('crypto');

const TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

function timingSafeEqualStr(a, b) {
  const ba = Buffer.from(String(a));
  const bb = Buffer.from(String(b));
  if (ba.length !== bb.length) return false;
  return crypto.timingSafeEqual(ba, bb);
}

function sign(expiresAt, password) {
  return crypto.createHmac('sha256', password).update(String(expiresAt)).digest('base64url');
}

function makeToken(password) {
  const expiresAt = Date.now() + TOKEN_TTL_MS;
  return expiresAt + '.' + sign(expiresAt, password);
}

function verifyToken(token, password) {
  if (!token || !password) return false;
  const dot = token.indexOf('.');
  if (dot === -1) return false;
  const expiresAt = Number(token.slice(0, dot));
  if (!isFinite(expiresAt) || expiresAt < Date.now()) return false;
  return timingSafeEqualStr(token.slice(dot + 1), sign(expiresAt, password));
}

// Returns true when the request may proceed. When it returns false, the
// response has already been sent (401, or 500 if the server is not set up).
function requireAuth(req, res) {
  const password = process.env.APP_PASSWORD;
  if (!password) {
    res.status(500).json({ error: 'APP_PASSWORD is not set in Vercel' });
    return false;
  }
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : '';
  if (!verifyToken(token, password)) {
    res.status(401).json({ error: 'Not logged in' });
    return false;
  }
  return true;
}

// Same-origin only: the app is served from the same Vercel deployment, so
// no cross-origin access is needed at all.
function cors(req, res, methods) {
  const origin = req.headers.origin;
  const host = req.headers.host;
  if (origin && host) {
    try {
      if (new URL(origin).host === host) {
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
      }
    } catch (e) { /* ignore malformed Origin */ }
  }
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', methods);
}

module.exports = { makeToken, verifyToken, timingSafeEqualStr, requireAuth, cors };
