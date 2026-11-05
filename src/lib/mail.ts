/**
 * One SMTP sender for /api/order/. Reads the same SMTP_* variables the quote
 * endpoint uses, at request time, so nothing is inlined into a build artefact.
 * The From address is always ours; the buyer goes in Reply-To.
 */
import nodemailer from 'nodemailer';
import site from '../data/site.json';

const env = (k: string) => String((import.meta.env as Record<string, unknown>)[k] ?? process.env[k] ?? '').trim();

const config = () => {
  const port = Number(env('SMTP_PORT') || 587);
  return {
    host: env('SMTP_HOST'),
    port,
    secure: env('SMTP_SECURE') ? env('SMTP_SECURE') === 'true' : port === 465,
    user: env('SMTP_USER'),
    pass: env('SMTP_PASS').replace(/\s+/g, ''),
    fromName: env('SMTP_FROM_NAME') || site.name,
    fromEmail: env('QUOTE_FROM_EMAIL') || env('SMTP_FROM_EMAIL') || env('SMTP_USER') || site.email,
  };
};

export const smtpConfigured = () => {
  const smtp = config();
  return Boolean(smtp.host && smtp.user && smtp.pass);
};

let transport: nodemailer.Transporter | undefined;
const mailer = () => {
  const smtp = config();
  transport ||= nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    auth: { user: smtp.user, pass: smtp.pass },
  });
  return transport;
};

const oneLine = (value: string) => value.replace(/[\r\n]+/g, ' ').trim();

export type Mail = {
  to: string | string[];
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
  attachments?: Array<{ filename: string; content: Buffer; contentType?: string }>;
};

export async function sendMail(mail: Mail) {
  const smtp = config();
  const receipt = await mailer().sendMail({
    from: { name: smtp.fromName, address: smtp.fromEmail },
    to: mail.to,
    replyTo: mail.replyTo || undefined,
    subject: oneLine(mail.subject).slice(0, 180),
    text: mail.text,
    html: mail.html,
    attachments: mail.attachments,
  });
  return { accepted: receipt.accepted, rejected: receipt.rejected };
}
