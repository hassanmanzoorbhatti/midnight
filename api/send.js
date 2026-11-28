// Vercel serverless function: receives form posts and sends emails with Resend.
// Needs env vars: RESEND_API_KEY, SITE_OWNER_EMAIL, RESEND_FROM (optional)
const esc = (s) =>
  String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .slice(0, 4000);
const clean = (s, n = 500) => String(s == null ? '' : s).trim().slice(0, n);
const emailOk = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) && s.length <= 254;

// very small in-memory rate limit (best effort per warm instance)
const hits = new Map();
function limited(ip) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 10 * 60 * 1000);
  arr.push(now);
  hits.set(ip, arr);
  return arr.length > 8;
}

async function sendMail(payload) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!r.ok) {
    const t = await r.text().catch(() => '');
    throw new Error('Resend error ' + r.status + ' ' + t.slice(0, 200));
  }
}

const rows = (obj) =>
  Object.entries(obj)
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;font-weight:bold;vertical-align:top">${esc(k)}</td><td>${esc(v).replace(/\n/g, '<br>')}</td></tr>`)
    .join('');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (limited(ip)) return res.status(429).json({ error: 'Too many requests' });

  const key = process.env.RESEND_API_KEY;
  const owner = process.env.SITE_OWNER_EMAIL;
  if (!key || !owner) return res.status(500).json({ error: 'Email is not configured yet' });
  const from = process.env.RESEND_FROM || 'Midnight Gray Wholesale <onboarding@resend.dev>';

  let b = req.body;
  if (typeof b === 'string') {
    try { b = JSON.parse(b); } catch (e) { b = {}; }
  }
  b = b || {};
  if (b.website) return res.status(200).json({ message: 'Thank you.' }); // honeypot

  const type = clean(b.type, 20);
  try {
    if (type === 'newsletter') {
      const email = clean(b.email, 254);
      if (!emailOk(email)) return res.status(400).json({ error: 'Please enter a valid email address' });
      await sendMail({ from, to: [owner], subject: 'New newsletter signup', html: `<table>${rows({ Email: email })}</table>` });
      return res.status(200).json({ message: 'Thank you. You are signed up.' });
    }

    if (type === 'contact' || type === 'trade') {
      const d = {
        Name: clean(type === 'trade' ? b.contact_name : b.name, 120),
        Email: clean(b.email, 254),
        Phone: clean(b.phone, 40),
      };
      if (type === 'trade') {
        d['Business name'] = clean(b.business_name, 160);
        d['Business type'] = clean(b.business_type, 80);
        d['VAT number'] = clean(b.vat_number, 40);
      }
      d.Message = clean(b.message, 3000);
      if (!d.Name || !emailOk(d.Email)) return res.status(400).json({ error: 'Please enter your name and a valid email' });
      if (type === 'trade' && !d['Business name']) return res.status(400).json({ error: 'Please enter your business name' });
      if (!b.consent) return res.status(400).json({ error: 'Please tick the consent box' });

      const subject = type === 'trade' ? 'New trade account application: ' + d['Business name'] : 'New website enquiry from ' + d.Name;
      await sendMail({ from, to: [owner], reply_to: d.Email, subject, html: `<h2>${esc(subject)}</h2><table>${rows(d)}</table>` });

      // auto-reply (failure here should not fail the form)
      try {
        await sendMail({
          from,
          to: [d.Email],
          subject: type === 'trade' ? 'We have received your trade account application' : 'We have received your message',
          html: `<p>Hello ${esc(d.Name)},</p><p>Thank you for contacting Midnight Gray Wholesale. We have received your ${type === 'trade' ? 'trade account application' : 'message'} and our team will be in touch soon.</p><p>Midnight Gray Wholesale<br>97 Park Lane, Oldbury, B69 4LP<br>0121 515 0212</p>`,
        });
      } catch (e) { /* ignore */ }

      return res.status(200).json({
        message: type === 'trade' ? 'Thank you. Your application has been received and our team will be in touch.' : 'Thank you. Your message has been sent.',
      });
    }
    return res.status(400).json({ error: 'Unknown form' });
  } catch (e) {
    console.error('send failed', e.message);
    return res.status(502).json({ error: 'We could not send your message' });
  }
};
