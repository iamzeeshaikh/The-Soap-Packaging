import type { APIRoute } from 'astro';
import nodemailer from 'nodemailer';

export const prerender = false;

const MAX_FILE_BYTES = 10 * 1024 * 1024;
const ALLOWED_EXT = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'pdf', 'ai', 'psd', 'eps', 'svg', 'zip'];
const ALLOWED_ORIGINS = [
  'https://thesoappackaging.com',
  'https://www.thesoappackaging.com',
];

// Simple per-instance rate limit: max 5 submissions per IP per 10 minutes.
const hits = new Map<string, number[]>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const arr = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
  if (arr.length >= 5) return true;
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return false;
}

function bad(status: number, error: string) {
  return new Response(JSON.stringify({ ok: false, error }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function clean(v: FormDataEntryValue | null, max = 300): string {
  if (typeof v !== 'string') return '';
  return v.replace(/[\r\n\t]+/g, ' ').trim().slice(0, max);
}

export const POST: APIRoute = async ({ request, clientAddress, url }) => {
  // Origin validation: allow production domains + the host the visitor actually
  // used (x-forwarded-host — covers *.vercel.app preview/production URLs).
  const origin = request.headers.get('origin') ?? '';
  const forwardedHost = request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? url.host;
  const allowed = new Set([...ALLOWED_ORIGINS, `https://${forwardedHost}`, `${url.protocol}//${url.host}`]);
  if (!origin || !allowed.has(origin)) {
    return bad(403, 'Invalid request origin.');
  }

  let ip = 'unknown';
  try {
    ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || clientAddress || 'unknown';
  } catch {
    /* clientAddress can throw in some runtimes */
  }
  if (rateLimited(ip)) {
    return bad(429, 'Too many requests. Please wait a few minutes and try again.');
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return bad(400, 'Invalid form submission.');
  }

  // Honeypot: real users never fill this hidden field.
  if (clean(form.get('company_website'))) {
    // Pretend success so bots learn nothing (no email is sent).
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }

  const name = clean(form.get('name'), 100);
  const email = clean(form.get('email'), 150);
  const phone = clean(form.get('phone'), 30);
  const message = typeof form.get('message') === 'string' ? (form.get('message') as string).trim().slice(0, 5000) : '';
  const formType = clean(form.get('form_type'), 40) || 'quote';
  const sourcePage = clean(form.get('source_page'), 300);
  const productName = clean(form.get('product_name'), 150);

  if (!name || name.length < 2) return bad(422, 'Please enter your name.');
  if (formType !== 'consultation' && (!phone || phone.length < 5)) return bad(422, 'Please enter your phone number.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return bad(422, 'Please enter a valid email address.');

  // Optional artwork upload
  let attachment: { filename: string; content: Buffer } | null = null;
  const file = form.get('artwork');
  if (file && file instanceof File && file.size > 0) {
    if (file.size > MAX_FILE_BYTES) return bad(422, 'The attached file is larger than 10 MB.');
    const ext = (file.name.split('.').pop() ?? '').toLowerCase();
    if (!ALLOWED_EXT.includes(ext)) {
      return bad(422, `File type ".${ext}" is not allowed. Allowed: ${ALLOWED_EXT.join(', ')}.`);
    }
    // Safe filename: strip paths and unusual characters, keep the validated extension.
    const base = (file.name.split(/[\\/]/).pop() ?? 'artwork')
      .replace(/\.[^.]*$/, '')
      .replace(/[^a-zA-Z0-9._-]+/g, '_')
      .slice(0, 80) || 'artwork';
    attachment = { filename: `${base}.${ext}`, content: Buffer.from(await file.arrayBuffer()) };
  }

  const host = import.meta.env.SMTP_HOST ?? process.env.SMTP_HOST;
  const user = import.meta.env.SMTP_USER ?? process.env.SMTP_USER;
  const pass = import.meta.env.SMTP_PASS ?? process.env.SMTP_PASS;
  const port = Number(import.meta.env.SMTP_PORT ?? process.env.SMTP_PORT ?? 587);
  const secure = String(import.meta.env.SMTP_SECURE ?? process.env.SMTP_SECURE ?? 'false') === 'true';
  const toEmail =
    import.meta.env.QUOTE_TO_EMAIL ?? process.env.QUOTE_TO_EMAIL ??
    import.meta.env.SMTP_TO ?? process.env.SMTP_TO ?? 'info@thesoappackaging.com';
  const fromEmail =
    import.meta.env.QUOTE_FROM_EMAIL ?? process.env.QUOTE_FROM_EMAIL ??
    import.meta.env.SMTP_FROM_EMAIL ?? process.env.SMTP_FROM_EMAIL ?? user;
  const fromName = import.meta.env.SMTP_FROM_NAME ?? process.env.SMTP_FROM_NAME ?? 'The Soap Packaging';

  if (!host || !user || !pass) {
    console.error('quote endpoint: SMTP env vars missing');
    return bad(503, 'The quote form is temporarily unavailable. Please email info@thesoappackaging.com or call 503-358-0443.');
  }

  const fields: Record<string, string> = {
    'Form': formType,
    'Product': productName,
    'Name': name,
    'Email': email,
    'Phone': phone,
    'Material': clean(form.get('material'), 60),
    'Printing': clean(form.get('printing'), 60),
    'Card thickness': clean(form.get('thickness'), 60),
    'Coating / lamination': clean(form.get('coating'), 60),
    'Extra finishes': clean(form.get('finishes'), 60),
    'Size': [clean(form.get('length'), 12), clean(form.get('width'), 12), clean(form.get('depth'), 12)]
      .filter(Boolean)
      .join(' × '),
    'Unit': clean(form.get('unit'), 10),
    'Quantity range': clean(form.get('quantity'), 40),
    'Time frame': clean(form.get('timeframe'), 40),
    'Submitted from': sourcePage,
    'Submitted at (UTC)': new Date().toISOString(),
    'IP': ip,
  };
  const lines = Object.entries(fields)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`);
  if (message) lines.push('', 'Message:', message);

  const transporter = nodemailer.createTransport({ host, port, secure, auth: { user, pass } });

  try {
    await transporter.sendMail({
      from: { name: fromName, address: fromEmail ?? user },
      to: toEmail,
      replyTo: { name, address: email },
      subject: productName
        ? `Quote request — ${productName} — ${name}`
        : `${formType === 'consultation' ? 'Consultation' : 'Quote'} request — ${name}`,
      text: lines.join('\n'),
      attachments: attachment ? [attachment] : [],
    });
  } catch (err) {
    console.error('quote endpoint: sendMail failed', err);
    return bad(502, 'Your request could not be delivered. Please email info@thesoappackaging.com or call 503-358-0443.');
  }

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};

export const GET: APIRoute = async () => bad(405, 'Method not allowed.');
