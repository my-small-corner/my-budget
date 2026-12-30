const { requireAuth, cors } = require('./_auth');

module.exports = async function handler(req, res) {
  cors(req, res, 'POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  if (!requireAuth(req, res)) return;

  try {
    const { messages, context } = req.body || {};
    if (!Array.isArray(messages) || messages.length === 0 || messages.length > 50 ||
        typeof context !== 'string' || context.length > 30000 ||
        JSON.stringify(messages).length > 60000) {
      return res.status(400).json({ error: 'Invalid request' });
    }
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-20250514',
        max_tokens: 1000,
        system: context,
        messages,
      }),
    });
    const data = await response.json();
    const text = data.content?.[0]?.text || "Sorry, couldn't get a response.";
    return res.status(200).json({ text });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: err.message });
  }
}
