// Rewrites .vercel/output/config.json — the authoritative routing table for a
// prebuilt Vercel deploy (vercel.json headers are ignored for these).
//
// Everything here is derived from the routes Astro actually emitted, so a rule
// can never shadow a real page: the legitimate route list is read off disk
// rather than hand-maintained.
//
// Route groups, in the order they are evaluated:
//   1. canonical host (www -> apex)
//   2. security + cache headers (continue)
//   3. legacy WordPress media -> migrated /images/ copies
//   4. one-hop redirects: AMP, WooCommerce query params, paginated archives
//   5. 410 Gone: dead WordPress surfaces and gambling-spam URL shapes
//   6. Astro's own trailing-slash normalisation, filesystem, SSR endpoints
//   7. 404 for anything else (a genuine typo is not "gone")
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, '.vercel', 'output');
const cfgPath = path.join(outDir, 'config.json');
const staticDir = path.join(outDir, 'static');

/** Every directory-format route Astro emitted, e.g. "/product/soap-bar-boxes/". */
async function collectRoutes(dir, base = '') {
  const routes = [];
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (entry.name === '_astro' || entry.name === 'images' || entry.name === 'fonts') continue;
      routes.push(...(await collectRoutes(path.join(dir, entry.name), `${base}/${entry.name}`)));
    } else if (entry.name === 'index.html') {
      routes.push(`${base}/`);
    }
  }
  return routes;
}

const routesOnDisk = (await collectRoutes(staticDir)).sort();
// "/" is emitted as static/index.html, which the walk records as "/".
const knownPaths = new Set(routesOnDisk);
console.log(`patch-vercel-config: ${knownPaths.size} static routes discovered`);

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// ---------------------------------------------------------------------------
// 1 + 2. Host canonicalisation, security headers, immutable asset caching
// ---------------------------------------------------------------------------
const wwwRedirect = {
  src: '^/(.*)$',
  has: [{ type: 'host', value: 'www.thesoappackaging.com' }],
  headers: { Location: 'https://thesoappackaging.com/$1' },
  status: 308,
};

// script-src pins the only three third parties the site loads (Zendesk chat,
// Cloudflare's email-address decoder, Google Analytics). It is the control that
// matters most after a compromise: injected markup pointing at an attacker's
// host cannot execute. 'unsafe-inline' is unavoidable while Astro emits inline
// island bootstrap code without a nonce.
const csp = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'self'",
  "form-action 'self'",
  "script-src 'self' 'unsafe-inline' https://app.wizpack.work https://*.zopim.com https://*.zdassets.com https://www.googletagmanager.com https://www.google-analytics.com https://www.clarity.ms https://*.clarity.ms https://static.cloudflareinsights.com",
  "connect-src 'self' https://app.wizpack.work https://*.zopim.com https://*.zdassets.com https://*.zendesk.com wss://*.zopim.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://*.clarity.ms https://*.microsoft.com https://cloudflareinsights.com",
  "style-src 'self' 'unsafe-inline' https://*.zopim.com https://*.zdassets.com",
  "img-src 'self' data: blob: https://app.wizpack.work https://*.supabase.co https://*.zopim.com https://*.zdassets.com https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://*.clarity.ms https://*.bing.com",
  "font-src 'self' data: https://*.zopim.com https://*.zdassets.com",
  "media-src 'self' https://app.wizpack.work",
  "worker-src 'self' blob:",
  'upgrade-insecure-requests',
].join('; ');

const securityRoute = {
  src: '^/.*$',
  headers: {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), interest-cohort=()',
    'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
    'Cross-Origin-Opener-Policy': 'same-origin',
    'Content-Security-Policy': csp,
  },
  continue: true,
};

const imageCacheRoute = {
  src: '^/images/.*$',
  headers: { 'cache-control': 'public, max-age=31536000, immutable' },
  continue: true,
};
const fontCacheRoute = {
  src: '^/fonts/.*$',
  headers: { 'cache-control': 'public, max-age=31536000, immutable' },
  continue: true,
};

// ---------------------------------------------------------------------------
// 3. Legacy WordPress media. Google Merchant Center and old backlinks still
//    reference /wp-content/uploads/ paths; those files were migrated verbatim.
// ---------------------------------------------------------------------------
const wpUploadsRedirect = {
  src: '^/wp-content/uploads/(.*)$',
  headers: { Location: '/images/uploads/$1' },
  status: 301,
};

// ---------------------------------------------------------------------------
// 4. One-hop redirects
// ---------------------------------------------------------------------------
const redirects = [];

// AMP. Search Console attributes 30,582 impressions to "AMP non-rich results",
// so these URLs are still indexed even though the AMP plugin is long gone.
// Each legitimate route gets an explicit one-hop 301 to its canonical page;
// /amp/ under anything else is handled by the 410 block below.
for (const route of routesOnDisk) {
  if (route === '/') continue;
  const clean = route.slice(0, -1); // drop trailing slash
  redirects.push({
    src: `^${esc(clean)}/amp/?$`,
    headers: { Location: `${route}` },
    status: 301,
  });
}
redirects.push({ src: '^/amp/?$', headers: { Location: '/' }, status: 301 });

// ?amp / ?amp=1 variants of any page collapse onto the clean URL.
// A plain Location header keeps the request's query string, so '/x/?amp=1'
// used to 301 to '/x/?amp=1' in a loop (and robots.txt hid the loop from
// Google). The query-stripping endpoint answers 301 to the bare path.
// The Astro function cannot take these either: it only knows the original
// (static) path. A one-file Node function, written further down, answers 301
// to the bare path instead.
const stripQuery = (key) => ({
  src: '^/(.*)$',
  has: [{ type: 'query', key }],
  dest: '/clean-url',
});
redirects.push(stripQuery('amp'));

// WooCommerce and WordPress query parameters that generated duplicate URLs.
// Search Console still lists /shop/?shop_view=list&per_page=-1&add-to-cart=4633
// and several /product/<slug>/?gQT=1 variants.
for (const key of ['add-to-cart', 'shop_view', 'per_page', 'orderby', 'gQT', 'replytocom', 'attachment_id', 'cat', 'tag']) {
  redirects.push(stripQuery(key));
}
// WordPress ?p=<id> permalinks. The endpoint itself takes ?p=<path>, so the
// numeric form is matched by value and sent home rather than stripped.
redirects.push({
  src: '^/$',
  has: [{ type: 'query', key: 'p', value: '\\d+' }],
  headers: { Location: '/' },
  status: 301,
});

// Yoast's sitemap files, still requested by Search Console and old crawlers.
for (const sm of ['sitemap_index', 'page-sitemap', 'post-sitemap', 'product-sitemap', 'product_cat-sitemap', 'category-sitemap', 'wp-sitemap']) {
  redirects.push({ src: '^/' + sm + '\\.xml$', headers: { Location: '/sitemap.xml' }, status: 301 });
}
redirects.push({ src: '^/wp-sitemap-[a-z0-9-]+\\.xml$', headers: { Location: '/sitemap.xml' }, status: 301 });

// The step-by-step order form lost its developer-jargon name.
redirects.push({ src: '^/packaging-configurator/?$', headers: { Location: '/design-your-soap-packaging/' }, status: 301 });

// Paginated WordPress archives (/shop/page/2/, /our-blog/page/3/, ...).
redirects.push(
  { src: '^/shop/page/\\d+/?$', headers: { Location: '/shop/' }, status: 301 },
  { src: '^/our-blog/page/\\d+/?$', headers: { Location: '/our-blog/' }, status: 301 },
  { src: '^/product-category/([a-z0-9-]+)/page/\\d+/?$', headers: { Location: '/product-category/$1/' }, status: 301 },
  { src: '^/category/([a-z0-9-]+)/page/\\d+/?$', headers: { Location: '/category/$1/' }, status: 301 },
);

// "admin" is not a real author. The single indexed author archive moves to the
// editorial page, which states who actually reviews the content.
redirects.push({ src: '^/author/admin/?$', headers: { Location: '/editorial-team/' }, status: 301 });
redirects.push({ src: '^/author/[^/]+/?$', headers: { Location: '/editorial-team/' }, status: 301 });

// ---------------------------------------------------------------------------
// 5. 410 Gone
// ---------------------------------------------------------------------------
// Dead WordPress surfaces. None of these can collide with an Astro route.
const goneSources = [
  '^/wp-admin(?:/.*)?$',
  '^/wp-includes/.*$',
  '^/wp-json(?:/.*)?$',
  '^/wp-content/(?:plugins|themes|cache|upgrade)(?:/.*)?$',
  '^/wp-login\\.php$',
  '^/wp-cron\\.php$',
  '^/wp-signup\\.php$',
  '^/wp-trackback\\.php$',
  '^/xmlrpc\\.php$',
  '^/.*\\.php$',
  '^/feed/?$',
  '^/comments/feed/?$',
  '^/.*/feed/?$',
  '^/tag/.*$',
  '^/attachment/.*$',
  '^/\\?attachment_id=.*$',
  // Any remaining /<something>/amp/ — every legitimate one was redirected above.
  '^/.*/amp/?$',
];

// Gambling-spam URL shapes. Search Console records 399 clicks and 13,816
// impressions across ultra777 / royal188 / slot / gacor style queries, none of
// which map to a page in the Pages report — the injected URLs are gone from the
// origin but still in Google's index. No legitimate soap-packaging URL contains
// any of these tokens, so matching on them cannot affect a real page.
const spamTokens = [
  'ultra7\\d\\d', 'ultra8\\d', 'ultra\\d{2,4}', 'ultraslot', 'ultra-slot',
  'royal1\\d\\d', 'royal-?188', 'roya188',
  'slot', 'gacor', 'judi', 'togel', 'toto', 'maxwin', 'jackpot',
  'casino', 'bandar', 'situs', 'sbobet', 'pragmatic', 'bocoran',
  'rtp', 'poker', 'taruhan', 'betting', 'depo(?:sit)?-?pulsa',
  'link-?alternatif', 'daftar', 'hoki', 'cuan', 'zeus', 'mahjong',
  'olympus', 'scatter', 'anti-?rungkad', 'anti-?boncos', 'paket77',
];
// Asset directories are excluded by hand: a content-hashed filename such as
// /_astro/about-us.BLLiF2te.css could contain one of these tokens by chance.
goneSources.push(`^/(?!_astro/|images/|fonts/|api/).*(?:${spamTokens.join('|')}).*$`);

const asGone = (src) => ({
  src,
  status: 410,
  // 410 needs a body a person can read; the 404 page doubles as it.
  dest: '/404.html',
});

// The WordPress surfaces are literal path prefixes and cannot collide with a
// content-hashed asset filename, so they run BEFORE Astro's trailing-slash
// normalisation. Without that, an extensionless path like /wp-json/wp/v2/posts
// gets a 308 to add a slash and only reaches its 410 on the second request.
const goneEarly = goneSources.filter((s) => !s.includes(spamTokens[0])).map(asGone);

// The gambling-token rule is the one with collision risk — a hash such as
// /_astro/x.BsLotQ2f.css contains "slot" — so it runs after the filesystem
// phase, where a real file has already been served.
const goneLate = goneSources.filter((s) => s.includes(spamTokens[0])).map(asGone);

// ---------------------------------------------------------------------------
// Assemble
// ---------------------------------------------------------------------------
const cfg = JSON.parse(await fs.readFile(cfgPath, 'utf8'));

const isOurs = (r) =>
  (r.headers && (r.headers['X-Content-Type-Options'] || r.headers['Content-Security-Policy'])) ||
  r.src === '^/images/.*$' ||
  r.src === '^/fonts/.*$' ||
  r.src === '^/wp-content/uploads/(.*)$' ||
  r.status === 410 ||
  r.status === 301 ||
  r.dest === '/clean-url' ||
  (r.has && r.has[0]?.value === 'www.thesoappackaging.com');

cfg.routes = cfg.routes.filter((r) => !isOurs(r));

// Redirects go in front of Astro's trailing-slash normalisation so that
// /about-us/amp and /about-us/amp/ both resolve in a single hop.
cfg.routes.unshift(
  wwwRedirect,
  securityRoute,
  imageCacheRoute,
  fontCacheRoute,
  wpUploadsRedirect,
  ...redirects,
  ...goneEarly,
);

const fsIndex = cfg.routes.findIndex((r) => r.handle === 'filesystem');
if (fsIndex === -1) throw new Error('patch-vercel-config: no filesystem handler in config.json');
cfg.routes.splice(fsIndex + 1, 0, ...goneLate);

await fs.writeFile(cfgPath, JSON.stringify(cfg, null, 1));

// The query-stripping function. Plain Node, no framework: it reads the path
// of the request it was rewritten from and sends a 301 to that path alone.
const fnDir = path.join(outDir, 'functions', 'clean-url.func');
await fs.mkdir(fnDir, { recursive: true });
await fs.writeFile(
  path.join(fnDir, '.vc-config.json'),
  JSON.stringify({ runtime: 'nodejs22.x', handler: 'index.mjs', launcherType: 'Nodejs', shouldAddHelpers: false }, null, 2),
);
await fs.writeFile(
  path.join(fnDir, 'index.mjs'),
  [
    "export default function handler(req, res) {",
    "  const u = new URL(req.url, 'https://thesoappackaging.com');",
    "  const ok = /^\\/(?!\\/)[A-Za-z0-9._~!$&'()*+,;=:@%/-]*$/.test(u.pathname) && !u.pathname.includes('..');",
    "  res.statusCode = 301;",
    "  res.setHeader('Location', 'https://thesoappackaging.com' + (ok ? u.pathname : '/'));",
    "  res.setHeader('Cache-Control', 'public, max-age=86400');",
    "  res.setHeader('X-Robots-Tag', 'noindex');",
    "  res.end();",
    "}",
    "",
  ].join('\n'),
);

// A machine-readable copy of the routing decisions, so REDIRECT-MAP.md and the
// QA crawler are generated from the same source as the deployed config.
await fs.writeFile(
  path.join(root, 'routes-manifest.json'),
  JSON.stringify({ routes: routesOnDisk, redirects, gone: goneSources }, null, 2),
);

console.log(
  `patch-vercel-config: ${redirects.length} redirects, ${goneEarly.length + goneLate.length} 410 rules ` +
    `(${goneEarly.length} pre-filesystem, ${goneLate.length} post-filesystem), security headers + CSP applied`,
);
