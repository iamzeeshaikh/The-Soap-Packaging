import type { APIRoute } from 'astro';
import nodemailer from 'nodemailer';
import { createHash } from 'node:crypto';

export const prerender = false;

const MAX_FILE_BYTES = 10 * 1024 * 1024;

/**
 * Uploads are checked twice: the extension must be on the list, and the first
 * bytes of the file must actually match that extension. Extension-only checks
 * let a renamed script through; a signature check does not.
 *
 * `null` signatures mark formats that are plain text or have no stable magic
 * number (SVG, EPS, AI) — those are accepted on extension but never executed,
 * because they are only ever mailed as attachments and never written to the
 * public directory or served back.
 */
type Signature = { offset: number; bytes: number[] }[];
const FILE_TYPES: Record<string, { mime: string; magic: Signature[] | null }> = {
  jpg: { mime: 'image/jpeg', magic: [[{ offset: 0, bytes: [0xff, 0xd8, 0xff] }]] },
  jpeg: { mime: 'image/jpeg', magic: [[{ offset: 0, bytes: [0xff, 0xd8, 0xff] }]] },
  png: { mime: 'image/png', magic: [[{ offset: 0, bytes: [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] }]] },
  gif: { mime: 'image/gif', magic: [[{ offset: 0, bytes: [0x47, 0x49, 0x46, 0x38] }]] },
  // RIFF….WEBP — the container tag at byte 8 is what separates it from WAV/AVI.
  webp: {
    mime: 'image/webp',
    magic: [[{ offset: 0, bytes: [0x52, 0x49, 0x46, 0x46] }, { offset: 8, bytes: [0x57, 0x45, 0x42, 0x50] }]],
  },
  pdf: { mime: 'application/pdf', magic: [[{ offset: 0, bytes: [0x25, 0x50, 0x44, 0x46] }]] },
  zip: {
    mime: 'application/zip',
    magic: [
      [{ offset: 0, bytes: [0x50, 0x4b, 0x03, 0x04] }],
      [{ offset: 0, bytes: [0x50, 0x4b, 0x05, 0x06] }],
    ],
  },
  psd: { mime: 'image/vnd.adobe.photoshop', magic: [[{ offset: 0, bytes: [0x38, 0x42, 0x50, 0x53] }]] },
  // Modern .ai files are PDFs; older ones are PostScript.
  ai: {
    mime: 'application/postscript',
    magic: [
      [{ offset: 0, bytes: [0x25, 0x50, 0x44, 0x46] }],
      [{ offset: 0, bytes: [0x25, 0x21, 0x50, 0x53] }],
    ],
  },
  eps: { mime: 'application/postscript', magic: null },
  svg: { mime: 'image/svg+xml', magic: null },
};
const ALLOWED_EXT = Object.keys(FILE_TYPES);

const ALLOWED_ORIGINS = ['https://thesoappackaging.com', 'https://www.thesoappackaging.com'];

// Per-instance rate limit: 5 submissions per IP per 10 minutes.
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

// Duplicate guard: the same person sending the same request twice inside two
// minutes (double-tap, back button, retry) produces one lead, not two.
const recent = new Map<string, number>();
function isDuplicate(fingerprint: string): boolean {
  const now = Date.now();
  for (const [k, t] of recent) if (now - t > 5 * 60 * 1000) recent.delete(k);
  const seen = recent.get(fingerprint);
  recent.set(fingerprint, now);
  return Boolean(seen && now - seen < 2 * 60 * 1000);
}

function bad(status: number, error: string) {
  return new Response(JSON.stringify({ ok: false, error }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

/**
 * Strips control characters — how header injection is attempted in a field
 * that ends up in a Subject or Reply-To — then collapses whitespace and truncates.
 */
function clean(v: FormDataEntryValue | null, max = 300): string {
  if (typeof v !== 'string') return '';
  // eslint-disable-next-line no-control-regex
  return v.replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
}

/** Escapes a value before it is placed inside the HTML confirmation email. */
function esc(s: string): string {
  return s.replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string,
  );
}

export const POST: APIRoute = async ({ request, clientAddress, url }) => {
  // Origin validation. Astro's own checkOrigin compares against the internal
  // deployment host behind Vercel's proxy and rejects real submissions, so the
  // check is done here against the host the visitor actually used.
  const origin = request.headers.get('origin') ?? '';
  const forwardedHost =
    request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? url.host;
  const allowed = new Set([...ALLOWED_ORIGINS, `https://${forwardedHost}`, `${url.protocol}//${url.host}`]);
  if (!origin || !allowed.has(origin)) return bad(403, 'Invalid request origin.');

  let ip = 'unknown';
  try {
    ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || clientAddress || 'unknown';
  } catch {
    /* clientAddress can throw in some runtimes */
  }
  if (rateLimited(ip)) {
    return bad(429, 'Too many requests from this connection. Please wait a few minutes and try again.');
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return bad(400, 'Invalid form submission.');
  }

  // Honeypot. Answering 200 means a bot learns nothing; no mail is sent.
  if (clean(form.get('company_website'))) {
    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const name = clean(form.get('name'), 100);
  const email = clean(form.get('email'), 150);
  const phone = clean(form.get('phone'), 30);
  const message =
    typeof form.get('message') === 'string' ? (form.get('message') as string).trim().slice(0, 5000) : '';
  const formType = clean(form.get('form_type'), 40) || 'quote';
  const sourcePage = clean(form.get('source_page'), 300);
  const productName = clean(form.get('product_name'), 150);

  if (!name || name.length < 2) return bad(422, 'Please enter your name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return bad(422, 'Please enter a valid email address.');
  if (!phone || phone.replace(/\D/g, '').length < 7) return bad(422, 'Please enter a phone number we can reach you on.');

  if (isDuplicate(createHash('sha256').update(`${email}|${message}|${sourcePage}`).digest('hex'))) {
    // Treat as success: the first submission was already delivered.
    return new Response(JSON.stringify({ ok: true, duplicate: true }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // --- optional artwork upload ---------------------------------------------
  let attachment: { filename: string; content: Buffer; contentType: string } | null = null;
  const file = form.get('artwork');
  if (file && file instanceof File && file.size > 0) {
    if (file.size > MAX_FILE_BYTES) return bad(422, 'The attached file is larger than 10 MB.');

    const ext = (file.name.split('.').pop() ?? '').toLowerCase();
    const spec = FILE_TYPES[ext];
    if (!spec) {
      return bad(422, `Files ending ".${ext}" are not accepted. Allowed: ${ALLOWED_EXT.join(', ')}.`);
    }

    const buf = Buffer.from(await file.arrayBuffer());
    const matchesSignature = (sig: Signature) =>
      sig.every((part) => part.bytes.every((byte, i) => buf[part.offset + i] === byte));
    if (spec.magic && !spec.magic.some(matchesSignature)) {
      return bad(422, `That file does not look like a valid .${ext} file. Please re-export it and try again.`);
    }

    // Rebuild the filename from scratch rather than sanitising the original:
    // path segments, null bytes and double extensions cannot survive this.
    const base =
      (file.name.split(/[\\/]/).pop() ?? 'artwork')
        .replace(/\.[^.]*$/, '')
        .replace(/[^a-zA-Z0-9._-]+/g, '_')
        .replace(/^[._-]+/, '')
        .slice(0, 80) || 'artwork';
    attachment = { filename: `${base}.${ext}`, content: buf, contentType: spec.mime };
  }

  // --- SMTP ----------------------------------------------------------------
  const env = (k: string) => import.meta.env[k] ?? process.env[k];
  const host = env('SMTP_HOST');
  const user = env('SMTP_USER');
  const pass = env('SMTP_PASS');
  const port = Number(env('SMTP_PORT') ?? 587);
  const secure = String(env('SMTP_SECURE') ?? 'false') === 'true';
  const toEmail = env('QUOTE_TO_EMAIL') ?? env('SMTP_TO') ?? 'info@thesoappackaging.com';
  const fromEmail = env('QUOTE_FROM_EMAIL') ?? env('SMTP_FROM_EMAIL') ?? user;
  const fromName = env('SMTP_FROM_NAME') ?? 'The Soap Packaging';

  if (!host || !user || !pass) {
    console.error('quote endpoint: SMTP env vars missing');
    return bad(
      503,
      'The quote form is temporarily unavailable. Please email info@thesoappackaging.com or call 503-358-0443.',
    );
  }

  // Checkbox groups arrive as repeated keys.
  const addons = form.getAll('finishes').filter((v): v is string => typeof v === 'string').join(', ');

  const size = [clean(form.get('length'), 12), clean(form.get('width'), 12), clean(form.get('depth'), 12)]
    .filter(Boolean)
    .join(' × ');

  const fields: Record<string, string> = {
    'Form': formType,
    'Product': productName || clean(form.get('product'), 150),
    'Name': name,
    'Company': clean(form.get('company'), 120),
    'Email': email,
    'Phone': phone,
    'Size': size,
    'Unit': size ? clean(form.get('unit'), 16) : '',
    'Quantity': clean(form.get('quantity'), 40),
    'Material': clean(form.get('material'), 60),
    'Printing': clean(form.get('printing'), 60),
    'Finish': clean(form.get('coating'), 60),
    'Add-ons': addons.slice(0, 200),
    'Needed by': clean(form.get('timeframe'), 40),
    'Delivery ZIP': clean(form.get('zip'), 12),
    'Artwork attached': attachment ? attachment.filename : 'no',
    'Submitted from': sourcePage,
    'Lead context': clean(form.get('lead_context'), 600),
    'Submitted at (UTC)': new Date().toISOString(),
    'IP': ip,
  };

  const lines = Object.entries(fields)
    .filter(([, v]) => v)
    .map(([k, v]) => `${k}: ${v}`);
  if (message) lines.push('', 'Message:', message);

  const transporter = nodemailer.createTransport({ host, port, secure, auth: { user, pass } });

  try {
    // The business notification carries the artwork and every field.
    await transporter.sendMail({
      from: { name: fromName, address: fromEmail ?? user },
      to: toEmail,
      replyTo: { name, address: email },
      subject: productName
        ? `Quote request — ${productName} — ${name}`
        : `Quote request — ${name}${fields.Company ? ` (${fields.Company})` : ''}`,
      text: lines.join('\n'),
      attachments: attachment ? [attachment] : [],
    });
  } catch (err) {
    console.error('quote endpoint: sendMail failed', err);
    return bad(
      502,
      'Your request could not be delivered. Please email info@thesoappackaging.com or call 503-358-0443.',
    );
  }

  // The customer confirmation is sent after the lead is safely delivered, and a
  // failure here is logged but never fails the request — the lead is what
  // matters, and the visitor has already been told it went through.
  try {
    const summary = Object.entries(fields)
      .filter(([k, v]) => v && !['IP', 'Lead context', 'Submitted at (UTC)', 'Form', 'Submitted from'].includes(k))
      .map(([k, v]) => `<tr><th align="left" style="padding:4px 12px 4px 0;font-weight:600;">${esc(k)}</th><td style="padding:4px 0;">${esc(v)}</td></tr>`)
      .join('');

    await transporter.sendMail({
      from: { name: fromName, address: fromEmail ?? user },
      to: email,
      // SMTP_TO is a comma-separated list, so a customer's reply reaches every
      // lead inbox. The signature below shows the public address instead.
      replyTo: toEmail,
      subject: 'We have your soap packaging request',
      text:
        `Hi ${name},\n\n` +
        `Thanks for your request — it has reached our quoting team and someone will come back to you with pricing and options.\n\n` +
        `Here is what you sent:\n\n${lines.filter((l) => !/^(IP|Lead context|Form|Submitted from|Submitted at)/.test(l)).join('\n')}\n\n` +
        `If anything above is wrong, just reply to this email.\n\n` +
        `The Soap Packaging\ninfo@thesoappackaging.com · 503-358-0443\nhttps://thesoappackaging.com/`,
      html:
        `<div style="font-family:-apple-system,Segoe UI,Arial,sans-serif;color:#2a2724;line-height:1.6;">` +
        `<p>Hi ${esc(name)},</p>` +
        `<p>Thanks for your request — it has reached our quoting team and someone will come back to you with pricing and options.</p>` +
        `<p style="font-weight:600;margin-bottom:6px;">What you sent</p>` +
        `<table style="border-collapse:collapse;font-size:14px;">${summary}</table>` +
        (message ? `<p style="font-weight:600;margin-bottom:6px;">Your message</p><p>${esc(message).replace(/\n/g, '<br>')}</p>` : '') +
        `<p>If anything above is wrong, just reply to this email.</p>` +
        `<p style="color:#5e5851;font-size:13px;">The Soap Packaging<br>` +
        `<a href="mailto:info@thesoappackaging.com">info@thesoappackaging.com</a> · 503-358-0443<br>` +
        `<a href="https://thesoappackaging.com/">thesoappackaging.com</a></p></div>`,
    });
  } catch (err) {
    console.error('quote endpoint: confirmation email failed (lead was delivered)', err);
  }

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
};

export const GET: APIRoute = async () => bad(405, 'Method not allowed.');
