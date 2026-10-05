import type { APIRoute } from 'astro';
import site from '../data/site.json';

/**
 * Note on AI crawlers: they are deliberately not blocked here. If GPTBot,
 * ClaudeBot or Google-Extended ever appear as disallowed on the live site,
 * the rule is coming from Cloudflare's managed robots.txt at the zone level,
 * not from this file — it has to be turned off in the Cloudflare dashboard.
 */
export const GET: APIRoute = () => {
  const body = `User-agent: *
Allow: /

# Endpoints and pages with no search value
Disallow: /api/
Disallow: /thank-you/
Disallow: /category/

# Legacy WordPress surfaces — these return 410 Gone
Disallow: /wp-admin/
Disallow: /wp-includes/
Disallow: /wp-json/
Disallow: /xmlrpc.php


Sitemap: ${site.url}/sitemap.xml
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
