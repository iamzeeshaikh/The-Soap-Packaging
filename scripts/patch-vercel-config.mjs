// Inject security + caching headers into the Build Output API config.
// (vercel.json headers are ignored for prebuilt deploys; routes in
// .vercel/output/config.json are authoritative.)
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const cfgPath = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '.vercel', 'output', 'config.json');
const cfg = JSON.parse(await fs.readFile(cfgPath, 'utf8'));

const securityRoute = {
  src: '^/.*$',
  headers: {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  },
  continue: true,
};
const imageCacheRoute = {
  src: '^/images/.*$',
  headers: { 'cache-control': 'public, max-age=31536000, immutable' },
  continue: true,
};
// Legacy WordPress media URLs (Google Merchant Center feed images, old backlinks)
// permanently redirect to the migrated copies.
const wpUploadsRedirect = {
  src: '^/wp-content/uploads/(.*)$',
  headers: { Location: '/images/uploads/$1' },
  status: 301,
};
// www → apex (canonical host)
const wwwRedirect = {
  src: '^/(.*)$',
  has: [{ type: 'host', value: 'www.thesoappackaging.com' }],
  headers: { Location: 'https://thesoappackaging.com/$1' },
  status: 308,
};

// Remove any previous injection, then prepend ours.
cfg.routes = cfg.routes.filter(
  (r) =>
    !(r.headers && r.headers['X-Content-Type-Options']) &&
    r.src !== '^/images/.*$' &&
    r.src !== '^/wp-content/uploads/(.*)$' &&
    !(r.has && r.has[0]?.value === 'www.thesoappackaging.com')
);
cfg.routes.unshift(wwwRedirect, securityRoute, imageCacheRoute, wpUploadsRedirect);

await fs.writeFile(cfgPath, JSON.stringify(cfg, null, 1));
console.log('patched .vercel/output/config.json with security + image cache headers');
