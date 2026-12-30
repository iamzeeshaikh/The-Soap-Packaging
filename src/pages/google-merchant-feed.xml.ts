import type { APIRoute } from 'astro';
import items from '../data/gmc-items.json';
import site from '../data/site.json';
import { productBySlug, categoryBySlug } from '../utils/data';

/**
 * Google Merchant Center product feed.
 *
 * Replaces the WooCommerce Content API sync after the WordPress migration.
 *
 * Every *identifying* attribute is carried over exactly from the Merchant
 * Center export of the currently-approved items — ids (`gla_<post-id>`), mpn,
 * landing-page links, image URLs, prices, availability, condition, brand and
 * product_type. Those are what tie a feed row to an existing approved offer, so
 * changing any of them would re-create the offer instead of updating it.
 *
 * Descriptions are the exception. The exported copy still contained claims that
 * have been removed from the site — food-safe, moisture-resistant,
 * biodegradable, compostable, FDA, free shipping, 24/7 — and Merchant Center
 * requires the feed to match the landing page. They are therefore regenerated
 * from the same product data the page renders, so the two can never drift.
 *
 * Legacy /wp-content/uploads/ image URLs keep working via a 301 to
 * /images/uploads/ configured in scripts/patch-vercel-config.mjs.
 *
 * Items added after the migration (ids starting `tsp_`) are made-to-order
 * packaging with no GTIN and no manufacturer part number, so they carry
 * identifier_exists "no" and no mpn. The carried-over items keep the mpn and
 * identifier_exists values they were approved with.
 */

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const plain = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&mdash;/g, '—')
    .replace(/&amp;/g, '&')
    .replace(/&times;/g, '×')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Feed copy built from what the landing page actually says.
 *
 * `lead` is an optional opening sentence kept per item in gmc-items.json
 * (`description_lead`). It names the product and its main options up front,
 * using only facts from that product's own specification sheet, and the page
 * copy follows it unchanged.
 */
function descriptionFor(link: string, fallback: string, lead?: string): string {
  const productMatch = link.match(/\/product\/([^/]+)\/$/);
  if (productMatch) {
    const p = productBySlug.get(productMatch[1]);
    if (p) {
      const parts = [p.summary, plain(p.intro), ...p.sections.slice(0, 2).map((s) => `${s.h}. ${plain(s.body)}`)];
      if (lead) parts.unshift(lead);
      return parts.join(' ').slice(0, 4800);
    }
  }

  const categoryMatch = link.match(/\/product-category\/([^/]+)\/$/);
  if (categoryMatch) {
    const c = categoryBySlug.get(categoryMatch[1]);
    if (c) {
      const parts = [plain(c.intro), ...c.guidance.slice(0, 2).map((g) => `${g.h}. ${plain(g.body)}`)];
      return parts.join(' ').slice(0, 4800);
    }
  }

  return plain(fallback).slice(0, 4800);
}

export const GET: APIRoute = () => {
  const xmlItems = items
    .map((i) => {
      const extra = i.additional_image_links
        .map((u) => `    <g:additional_image_link>${esc(u)}</g:additional_image_link>`)
        .join('\n');
      return `  <item>
    <g:id>${esc(i.id)}</g:id>
    <g:title>${esc(i.title)}</g:title>
    <g:description>${esc(descriptionFor(i.link, i.description, (i as { description_lead?: string }).description_lead))}</g:description>
    <g:link>${esc(i.link)}</g:link>
    <g:image_link>${esc(i.image_link)}</g:image_link>
${extra ? extra + '\n' : ''}    <g:price>${esc(i.price)}</g:price>
    <g:availability>${esc(i.availability)}</g:availability>
    <g:condition>${esc(i.condition)}</g:condition>
    <g:brand>${esc(i.brand)}</g:brand>
${(i as { mpn?: string }).mpn ? `    <g:mpn>${esc((i as { mpn?: string }).mpn!)}</g:mpn>\n` : ''}    <g:identifier_exists>${esc(i.identifier_exists)}</g:identifier_exists>
${i.product_type ? `    <g:product_type>${esc(i.product_type)}</g:product_type>\n` : ''}${
        (i as { google_product_category?: string }).google_product_category
          ? `    <g:google_product_category>${esc((i as { google_product_category?: string }).google_product_category!)}</g:google_product_category>\n`
          : ''
      }  </item>`;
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
