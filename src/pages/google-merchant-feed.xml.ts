import type { APIRoute } from 'astro';
import items from '../data/gmc-items.json';
import site from '../data/site.json';

/**
 * Google Merchant Center product feed.
 *
 * Replaces the WooCommerce Content API sync after the WordPress migration.
 * Every attribute (ids `gla_<post-id>`, titles, $0.40 prices, availability,
 * brand/mpn, image URLs, descriptions) is carried over EXACTLY from the
 * Merchant Center export of the currently-approved items, so the existing
 * offers update in place — nothing is re-created and nothing changes shape.
 * Legacy /wp-content/uploads/ image URLs keep working via a 301 to
 * /images/uploads/ configured in scripts/patch-vercel-config.mjs.
 */

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export const GET: APIRoute = () => {
  const xmlItems = items
    .map((i) => {
      const extra = i.additional_image_links
        .map((u) => `    <g:additional_image_link>${esc(u)}</g:additional_image_link>`)
        .join('\n');
      return `  <item>
    <g:id>${esc(i.id)}</g:id>
    <g:title>${esc(i.title)}</g:title>
    <g:description>${esc(i.description)}</g:description>
    <g:link>${esc(i.link)}</g:link>
    <g:image_link>${esc(i.image_link)}</g:image_link>
${extra ? extra + '\n' : ''}    <g:price>${esc(i.price)}</g:price>
    <g:availability>${esc(i.availability)}</g:availability>
    <g:condition>${esc(i.condition)}</g:condition>
    <g:brand>${esc(i.brand)}</g:brand>
    <g:mpn>${esc(i.mpn)}</g:mpn>
    <g:identifier_exists>${esc(i.identifier_exists)}</g:identifier_exists>
${i.product_type ? `    <g:product_type>${esc(i.product_type)}</g:product_type>\n` : ''}  </item>`;
    })
    .join('\n');

  const body = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
  <title>The Soap Packaging</title>
  <link>${site.url}/</link>
  <description>Custom soap boxes, labels and bath bomb packaging — product feed for Google Merchant Center.</description>
${xmlItems}
</channel>
</rss>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
