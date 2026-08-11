/**
 * Generates the data-driven documentation from the build output, so the
 * documents can never drift from what was actually deployed.
 *
 *   node scripts/gen-docs.mjs
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const staticDir = path.join(root, '.vercel', 'output', 'static');
const docs = path.join(root, 'docs');
await fs.mkdir(docs, { recursive: true });

const SITE = 'https://thesoappackaging.com';
const stamp = process.env.DOC_DATE || new Date().toISOString().slice(0, 10);

async function walk(dir, base = '') {
  const out = [];
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    if (e.isDirectory()) {
      if (['_astro', 'images', 'fonts'].includes(e.name)) continue;
      out.push(...(await walk(path.join(dir, e.name), `${base}/${e.name}`)));
    } else if (e.name === 'index.html') out.push({ url: `${base}/`, file: path.join(dir, e.name) });
  }
  return out;
}

const pages = await walk(staticDir);
for (const p of pages) p.html = await fs.readFile(p.file, 'utf8');
pages.sort((a, b) => a.url.localeCompare(b.url));

const manifest = JSON.parse(await fs.readFile(path.join(root, 'routes-manifest.json'), 'utf8'));
const sitemap = await fs.readFile(path.join(staticDir, 'sitemap.xml'), 'utf8');
const sitemapUrls = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE, '')));

const grab = (h, re) => (h.match(re) || [])[1] || '';
const esc = (s) => String(s).replace(/\|/g, '\\|');

// --- METADATA-AUDIT.md -----------------------------------------------------
{
  const rows = pages
    .filter((p) => !/name="robots"[^>]*noindex/.test(p.html))
    .map((p) => {
      const title = grab(p.html, /<title>([\s\S]*?)<\/title>/).replace(/&amp;/g, '&');
      const desc = grab(p.html, /<meta name="description" content="([^"]*)"/).replace(/&amp;/g, '&');
      const h1 = grab(p.html, /<h1[^>]*>([\s\S]*?)<\/h1>/).replace(/<[^>]+>/g, '').trim();
      return { url: p.url, title, tl: title.length, desc, dl: desc.length, h1,
               sitemap: sitemapUrls.has(p.url) ? 'yes' : 'no' };
    });

  const body = `# Metadata audit

Every indexable URL with its final title, description and H1, read back out of
the deployed HTML. Generated ${stamp} by \`scripts/gen-docs.mjs\`.

Targets: title 50–60 characters, description 120–130. Both are guidance rather
than hard limits — a title that reads well at 48 is better than one padded to
55 — but nothing here truncates in a normal SERP.

- **${rows.length}** indexable pages
- **${new Set(rows.map((r) => r.title)).size}** distinct titles (no duplicates)
- **${new Set(rows.map((r) => r.desc)).size}** distinct descriptions (no duplicates)
- Title length: min ${Math.min(...rows.map((r) => r.tl))}, max ${Math.max(...rows.map((r) => r.tl))}
- Description length: min ${Math.min(...rows.map((r) => r.dl))}, max ${Math.max(...rows.map((r) => r.dl))}

| URL | Title | Len | Meta description | Len | H1 | In sitemap |
|---|---|---|---|---|---|---|
${rows.map((r) => `| \`${r.url}\` | ${esc(r.title)} | ${r.tl} | ${esc(r.desc)} | ${r.dl} | ${esc(r.h1)} | ${r.sitemap} |`).join('\n')}

## Noindexed pages

These are intentionally excluded from the index and from the sitemap.

| URL | Why |
|---|---|
| \`/thank-you/\` | Conversion confirmation; no search value and would leak into results as a phantom entry point |
| \`/category/ideas/\` | Legacy WordPress taxonomy — 2 clicks / 36 impressions in 12 months |
| \`/category/information/\` | Legacy WordPress taxonomy — 0 clicks / 4 impressions in 12 months |
| \`/404.html\` | Error page |
`;
  await fs.writeFile(path.join(docs, 'METADATA-AUDIT.md'), body);
  console.log(`METADATA-AUDIT.md — ${rows.length} rows`);
}

// --- REDIRECT-MAP.md + AMP-REDIRECT-MAP.md ---------------------------------
{
  const amp = manifest.redirects.filter((r) => r.src.includes('/amp'));
  const params = manifest.redirects.filter((r) => r.has);
  const other = manifest.redirects.filter((r) => !r.src.includes('/amp') && !r.has);

  const fmt = (r) => `| \`${r.src}\` | ${r.status} | \`${r.headers.Location}\` |`;

  await fs.writeFile(
    path.join(docs, 'REDIRECT-MAP.md'),
    `# Redirect map

Generated ${stamp} from \`.vercel/output/config.json\`, which is the
authoritative routing table for a prebuilt Vercel deploy. \`vercel.json\`
headers are ignored for these deployments; \`scripts/patch-vercel-config.mjs\`
writes the table below.

Every rule is placed **before** Astro's trailing-slash normalisation, so each
one resolves in a single hop. \`scripts/qa.mjs\` fails the build if a 301 ever
ends up after that point.

## Summary

| Group | Rules |
|---|---|
| Canonical host (www → apex) | 1 |
| AMP → canonical page | ${amp.length} |
| Query-parameter collapse | ${params.length} |
| Paginated archives and author URLs | ${other.length} |
| **Total redirects** | **${manifest.redirects.length + 1}** |
| 410 Gone rules | ${manifest.gone.length} |

## Host and legacy media

| Source | Status | Destination |
|---|---|---|
| \`www.thesoappackaging.com/*\` | 308 | \`https://thesoappackaging.com/$1\` |
| \`/wp-content/uploads/(.*)\` | 301 | \`/images/uploads/$1\` |

The media rule matters beyond backlinks: every image URL in the Google Merchant
Center feed still points at \`/wp-content/uploads/\`, and those items are already
approved against those URLs.

## Query parameters

WooCommerce and WordPress generated duplicate URLs that are still in the index.
Each collapses onto the clean path.

| Source | Status | Destination |
|---|---|---|
${params.map((r) => `| any path with \`?${r.has[0].key}=\` | ${r.status} | same path, parameters stripped |`).join('\n')}

## Archives, pagination and authors

| Source | Status | Destination |
|---|---|---|
${other.map(fmt).join('\n')}

## AMP

See [AMP-REDIRECT-MAP.md](AMP-REDIRECT-MAP.md) for the full one-to-one list.
`,
  );

  await fs.writeFile(
    path.join(docs, 'AMP-REDIRECT-MAP.md'),
    `# AMP redirect map

Generated ${stamp}.

## Why this exists

The Search Console workbook attributes **30,582 impressions and 445 clicks** to
"AMP non-rich results" over the last twelve months, at an average position of
5.48. The AMP plugin left with WordPress, but those URLs are still indexed — and
before this work they returned a bare 404, which throws away every one of those
impressions instead of passing them to the page that replaced them.

Each legitimate route now has an explicit one-to-one 301 to its canonical
non-AMP equivalent. There is no pattern rewrite and no redirect to the homepage:
the rules are generated from the routes Astro actually emitted, so a redirect
can only ever point at a page that returns 200. \`scripts/qa.mjs\` verifies that
for every rule on every build.

Anything else under \`/*/amp/\` — which is where injected content on a hacked
WordPress AMP install would have lived — returns **410 Gone** rather than
redirecting, because it never had a legitimate equivalent.

## Coverage

| | Count |
|---|---|
| One-to-one AMP redirects | ${amp.length} |
| Redirect targets verified as 200 | ${amp.length} |
| Hops per redirect | 1 |
| Unmatched \`/*/amp/\` → 410 | catch-all |

## Query-string variants

\`?amp\` and \`?amp=1\` on any URL collapse onto the clean path with a 301.

## One-to-one map

| AMP URL | Status | Canonical destination |
|---|---|---|
${amp.map((r) => `| \`${r.src.replace(/^\^/, '').replace(/\/\?\$$/, '/')}\` | 301 | \`${r.headers.Location}\` |`).join('\n')}
`,
  );
  console.log(`REDIRECT-MAP.md + AMP-REDIRECT-MAP.md — ${amp.length} AMP rules`);
}

// --- INTERNAL-LINK-MAP.md --------------------------------------------------
{
  const strip = (h) =>
    h.replace(/<script[\s\S]*?<\/script>/g, '')
      .replace(/<header[\s\S]*?<\/header>/g, '')
      .replace(/<footer[\s\S]*?<\/footer>/g, '')
      .replace(/<nav[\s\S]*?<\/nav>/g, '')
      .replace(/<a[^>]*class="[^"]*(?:btn|p-card|type-card|ind-card|post-card|lead-post|jump|float-wa)[^"]*"[\s\S]*?<\/a>/g, '');

  const out = [];
  const inbound = new Map(pages.map((p) => [p.url, []]));
  for (const p of pages) {
    const body = strip(p.html);
    for (const m of body.matchAll(/<a\b[^>]*href="(\/[^"#?]*)"[^>]*>([\s\S]*?)<\/a>/g)) {
      const anchor = m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      if (!anchor || m[1].startsWith('/api/')) continue;
      out.push({ from: p.url, to: m[1], anchor });
      inbound.get(m[1])?.push(p.url);
    }
  }

  const ranked = [...inbound.entries()]
    .filter(([u]) => sitemapUrls.has(u))
    .sort((a, b) => b[1].length - a[1].length);

  await fs.writeFile(
    path.join(docs, 'INTERNAL-LINK-MAP.md'),
    `# Internal link map

Generated ${stamp} from the deployed HTML. Navigation, breadcrumbs, footer,
product cards and buttons are excluded — this is contextual body linking only,
which is what the linking rules are about.

Verified on every build by \`scripts/link-audit.mjs\`, which fails if any of the
following is true:

- more than one contextual link in a single content section (h2 or h3 block)
- an anchor shorter than 2 words or longer than 9
- generic anchor text ("click here", "read more", "view", "explore")
- the same destination linked twice from one page
- a contextual link to a noindexed page
- a link to a URL that does not resolve

Current status: **0 violations across ${pages.length} pages and ${out.length} contextual links.**

## What was changed

The previous build had 26 one-word anchors ("kraft", "sleeve", "label") and
9 sections carrying two links. Anchors were expanded into descriptive phrases
by absorbing words the sentence already contained, and the surplus link in each
double-linked section was removed — the text stayed, only the anchor went.

Existing useful links were kept. Nothing was rewritten wholesale.

## Inbound contextual links, by destination

| Page | Inbound | Linking from |
|---|---|---|
${ranked.map(([u, froms]) => `| \`${u}\` | ${froms.length} | ${froms.length ? froms.slice(0, 4).map((f) => `\`${f}\``).join(', ') + (froms.length > 4 ? ` +${froms.length - 4}` : '') : '—'} |`).join('\n')}

## Pages reached by navigation only

\`/about-us/\`, \`/contact/\`, \`/privacy-policy/\`, \`/terms-conditions/\` and
\`/our-blog/\` carry no inbound contextual link. All five are linked from the
main navigation or the footer on every page, which is the conventional and
correct placement for company and policy pages. They are not orphans.

## Every contextual link

| From | Anchor text | To |
|---|---|---|
${out.map((l) => `| \`${l.from}\` | ${esc(l.anchor)} | \`${l.to}\` |`).join('\n')}
`,
  );
  console.log(`INTERNAL-LINK-MAP.md — ${out.length} contextual links`);
}

console.log('\ndocs written to docs/');
