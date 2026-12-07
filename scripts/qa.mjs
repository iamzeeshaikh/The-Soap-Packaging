/**
 * Production QA for the built output.
 *
 * Reads .vercel/output/static directly rather than crawling over HTTP, so it
 * checks exactly what will be deployed. Route behaviour that only exists in the
 * routing table (redirects, 410s) is verified against routes-manifest.json.
 *
 *   node scripts/qa.mjs            report
 *   node scripts/qa.mjs --json     machine-readable summary
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const staticDir = path.join(root, '.vercel', 'output', 'static');
const SITE = 'https://thesoappackaging.com';

const fail = [];
const warn = [];
const info = [];
const problem = (list, code, detail) => list.push({ code, detail });

// ---------------------------------------------------------------------------
// Load every emitted page
// ---------------------------------------------------------------------------
async function walk(dir, base = '') {
  const out = [];
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    if (e.isDirectory()) {
      if (['_astro', 'images', 'fonts'].includes(e.name)) continue;
      out.push(...(await walk(path.join(dir, e.name), `${base}/${e.name}`)));
    } else if (e.name === 'index.html') {
      out.push({ url: `${base}/`, file: path.join(dir, e.name) });
    }
  }
  return out;
}

const pages = await walk(staticDir);
for (const p of pages) p.html = await fs.readFile(p.file, 'utf8');

const manifest = JSON.parse(await fs.readFile(path.join(root, 'routes-manifest.json'), 'utf8'));
const sitemapXml = await fs.readFile(path.join(staticDir, 'sitemap.xml'), 'utf8').catch(() => '');
const sitemapUrls = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) =>
  m[1].replace(SITE, ''),
);

const pageByUrl = new Map(pages.map((p) => [p.url, p]));
const text = (h) => h.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ');
const attr = (h, re) => (h.match(re) || [])[1];

info.push({ code: 'pages', detail: `${pages.length} pages built` });
info.push({ code: 'sitemap', detail: `${sitemapUrls.length} URLs in sitemap.xml` });

// ---------------------------------------------------------------------------
// 1. Sitemap integrity
// ---------------------------------------------------------------------------
for (const u of sitemapUrls) {
  if (!pageByUrl.has(u)) problem(fail, 'sitemap-404', `${u} is in the sitemap but was not built`);
}
for (const u of sitemapUrls) {
  const p = pageByUrl.get(u);
  if (p && /name="robots"[^>]*noindex/.test(p.html)) {
    problem(fail, 'sitemap-noindex', `${u} is in the sitemap and noindexed`);
  }
  if (u.includes('?') || /\/amp\/$/.test(u)) problem(fail, 'sitemap-dirty', `${u} should not be in the sitemap`);
  if (u !== u.toLowerCase()) problem(fail, 'sitemap-case', `${u} is not lowercase`);
  if (!u.endsWith('/')) problem(fail, 'sitemap-slash', `${u} has no trailing slash`);
}

// ---------------------------------------------------------------------------
// 2. Per-page metadata, headings, canonicals
// ---------------------------------------------------------------------------
const titles = new Map();
const descs = new Map();

for (const p of pages) {
  const indexable = !/name="robots"[^>]*noindex/.test(p.html);

  const title = attr(p.html, /<title>([\s\S]*?)<\/title>/);
  const desc = attr(p.html, /<meta name="description" content="([^"]*)"/);
  const canonical = attr(p.html, /<link rel="canonical" href="([^"]*)"/);

  if (!title) problem(fail, 'no-title', p.url);
  if (!desc) problem(fail, 'no-description', p.url);

  if (indexable) {
    if (title) {
      const key = title.trim();
      titles.set(key, [...(titles.get(key) || []), p.url]);
      if (key.length > 65) problem(warn, 'title-long', `${p.url} — ${key.length} chars`);
      if (key.length < 30) problem(warn, 'title-short', `${p.url} — ${key.length} chars`);
      if (key.includes(':')) problem(fail, 'title-colon', `${p.url} — "${key}"`);
    }
    if (desc) {
      descs.set(desc.trim(), [...(descs.get(desc.trim()) || []), p.url]);
      if (desc.length > 160) problem(warn, 'desc-long', `${p.url} — ${desc.length} chars`);
      if (desc.length < 110) problem(warn, 'desc-short', `${p.url} — ${desc.length} chars`);
    }
  }

  // Canonical must be self-referencing, https, apex host, trailing slash.
  const want = `${SITE}${p.url}`;
  if (canonical !== want) problem(fail, 'canonical', `${p.url} — canonical is ${canonical}`);

  // Exactly one H1.
  const h1s = [...p.html.matchAll(/<h1[\s>]/g)].length;
  if (h1s !== 1) problem(fail, 'h1-count', `${p.url} has ${h1s} h1 elements`);

  // H4+ must not be used for page structure.
  const deep = [...p.html.matchAll(/<h([456])[\s>]/g)].map((m) => m[1]);
  if (deep.length) problem(fail, 'deep-heading', `${p.url} uses h${[...new Set(deep)].join(', h')}`);

  // Heading order must not skip a level.
  const levels = [...p.html.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
  for (let i = 1; i < levels.length; i++) {
    if (levels[i] - levels[i - 1] > 1) {
      problem(warn, 'heading-skip', `${p.url} jumps h${levels[i - 1]} → h${levels[i]}`);
      break;
    }
  }

  // Open Graph / Twitter completeness on indexable pages.
  if (indexable) {
    for (const tag of ['og:title', 'og:description', 'og:image', 'og:url']) {
      if (!p.html.includes(`property="${tag}"`)) problem(fail, 'og-missing', `${p.url} — ${tag}`);
    }
    if (!p.html.includes('name="twitter:card"')) problem(fail, 'twitter-missing', p.url);
  }

  // Images need dimensions and non-empty alt unless explicitly decorative.
  for (const m of p.html.matchAll(/<img\b([^>]*)>/g)) {
    const tag = m[1];
    if (!/\balt=/.test(tag)) problem(fail, 'img-no-alt', `${p.url} — ${tag.slice(0, 70)}`);
    if (!/\bwidth=/.test(tag) || !/\bheight=/.test(tag)) {
      problem(fail, 'img-no-dims', `${p.url} — ${tag.slice(0, 70)}`);
    }
  }

  // JSON-LD must parse.
  for (const m of p.html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      JSON.parse(m[1]);
    } catch (e) {
      problem(fail, 'jsonld-invalid', `${p.url} — ${e.message}`);
    }
  }
}

for (const [t, urls] of titles) {
  if (urls.length > 1) problem(fail, 'duplicate-title', `"${t.slice(0, 50)}" on ${urls.join(', ')}`);
}
for (const [d, urls] of descs) {
  if (urls.length > 1) problem(fail, 'duplicate-desc', `"${d.slice(0, 50)}" on ${urls.join(', ')}`);
}

// ---------------------------------------------------------------------------
// 3. Internal links, orphans, external domains
// ---------------------------------------------------------------------------
const ALLOWED_HOSTS = new Set([
  'thesoappackaging.com',
  'www.facebook.com',
  'www.linkedin.com',
  'api.whatsapp.com',
  'wa.me',
  'schema.org',
  'www.w3.org',
  'v2.zopim.com',
  'app.wizpack.work',
  'www.googletagmanager.com',
  'www.google-analytics.com',
  'astro.build',
]);

const linkedTo = new Set();
for (const p of pages) {
  for (const m of p.html.matchAll(/href="([^"]+)"/g)) {
    const href = m[1];
    if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:')) continue;

    if (/^https?:\/\//.test(href)) {
      const host = new URL(href).host;
      if (!ALLOWED_HOSTS.has(host)) problem(fail, 'external-domain', `${p.url} → ${host}`);
      continue;
    }
    if (!href.startsWith('/')) continue;

    const clean = href.split('#')[0].split('?')[0];
    if (/\.(xml|txt|png|jpg|jpeg|webp|svg|ico|css|js|woff2?)$/i.test(clean)) continue;
    if (clean.startsWith('/api/')) continue;

    if (!clean.endsWith('/')) problem(fail, 'link-no-slash', `${p.url} → ${clean}`);
    if (!pageByUrl.has(clean)) problem(fail, 'broken-link', `${p.url} → ${clean}`);
    else linkedTo.add(clean);
  }
}

// A page reachable from no other page is an orphan. 404 is reached by status,
// and thank-you by redirect after a form submission, so both are exempt.
const ORPHAN_EXEMPT = new Set([
  '/',
  '/404.html/',
  '/thank-you/',
  // Deliberately unlinked: noindexed, out of the sitemap, kept at 200 only so
  // the handful of old backlinks to them land somewhere useful.
  '/category/ideas/',
  '/category/information/',
]);
for (const p of pages) {
  if (ORPHAN_EXEMPT.has(p.url)) continue;
  if (!linkedTo.has(p.url)) problem(fail, 'orphan', p.url);
}

// ---------------------------------------------------------------------------
// 4. Broken image references
// ---------------------------------------------------------------------------
const imgRefs = new Set();
for (const p of pages) {
  for (const m of p.html.matchAll(/(?:src|href)="(\/images\/[^"]+)"/g)) imgRefs.add(m[1]);
  for (const m of p.html.matchAll(/srcset="([^"]+)"/g)) {
    for (const c of m[1].split(',')) {
      const u = c.trim().split(/\s+/)[0];
      if (u.startsWith('/images/')) imgRefs.add(u);
    }
  }
}
for (const ref of imgRefs) {
  const f = path.join(staticDir, decodeURIComponent(ref).replace(/^\//, ''));
  try {
    await fs.access(f);
  } catch {
    problem(fail, 'missing-image', ref);
  }
}
info.push({ code: 'images', detail: `${imgRefs.size} distinct image references resolved` });

// ---------------------------------------------------------------------------
// 5. Content rules: spam, unverifiable claims, banned wording
// ---------------------------------------------------------------------------
const SPAM = /\b(ultra ?7\d\d|royal ?188|gacor|judi|togel|maxwin|situs|bandar|slot gacor|link alternatif|casino)\b/i;
const UNVERIFIABLE = [
  [/\bbiodegradable\b/i, 'biodegradable'],
  [/\bcompostable\b/i, 'compostable'],
  [/\bfood[- ]safe\b/i, 'food-safe'],
  [/\bFDA[- ]approved\b/i, 'FDA-approved'],
  [/\bmoisture[- ]resistant\b/i, 'moisture-resistant'],
  [/\bheat[- ]resistant\b/i, 'heat-resistant'],
  [/\bfree shipping\b/i, 'free shipping'],
  [/\b100% satisfaction\b/i, '100% satisfaction'],
  [/\b24\/7\b/, '24/7'],
  [/\b1,?500 customers\b/i, '1500 customers'],
  [/\bwithin an hour\b/i, 'within an hour'],
];
// Words the brief asks us to avoid. Checked against visible text only.
const BANNED = [
  'look no further', 'unparalleled', 'tailor-made', 'paramount', 'unleash',
  'exquisite', 'dive into a world', 'elevate your', 'embrace the',
];

for (const p of pages) {
  const body = text(p.html);
  if (SPAM.test(body) || SPAM.test(p.html)) problem(fail, 'spam-phrase', `${p.url}`);

  // A term is acceptable only where the surrounding sentence is explaining why
  // we will not make the claim. Stems are matched without a trailing boundary
  // so "certification" and "requires" count, and every occurrence is checked
  // rather than only the first.
  const QUALIFIER =
    /(\bnot\b|\bno\b|\bnever\b|without|cannot|unless|\bneed|requir|certif|document|evidence|\bclaim|only meaningful|guides|substantiat)/;
  for (const [re, label] of UNVERIFIABLE) {
    const global = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
    for (const m of body.matchAll(global)) {
      const ctx = body.slice(Math.max(0, m.index - 260), m.index + 160).toLowerCase();
      const negated = QUALIFIER.test(ctx);
      problem(
        negated ? info : fail,
        negated ? 'claim-qualified' : 'unverifiable-claim',
        `${p.url} — ${label}`,
      );
    }
  }

  for (const b of BANNED) {
    if (body.toLowerCase().includes(b)) problem(warn, 'banned-word', `${p.url} — "${b}"`);
  }
}

// ---------------------------------------------------------------------------
// 6. Routing table
// ---------------------------------------------------------------------------
const cfg = JSON.parse(await fs.readFile(path.join(root, '.vercel', 'output', 'config.json'), 'utf8'));
const redirects = cfg.routes.filter((r) => r.status === 301 || r.status === 308);
const gone = cfg.routes.filter((r) => r.status === 410);

info.push({ code: 'routes', detail: `${redirects.length} redirects, ${gone.length} 410 rules` });

// Every AMP redirect must point at a page that exists (one hop, 200 target).
let ampChecked = 0;
for (const r of manifest.redirects) {
  const target = r.headers?.Location;
  if (!target || target.startsWith('http') || target.includes('$')) continue;
  ampChecked++;
  let fileExists = false;
  try { await fs.access(path.join(staticDir, target)); fileExists = true; } catch {}
  if (!pageByUrl.has(target) && !fileExists) problem(fail, 'redirect-target-404', `${r.src} → ${target}`);
}
info.push({ code: 'redirect-targets', detail: `${ampChecked} literal redirect targets resolve to a built page` });

// No 410 rule may match a real route.
const goneRes = manifest.gone.map((s) => new RegExp(s));
for (const p of pages) {
  for (let i = 0; i < goneRes.length; i++) {
    if (goneRes[i].test(p.url)) {
      problem(fail, '410-shadows-page', `${p.url} matched by ${manifest.gone[i]}`);
    }
  }
}

// The redirect rules must come before Astro's trailing-slash normalisation,
// otherwise /page/amp costs two hops instead of one.
const fsIdx = cfg.routes.findIndex((r) => r.handle === 'filesystem');
const slashIdx = cfg.routes.findIndex((r) => r.status === 308 && r.headers?.Location === '/$1/');
const lastRedirect = cfg.routes.reduce((acc, r, i) => (r.status === 301 ? i : acc), -1);
if (slashIdx !== -1 && lastRedirect > slashIdx) {
  problem(fail, 'redirect-order', 'a 301 sits after trailing-slash normalisation — two hops');
}
// Only the gambling-token rule can collide with a content-hashed asset name, so
// only that one has to sit after the filesystem phase. The WordPress-surface
// rules are literal prefixes and belong *before* trailing-slash normalisation,
// or an extensionless path like /wp-json/wp/v2/posts gets a 308 first and only
// reaches its 410 on a second request.
const tokenRule = gone.find((r) => r.src.includes('gacor'));
if (tokenRule && cfg.routes.indexOf(tokenRule) < fsIdx) {
  problem(fail, '410-order', 'the gambling-token 410 runs before the filesystem handler');
}
for (const r of gone) {
  if (r === tokenRule) continue;
  if (cfg.routes.indexOf(r) > slashIdx && slashIdx !== -1) {
    problem(fail, '410-order', `${r.src} sits after trailing-slash normalisation — costs an extra hop`);
  }
}

// robots.txt sanity
const robots = await fs.readFile(path.join(staticDir, 'robots.txt'), 'utf8').catch(() => '');
if (!robots.includes(`Sitemap: ${SITE}/sitemap.xml`)) problem(fail, 'robots-sitemap', 'no sitemap reference');
if (/Disallow: \/$/m.test(robots)) problem(fail, 'robots-blocks-site', 'robots.txt disallows everything');

// ---------------------------------------------------------------------------
// Report
// ---------------------------------------------------------------------------
const group = (list) => {
  const by = new Map();
  for (const { code, detail } of list) by.set(code, [...(by.get(code) || []), detail]);
  return by;
};

if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ fail, warn, info }, null, 1));
} else {
  console.log('\n=== INFO ===');
  for (const [c, d] of group(info)) console.log(`  ${c}: ${d.length > 3 ? `${d.length} items` : d.join('; ')}`);
  console.log('\n=== WARN ===');
  if (!warn.length) console.log('  none');
  for (const [c, d] of group(warn)) {
    console.log(`  ${c} (${d.length})`);
    d.slice(0, 6).forEach((x) => console.log(`     ${x}`));
    if (d.length > 6) console.log(`     …${d.length - 6} more`);
  }
  console.log('\n=== FAIL ===');
  if (!fail.length) console.log('  none');
  for (const [c, d] of group(fail)) {
    console.log(`  ${c} (${d.length})`);
    d.slice(0, 8).forEach((x) => console.log(`     ${x}`));
    if (d.length > 8) console.log(`     …${d.length - 8} more`);
  }
  console.log(`\n${fail.length} failures, ${warn.length} warnings\n`);
}

process.exit(fail.length ? 1 : 0);
