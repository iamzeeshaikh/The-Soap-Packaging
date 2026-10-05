import type { APIRoute } from 'astro';
import { products, categories, posts } from '../utils/data';
import site from '../data/site.json';

/**
 * Canonical, indexable, 200-status URLs only.
 *
 * Deliberately excluded:
 *   /thank-you/        noindex conversion page
 *   /404               noindex
 *   /category/*        legacy WordPress blog taxonomies, now noindexed —
 *                      2 clicks and 40 impressions between them over 12 months
 *   /author/admin/     301 to /editorial-team/; "admin" is not an author
 *   anything with a query string, and every /amp/ variant
 */
export const GET: APIRoute = () => {
  const staticPages: { url: string; priority: string; changefreq: string }[] = [
    { url: '/', priority: '1.0', changefreq: 'weekly' },
    { url: '/shop/', priority: '0.9', changefreq: 'weekly' },
    { url: '/get-quote/', priority: '0.9', changefreq: 'monthly' },
    { url: '/design-your-soap-packaging/', priority: '0.8', changefreq: 'monthly' },
    { url: '/materials-and-finishes/', priority: '0.8', changefreq: 'monthly' },
    { url: '/our-blog/', priority: '0.7', changefreq: 'weekly' },
    { url: '/about-us/', priority: '0.6', changefreq: 'monthly' },
    { url: '/contact/', priority: '0.6', changefreq: 'monthly' },
    { url: '/editorial-team/', priority: '0.4', changefreq: 'monthly' },
    { url: '/shipping-information/', priority: '0.4', changefreq: 'monthly' },
    { url: '/refund_returns/', priority: '0.3', changefreq: 'yearly' },
    { url: '/terms-conditions/', priority: '0.3', changefreq: 'yearly' },
    { url: '/privacy-policy/', priority: '0.3', changefreq: 'yearly' },
  ];

  const toIso = (d: string) => new Date(d.replace(' ', 'T')).toISOString().slice(0, 10);
  const today = new Date().toISOString().slice(0, 10);

  const entries = [
    ...staticPages.map((p) => ({ loc: p.url, lastmod: today, priority: p.priority, changefreq: p.changefreq })),
    ...categories.map((c) => ({
      loc: `/product-category/${c.slug}/`,
      lastmod: today,
      priority: '0.9',
      changefreq: 'weekly',
    })),
    ...products.map((p) => ({
      loc: `/product/${p.slug}/`,
      lastmod: today,
      priority: '0.8',
      changefreq: 'monthly',
    })),
    ...posts.map((p) => ({
      loc: `/${p.slug}/`,
      lastmod: toIso(p.updated ?? p.date),
      priority: '0.6',
      changefreq: 'monthly',
    })),
  ];

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (e) =>
      `  <url><loc>${site.url}${e.loc}</loc><lastmod>${e.lastmod}</lastmod><changefreq>${e.changefreq}</changefreq><priority>${e.priority}</priority></url>`,
  )
  .join('\n')}
</urlset>
`;

  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
