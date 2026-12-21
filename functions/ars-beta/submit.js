const devices = new Set(['iPhone', 'iPad', 'Android phone', 'Android tablet', 'Other']);
const systems = new Set(['iOS', 'iPadOS', 'Android', 'Other / unsure']);
const recipient = 'hello@syphotron.com';
const success = 'Thanks for volunteering. We’ll email you with beta testing details.';

function reply(request, status, message) {
  const headers = {
    'Cache-Control': 'no-store',
    'X-Robots-Tag': 'noindex, nofollow',
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; style-src 'self'; frame-ancestors 'none'; base-uri 'none'",
  };
  if (request.headers.get('Accept')?.includes('application/json')) {
    return Response.json({ message }, { status, headers });
  }
  headers['Content-Type'] = 'text/html; charset=utf-8';
  return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>ARS Beta Signup</title><link rel="stylesheet" href="/ars-beta/signup.css"><main><h1>ARS App Beta Signup</h1><p>${message}</p><p><a href="/ars-beta/">Back to signup</a></p></main></html>`, { status, headers });
}

async function readForm(request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let size = 0;
  let body = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return new URLSearchParams(body + decoder.decode());
    size += value.length;
    if (size > 4096) {
      await reader.cancel();
      return null;
    }
    body += decoder.decode(value, { stream: true });
  }
}

export async function onRequestPost({ request, env }) {
  if (request.headers.get('Origin') !== new URL(request.url).origin ||
      !request.headers.get('Content-Type')?.toLowerCase().startsWith('application/x-www-form-urlencoded')) {
    return reply(request, 403, 'Please submit from the beta signup page.');
  }
  const form = await readForm(request);
  if (!form) return reply(request, 400, 'Please check your details and try again.');
  if (form.get('website')) return reply(request, 200, success);

  const name = form.get('name')?.trim();
  const email = form.get('email')?.trim();
  const device = form.get('device');
  const os = form.get('os');
  const model = form.get('model')?.trim() ?? '';
  if (!name || name.length > 100 || /[\r\n]/.test(name) || !email ||
      email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      !devices.has(device) || !systems.has(os)) {
    return reply(request, 400, 'Please enter your name, a valid Apple Account or Google Play email, your test device, and its operating system.');
  }

  if (model.length > 100 || /[\r\n]/.test(model)) {
    return reply(request, 400, 'Please enter the device model on one line (100 characters maximum).');
  }

  const unavailable = 'Signup is temporarily unavailable. Please try again later.';
  if (!env.RESEND_API_KEY || !env.BETA_FROM_EMAIL) return reply(request, 503, unavailable);
  try {
    const sent = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.BETA_FROM_EMAIL,
        to: [recipient],
        subject: 'ARS app beta signup',
        text: `Name: ${name}\nApp store account email: ${email}\nDevice: ${device}\nDevice model: ${model || 'Not provided'}\nOS: ${os}`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!sent.ok) return reply(request, 502, unavailable);
  } catch {
    return reply(request, 502, unavailable);
  }
  return reply(request, 200, success);
}
