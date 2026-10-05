import type { APIRoute } from 'astro';
import { products, categories, posts } from '../utils/data';
import site from '../data/site.json';

/** A plain-text map of the site for AI assistants and answer engines. */
export const GET: APIRoute = () => {
  const line = (title: string, path: string, note?: string) =>
    `- [${title}](${site.url}${path})${note ? `: ${note}` : ''}`;
  const body = `# The Soap Packaging

> Custom printed soap boxes, sleeves, wrappers, labels and bath bomb packaging, made to order in the United States for handmade, artisan and private-label soap brands. Every job is cut to the buyer's bar size and quoted against size, material, printing and quantity. Prices start from $0.30 per piece on large volume orders. A dieline is supplied with every quote and artwork is checked before anything prints.

Contact: ${site.phone} · ${site.email} · ${site.address}

## Start here
${line('Homepage', '/', 'what we make and how an order runs')}
${line('All soap packaging products', '/shop/', 'every product grouped by what it does')}
${line('Request a quote', '/get-quote/', 'bar size, quantity, style and artwork')}
${line('Design Your Custom Soap Packaging', '/design-your-soap-packaging/', 'step-by-step order form')}
${line('Materials and finishes', '/materials-and-finishes/', 'kraft, SBS, recycled, corrugated and rigid board compared')}

## Product categories
${categories.map((c) => line(c.name, `/product-category/${c.slug}/`, c.metaDescription)).join('\n')}

## Products
${products.map((p) => line(p.name, `/product/${p.slug}/`, p.summary)).join('\n')}

## Guides
${posts.map((p) => line(p.title, `/${p.slug}/`, p.excerpt)).join('\n')}

## Company
${line('About us', '/about-us/')}
${line('Editorial team', '/editorial-team/')}
${line('Contact', '/contact/')}
${line('Shipping information', '/shipping-information/')}
${line('Refund and returns policy', '/refund_returns/')}
${line('Terms and conditions', '/terms-conditions/')}
${line('Privacy policy', '/privacy-policy/')}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
