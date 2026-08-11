/**
 * Contextual internal-link audit over the built HTML.
 *
 * Only links inside prose count. Navigation, breadcrumbs, cards, footers and
 * buttons are structural and are excluded — counting them would flag every
 * page for the header alone.
 *
 * Rules checked:
 *   - at most one contextual link per section (<section>, or per <h2> block)
 *   - descriptive anchor text, 2–9 words, never "click here" / "read more"
 *   - no destination linked twice from the same page
 *   - no contextual link to a noindexed page
 *   - every internal target resolves to a built page
 */
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const staticDir = path.join(root, '.vercel', 'output', 'static');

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
const built = new Set(pages.map((p) => p.url));
const noindexed = new Set(
  pages.filter((p) => /name="robots"[^>]*noindex/.test(p.html)).map((p) => p.url),
);

const GENERIC = [
  'click here', 'here', 'read more', 'learn more', 'more', 'this', 'this page',
  'view', 'explore', 'see more', 'find out more', 'link', 'website',
];

const issues = [];
const stats = { pages: 0, contextual: 0 };

for (const p of pages) {
  // Body content only: strip the shell and every card/button/nav construct.
  let body = p.html
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<style[\s\S]*?<\/style>/g, '')
    .replace(/<header[\s\S]*?<\/header>/g, '')
    .replace(/<footer[\s\S]*?<\/footer>/g, '')
    .replace(/<nav[\s\S]*?<\/nav>/g, '')
    .replace(/<a[^>]*class="[^"]*(?:btn|p-card|type-card|ind-card|post-card|lead-post|link-arrow|jump|float-wa)[^"]*"[\s\S]*?<\/a>/g, '')
    .replace(/<div class="sticky-cta[\s\S]*?<\/div>/g, '');

  stats.pages++;

  // A deliberate index (a <ul>/<ol> of links, or an FAQ accordion where each
  // <details> is its own answer) is not prose. Those are pulled out and checked
  // for anchor quality and broken targets, but exempted from the per-section
  // cap — otherwise every list of guides reads as an over-linked paragraph.
  const listed = [];
  body = body.replace(/<(ul|ol)\b[\s\S]*?<\/\1>/g, (m) => {
    listed.push(m);
    return ' ';
  });
  body = body.replace(/<details\b[\s\S]*?<\/details>/g, (m) => {
    listed.push(m);
    return ' ';
  });

  // Split into sections so "one link per section" can be measured. An h2 or an
  // h3 both start a content section — a subsection under a heading is still a
  // section for the purposes of the one-link rule.
  const chunks = body.split(/<h[23][\s>]/).filter(Boolean);

  const seenTargets = new Map();

  chunks.forEach((chunk, ci) => {
    const links = [...chunk.matchAll(/<a\b[^>]*href="(\/[^"#?]*)"[^>]*>([\s\S]*?)<\/a>/g)];
    const contextual = links.filter(([, href]) => !href.startsWith('/api/'));

    if (contextual.length > 1) {
      issues.push({
        page: p.url,
        code: 'too-many-in-section',
        detail: `section ${ci} has ${contextual.length}: ${contextual.map((m) => m[1]).join(', ')}`,
      });
    }

    for (const [, href, rawText] of contextual) {
      stats.contextual++;
      const anchor = rawText.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      const words = anchor.split(' ').filter(Boolean).length;

      if (!built.has(href)) issues.push({ page: p.url, code: 'broken', detail: href });
      if (noindexed.has(href)) issues.push({ page: p.url, code: 'links-to-noindex', detail: href });
      if (GENERIC.includes(anchor.toLowerCase())) {
        issues.push({ page: p.url, code: 'generic-anchor', detail: `"${anchor}" → ${href}` });
      }
      if (words < 2) issues.push({ page: p.url, code: 'anchor-too-short', detail: `"${anchor}" → ${href}` });
      if (words > 9) issues.push({ page: p.url, code: 'anchor-too-long', detail: `"${anchor}" (${words} words)` });

      seenTargets.set(href, (seenTargets.get(href) || 0) + 1);
    }
  });

  // Anchor quality and target validity still apply inside lists.
  for (const block of listed) {
    for (const [, href, rawText] of block.matchAll(/<a\b[^>]*href="(\/[^"#?]*)"[^>]*>([\s\S]*?)<\/a>/g)) {
      if (href.startsWith('/api/')) continue;
      stats.contextual++;
      const anchor = rawText.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      if (!built.has(href)) issues.push({ page: p.url, code: 'broken', detail: href });
      if (noindexed.has(href)) issues.push({ page: p.url, code: 'links-to-noindex', detail: href });
      if (GENERIC.includes(anchor.toLowerCase())) {
        issues.push({ page: p.url, code: 'generic-anchor', detail: `"${anchor}" → ${href}` });
      }
      seenTargets.set(href, (seenTargets.get(href) || 0) + 1);
    }
  }

  for (const [href, n] of seenTargets) {
    if (n > 1) issues.push({ page: p.url, code: 'repeated-target', detail: `${href} linked ${n}×` });
  }
}

// Inbound contextual links per page — an indexable page with none is weakly
// connected even if navigation reaches it.
const inbound = new Map(pages.map((p) => [p.url, 0]));
for (const p of pages) {
  const body = p.html
    .replace(/<header[\s\S]*?<\/header>/g, '')
    .replace(/<footer[\s\S]*?<\/footer>/g, '')
    .replace(/<nav[\s\S]*?<\/nav>/g, '');
  for (const m of body.matchAll(/href="(\/[^"#?]*)"/g)) {
    if (m[1] !== p.url && inbound.has(m[1])) inbound.set(m[1], inbound.get(m[1]) + 1);
  }
}
const weak = [...inbound].filter(([u, n]) => n === 0 && !noindexed.has(u) && u !== '/');

const by = new Map();
for (const i of issues) by.set(i.code, [...(by.get(i.code) || []), i]);

console.log(`\nScanned ${stats.pages} pages, ${stats.contextual} contextual links\n`);
if (!issues.length) console.log('No linking-rule violations.\n');
for (const [code, list] of by) {
  console.log(`${code} (${list.length})`);
  list.slice(0, 10).forEach((i) => console.log(`   ${i.page}  ${i.detail}`));
  if (list.length > 10) console.log(`   …${list.length - 10} more`);
  console.log('');
}
if (weak.length) {
  console.log(`Pages with no inbound body link (${weak.length}):`);
  weak.forEach(([u]) => console.log(`   ${u}`));
}

process.exit(issues.length ? 1 : 0);
