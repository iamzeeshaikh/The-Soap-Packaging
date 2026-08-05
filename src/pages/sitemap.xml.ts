import type { APIRoute } from 'astro';
import { products, categories, posts } from '../utils/data';
import site from '../data/site.json';

// Indexable URLs only. /thank-you/ and /404 are noindex and intentionally excluded.
export const GET: APIRoute = () => {
  const staticPages = [
    '/',
    '/shop/',
    '/our-blog/',
    '/about-us/',
    '/contact/',
    '/get-quote/',
    '/privacy-policy/',
    '/terms-conditions/',
    '/refund_returns/',
    '/author/admin/',
    '/category/ideas/',
    '/category/information/',
  ];
  const urls = [
    ...staticPages,
    ...products.map((p) => `/product/${p.slug}/`),
    ...categories.map((c) => `/product-category/${c.slug}/`),
    ...posts.map((p) => `/${p.slug}/`),
  ];
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${site.url}${u}</loc></url>`)
    .join('\n')}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
