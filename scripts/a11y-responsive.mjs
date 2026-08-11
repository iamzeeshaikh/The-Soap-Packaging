/**
 * Accessibility (axe-core, WCAG 2.2 AA) and responsive checks across the
 * breakpoints the brief lists, plus keyboard reachability of the primary flows.
 *
 *   node scripts/a11y-responsive.mjs [baseUrl]
 */
import { chromium } from 'playwright';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const axePath = require.resolve('axe-core');
const base = process.argv[2] || 'http://localhost:4791';

const PAGES = [
  ['home', '/'],
  ['shop', '/shop/'],
  ['category', '/product-category/custom-soap-boxes/'],
  ['product', '/product/soap-sleeve-packaging/'],
  ['configurator', '/packaging-configurator/'],
  ['quote', '/get-quote/'],
  ['article', '/how-to-measure-a-soap-bar-for-custom-packaging/'],
  ['blog', '/our-blog/'],
  ['contact', '/contact/'],
  ['materials', '/materials-and-finishes/'],
  ['policy', '/refund_returns/'],
  ['thankyou', '/thank-you/'],
  ['404', '/404.html'],
];

const WIDTHS = [320, 375, 390, 430, 768, 1024, 1280, 1440];

const browser = await chromium.launch();
const violations = [];
const overflows = [];
const touchIssues = [];

// --- axe on each page, desktop and mobile ----------------------------------
for (const [name, url] of PAGES) {
  for (const [label, w, h] of [['desktop', 1280, 900], ['mobile', 390, 844]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.goto(base + url, { waitUntil: 'domcontentloaded' });
    await page.addScriptTag({ path: axePath });
    const res = await page.evaluate(async () =>
      // @ts-ignore - axe is injected above
      await window.axe.run(document, {
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] },
      }),
    );
    for (const v of res.violations) {
      violations.push({
        page: `${name}/${label}`,
        id: v.id,
        impact: v.impact,
        nodes: v.nodes.length,
        help: v.help,
        sample: v.nodes[0]?.html?.slice(0, 90),
      });
    }
    await page.close();
  }
}

// --- horizontal overflow at every breakpoint -------------------------------
for (const [name, url] of PAGES) {
  for (const w of WIDTHS) {
    const page = await browser.newPage({ viewport: { width: w, height: 900 } });
    await page.goto(base + url, { waitUntil: 'domcontentloaded' });
    const scrolled = await page.evaluate(() => {
      window.scrollTo(9999, 0);
      const x = window.scrollX;
      window.scrollTo(0, 0);
      return x;
    });
    if (scrolled > 0) overflows.push({ page: name, width: w, scrolledBy: scrolled });
    await page.close();
  }
}

// --- touch target size on mobile -------------------------------------------
for (const [name, url] of PAGES) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(base + url, { waitUntil: 'domcontentloaded' });
  const small = await page.evaluate(() => {
    const out = [];
    document.querySelectorAll('a, button, input, select, textarea, summary').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;

      // WCAG 2.2 target size (minimum), 24×24 CSS px, with the two exceptions
      // the success criterion itself grants:
      //   - Inline: a target inside a sentence or block of text.
      //   - Anything hidden from assistive technology is not a target at all
      //     (this is how the spam honeypots present).
      if (el.closest('[aria-hidden="true"], .visually-hidden')) return;

      // A custom radio/checkbox hides the native input and styles a label as
      // the control. The label is the actual target, so measure that instead.
      if (el.tagName === 'INPUT' && ['radio', 'checkbox'].includes(el.type)) {
        const label = el.closest('label');
        if (label) {
          const lr = label.getBoundingClientRect();
          if (lr.width >= 24 && lr.height >= 24) return;
        }
      }
      const parent = el.parentElement;
      const inline =
        parent && ['P', 'LI', 'SPAN', 'TD', 'DD', 'FIGCAPTION'].includes(parent.tagName) &&
        (parent.textContent || '').trim().length > (el.textContent || '').trim().length + 12;
      if (inline) return;

      if (r.width < 24 || r.height < 24) {
        out.push({ tag: el.tagName.toLowerCase(), w: Math.round(r.width), h: Math.round(r.height),
                   text: (el.textContent || '').trim().slice(0, 30) });
      }
    });
    return out;
  });
  small.forEach((s) => touchIssues.push({ page: name, ...s }));
  await page.close();
}

// --- keyboard reachability of the primary conversion path ------------------
const kb = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await kb.goto(base + '/product/soap-sleeve-packaging/', { waitUntil: 'domcontentloaded' });
const keyboard = await kb.evaluate(() => {
  const focusable = [...document.querySelectorAll(
    'a[href], button:not([disabled]), input:not([type=hidden]), select, textarea, summary, [tabindex]:not([tabindex="-1"])',
  )].filter((el) => el.getBoundingClientRect().width > 0);
  return {
    total: focusable.length,
    skipLinkFirst: focusable[0]?.classList.contains('skip-link'),
    quoteFormReachable: focusable.some((el) => el.closest('form[data-quote-form]')),
    galleryTabsReachable: focusable.some((el) => el.closest('.gallery-thumbs')),
  };
});
await kb.close();
await browser.close();

// --- report ----------------------------------------------------------------
const byId = new Map();
for (const v of violations) byId.set(v.id, [...(byId.get(v.id) || []), v]);

console.log(`\n=== ACCESSIBILITY (axe-core, ${PAGES.length} pages × 2 viewports) ===`);
if (!violations.length) console.log('  no violations');
for (const [id, list] of byId) {
  const impact = list[0].impact;
  console.log(`  [${impact}] ${id} — ${list[0].help}`);
  console.log(`      ${list.length} occurrence(s); e.g. ${list[0].page}: ${list[0].sample}`);
}

console.log(`\n=== HORIZONTAL OVERFLOW (${WIDTHS.join(', ')}px) ===`);
console.log(overflows.length ? JSON.stringify(overflows, null, 1) : '  none at any breakpoint');

console.log('\n=== TOUCH TARGETS < 24×24 (390px) ===');
console.log(touchIssues.length ? JSON.stringify(touchIssues.slice(0, 10), null, 1) : '  none');

console.log('\n=== KEYBOARD ===');
console.log(' ', JSON.stringify(keyboard));

const serious = violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
console.log(`\n${serious.length} serious/critical a11y violations, ${overflows.length} overflow, ${touchIssues.length} small targets\n`);
process.exit(serious.length || overflows.length ? 1 : 0);
