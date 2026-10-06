// Post-build validation: URL parity, metadata, links, images, schema, security.
// Run after `npm run build`. Exits non-zero on any failure.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, '.vercel', 'output', 'static');
const BASELINE = path.join(ROOT, '..', 'reports', 'OLD_URL_INVENTORY.csv');

const errors = [];
const warnings = [];
const info = [];

// Live URLs expected to exist in the new build (thank-you exists but is noindex).
const csv = await fs.readFile(BASELINE, 'utf8');
const oldUrls = csv
  .split('\n')
  .slice(1)
  .map((l) => l.split(',')[0])
  .filter((u) => u && u.startsWith('http'))
  .map((u) => new URL(u).pathname);
if (!oldUrls.includes('/refund_returns/')) oldUrls.push('/refund_returns/');

async function exists(p) {
  try { await fs.access(p); return true; } catch { return false; }
}

function outPath(urlPath) {
  return path.join(OUT, urlPath.replace(/\/$/, ''), 'index.html');
}

// ---- 1. URL parity + trailing slashes
for (const u of oldUrls) {
  if (!u.endsWith('/')) errors.push(`baseline URL missing trailing slash?: ${u}`);
  if (!(await exists(outPath(u)))) errors.push(`URL PARITY: missing page for ${u}`);
}
info.push(`URL parity: ${oldUrls.length} baseline URLs checked`);

// ---- collect all built pages
async function* walk(dir) {
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else yield p;
  }
}
const pages = [];
for await (const f of walk(OUT)) {
  if (f.endsWith('index.html') || f.endsWith('404.html')) pages.push(f);
}
info.push(`built pages: ${pages.length}`);

// ---- 2. per-page checks
const titles = new Map();
const descs = new Map();
const allInternalLinks = new Map(); // page -> hrefs
for (const f of pages) {
  const html = await fs.readFile(f, 'utf8');
  const rel = '/' + path.relative(OUT, path.dirname(f)).replace(/\\/g, '/').replace(/^\.$/, '') ;
  const urlPath = f.endsWith('404.html') ? '/404.html' : (rel === '/' ? '/' : rel + '/');

  const title = (html.match(/<title>(.*?)<\/title>/s) ?? [])[1]?.trim();
  const desc = (html.match(/<meta name="description" content="([^"]*)"/) ?? [])[1];
  const canonical = (html.match(/<link rel="canonical" href="([^"]*)"/) ?? [])[1];
  const robots = (html.match(/<meta name="robots" content="([^"]*)"/) ?? [])[1] ?? '';
  const h1s = html.match(/<h1[\s>]/g) ?? [];

  if (!title) errors.push(`${urlPath}: missing <title>`);
  if (!desc) errors.push(`${urlPath}: missing meta description`);
  if (h1s.length !== 1) errors.push(`${urlPath}: has ${h1s.length} h1 elements`);
  if (urlPath !== '/404.html') {
    const expectedCanonical = `https://thesoappackaging.com${urlPath}`;
    if (canonical !== expectedCanonical) errors.push(`${urlPath}: canonical is ${canonical}, expected ${expectedCanonical}`);
  }
  const noindex = robots.includes('noindex');
  if ((urlPath === '/thank-you/' || urlPath === '/404.html') !== noindex) {
    errors.push(`${urlPath}: unexpected robots "${robots}"`);
  }
  if (title && !noindex) {
    if (titles.has(title)) errors.push(`duplicate title "${title}" on ${urlPath} and ${titles.get(title)}`);
    titles.set(title, urlPath);
  }
  if (desc && !noindex) {
    if (descs.has(desc)) errors.push(`duplicate description on ${urlPath} and ${descs.get(desc)}`);
    descs.set(desc, urlPath);
  }

  // internal links (self-link rule applies to the content area only —
  // header/footer/breadcrumb menus legitimately contain the current page, as on the live site)
  const mainHtml = (html.match(/<main[\s>].*?<\/main>/s) ?? [html])[0].replace(/<nav[\s>].*?<\/nav>/gs, '');
  const contentLinks = new Set([...mainHtml.matchAll(/<a[^>]+href="([^"]+)"/g)].map((m) => m[1]));
  const hrefs = [...html.matchAll(/<a[^>]+href="([^"]+)"/g)].map((m) => m[1]);
  const internal = hrefs.filter((h) => h.startsWith('/') && !h.startsWith('//'));
  allInternalLinks.set(urlPath, internal);
  for (const h of internal) {
    const clean = h.split('#')[0].split('?')[0];
    if (!clean) continue;
    if (clean === urlPath && contentLinks.has(h)) errors.push(`${urlPath}: self-link in content`);
    if (/^\/(wp-content|wp-admin|wp-json)\//.test(clean)) errors.push(`${urlPath}: WordPress path leak ${clean}`);
    if (clean.startsWith('/images/') || clean.includes('.')) {
      if (!(await exists(path.join(OUT, clean)))) errors.push(`${urlPath}: broken asset link ${clean}`);
      continue;
    }
    if (!clean.endsWith('/')) { errors.push(`${urlPath}: internal link missing trailing slash: ${clean}`); continue; }
    if (!(await exists(outPath(clean)))) errors.push(`${urlPath}: broken internal link ${clean}`);
  }

  // images exist + have alt attribute + dimensions
  for (const m of html.matchAll(/<img([^>]*)>/g)) {
    const attrs = m[1];
    const src = (attrs.match(/src="([^"]+)"/) ?? [])[1];
    if (src?.startsWith('/') && !(await exists(path.join(OUT, src)))) errors.push(`${urlPath}: missing image ${src}`);
    if (!/alt=/.test(attrs)) errors.push(`${urlPath}: img without alt (${src})`);
    if (!/width=/.test(attrs) || !/height=/.test(attrs)) warnings.push(`${urlPath}: img without dimensions (${src})`);
    if (/src="https?:\/\/(?:www\.)?thesoappackaging\.com/.test(`src="${src}"`)) errors.push(`${urlPath}: hotlinked WP image ${src}`);
  }

  // JSON-LD validity + FAQ parity
  for (const m of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) {
    let data;
    try { data = JSON.parse(m[1]); } catch { errors.push(`${urlPath}: invalid JSON-LD`); continue; }
    if (data['@type'] === 'FAQPage') {
      for (const q of data.mainEntity ?? []) {
        const name = q.name.replace(/&amp;/g, '&');
        if (!html.includes(name.slice(0, 40))) errors.push(`${urlPath}: FAQ schema question not visible on page: "${q.name.slice(0, 60)}"`);
      }
    }
    if (data['@type'] === 'Product') {
      // Ratings are allowed only where the WordPress site published them (legacy-ratings.json).
      const legacySlug = urlPath.match(/^\/product\/([^/]+)\/$/)?.[1];
      const legacy = JSON.parse(await fs.readFile(path.join(ROOT, 'src', 'data', 'legacy-ratings.json'), 'utf8'));
      if ((data.aggregateRating || data.review) && !(legacySlug && legacy.products[legacySlug])) errors.push(`${urlPath}: rating/review schema with no legacy source`);
      // offers must mirror the Merchant Center feed price exactly (merchant-declared data)
      if (data.offers && !(data.offers.price === '0.40' && data.offers.priceCurrency === 'USD')) {
        errors.push(`${urlPath}: Offer price does not match the Merchant Center feed`);
      }
    }
  }

  // no secrets
  if (/SMTP_PASS|smtp_pass|nodemailer/i.test(html)) errors.push(`${urlPath}: possible secret/server code leak`);
}

// ---- 3. orphan check (every indexable page reachable from some other page)
const linkedTo = new Set(['/']);
for (const [, hrefs] of allInternalLinks) {
  hrefs.forEach((h) => linkedTo.add(h.split('#')[0]));
}
for (const u of oldUrls) {
  if (u === '/thank-you/') continue;
  if (!linkedTo.has(u)) warnings.push(`orphan (no incoming internal links): ${u}`);
}

// ---- 4. sitemap completeness
const sitemap = await fs.readFile(path.join(OUT, 'sitemap.xml'), 'utf8').catch(async () => {
  // sitemap may be a serverless function; read from prerendered dist client if present
  return '';
});
if (sitemap) {
  const inMap = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  for (const u of oldUrls) {
    if (u === '/thank-you/') continue;
    if (!inMap.includes(u)) errors.push(`sitemap missing ${u}`);
  }
  for (const u of inMap) {
    if (!(await exists(outPath(u)))) errors.push(`sitemap lists non-existent ${u}`);
  }
  info.push(`sitemap URLs: ${inMap.length}`);
} else {
  warnings.push('sitemap.xml not found in static output (serverless route?)');
}

// ---- 5. no source exports in output
for await (const f of walk(OUT)) {
  if (/\.(sql|csv|xml)$/i.test(f) && !f.endsWith('sitemap.xml') && !f.endsWith('google-merchant-feed.xml')) errors.push(`export file in dist: ${f}`);
  if (/elementor-.*\.json$/i.test(f)) errors.push(`elementor export in dist: ${f}`);
}

// ---- 6. client JS bundles contain no secrets
const astroDir = path.join(OUT, '_astro');
if (await exists(astroDir)) {
  for await (const f of walk(astroDir)) {
    if (f.endsWith('.js')) {
      const js = await fs.readFile(f, 'utf8');
      if (/SMTP_(HOST|USER|PASS)/.test(js)) errors.push(`secret reference in client bundle: ${f}`);
    }
  }
}

console.log('--- validation ---');
info.forEach((l) => console.log('ℹ', l));
warnings.forEach((l) => console.log('⚠', l));
errors.forEach((l) => console.log('✗', l));
console.log(`${errors.length} errors, ${warnings.length} warnings`);
process.exit(errors.length ? 1 : 0);
