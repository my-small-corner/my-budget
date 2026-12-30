// POST /api/auth  { password }  ->  { token }
// Checks the password against the APP_PASSWORD environment variable on the
// server. The password itself is never stored in the page or returned.
const { makeToken, timingSafeEqualStr, cors } = require('./_auth');

module.exports = async function handler(req, res) {
  cors(req, res, 'POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const expected = process.env.APP_PASSWORD;
  if (!expected) return res.status(500).json({ error: 'APP_PASSWORD is not set in Vercel' });

  const password = req.body && typeof req.body.password === 'string' ? req.body.password : '';
  if (!password || !timingSafeEqualStr(password, expected)) {
    return res.status(401).json({ error: 'Wrong password' });
  }
  return res.status(200).json({ token: makeToken(expected) });
};
