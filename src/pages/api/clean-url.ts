import type { APIRoute } from 'astro';
import site from '../../data/site.json';

export const prerender = false;

/**
 * Sends a URL that carried a legacy query string (?amp, ?add-to-cart=…) to
 * its bare path with a 301. Vercel's routing table reaches this endpoint
 * instead of answering with a Location header itself, because a Location
 * header there keeps the original query string and loops.
 *
 * Only a same-site path is accepted, so the endpoint cannot be used as an
 * open redirect.
 */
export const GET: APIRoute = ({ url }) => {
  const raw = url.searchParams.get('p') || '/';
  const safe = /^\/(?!\/)[A-Za-z0-9._~!$&'()*+,;=:@%/-]*$/.test(raw) && !raw.includes('..') ? raw : '/';
  const target = new URL(safe, site.url);
  return new Response(null, {
    status: 301,
    headers: {
      Location: target.href,
      'Cache-Control': 'public, max-age=86400',
      'X-Robots-Tag': 'noindex',
    },
  });
};
