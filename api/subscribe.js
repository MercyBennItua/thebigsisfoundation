// Vercel serverless function: saves newsletter sign-ups to Redis (Upstash, via the Vercel Marketplace).
// Env vars are added automatically when the Redis store is connected to this project.
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;

async function redis(cmd) {
  const r = await fetch(URL_, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmd)
  });
  if (!r.ok) throw new Error(`Redis ${r.status}`);
  return r.json();
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  let body = req.body || {};
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = {}; } }

  // Honeypot: bots fill the hidden "company" field; pretend success.
  if (body.company) return res.status(200).json({ ok: true });

  const email = String(body.email || '').trim().toLowerCase();
  if (!EMAIL_RE.test(email) || email.length > 254) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  if (!URL_ || !TOKEN) {
    console.error('Newsletter storage is not configured (missing Redis env vars).');
    return res.status(500).json({ error: 'Sign-ups are not set up yet.' });
  }

  try {
    const record = JSON.stringify({ email, subscribedAt: new Date().toISOString(), source: 'website-footer' });
    // HSETNX keeps the first sign-up date if someone subscribes twice.
    await redis(['HSETNX', 'newsletter:subscribers', email, record]);
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Subscribe failed:', err);
    return res.status(500).json({ error: 'Could not save your sign-up. Please try again.' });
  }
};
