/**
 * Core Web Vitals and transfer weight, measured in Chromium against the built
 * output. LCP and CLS come from the real PerformanceObserver entries; INP is
 * approximated by measuring the main-thread cost of the primary interaction on
 * each page, since INP needs field input to measure properly.
 *
 *   node scripts/perf.mjs [baseUrl]
 */
import { chromium } from 'playwright';

const base = process.argv[2] || 'http://localhost:4791';
const PAGES = [
  ['home', '/'],
  ['product', '/product/soap-sleeve-packaging/'],
  ['category', '/product-category/custom-soap-boxes/'],
  ['shop', '/shop/'],
  ['article', '/how-to-measure-a-soap-bar-for-custom-packaging/'],
  ['configurator', '/packaging-configurator/'],
];

// Roughly a mid-tier phone on a good 4G connection.
const MOBILE = { width: 390, height: 844 };
const THROTTLE = { latency: 40, downloadThroughput: (10 * 1024 * 1024) / 8, uploadThroughput: (3 * 1024 * 1024) / 8 };

const browser = await chromium.launch();
const rows = [];

for (const [name, url] of PAGES) {
  const ctx = await browser.newContext({ viewport: MOBILE, deviceScaleFactor: 2 });
  const page = await ctx.newPage();

  const bytes = { total: 0, js: 0, css: 0, img: 0, font: 0 };
  page.on('response', async (res) => {
    try {
      const buf = await res.body();
      const type = res.request().resourceType();
      bytes.total += buf.length;
      if (type === 'script') bytes.js += buf.length;
      else if (type === 'stylesheet') bytes.css += buf.length;
      else if (type === 'image') bytes.img += buf.length;
      else if (type === 'font') bytes.font += buf.length;
    } catch {
      /* redirects and aborted requests have no body */
    }
  });

  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.emulateNetworkConditions', { offline: false, ...THROTTLE });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });

  await page.addInitScript(() => {
    window.__lcp = 0;
    window.__cls = 0;
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) window.__lcp = e.startTime;
    }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => {
      for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value;
    }).observe({ type: 'layout-shift', buffered: true });
  });

  await page.goto(base + url, { waitUntil: 'load' });
  // Let late-arriving images settle so any shift they cause is counted.
  await page.evaluate(() => new Promise((r) => setTimeout(r, 2500)));

  const m = await page.evaluate(() => {
    const nav = performance.getEntriesByType('navigation')[0];
    const fcp = performance.getEntriesByName('first-contentful-paint')[0];
    return {
      lcp: Math.round(window.__lcp),
      cls: Number(window.__cls.toFixed(4)),
      fcp: Math.round(fcp?.startTime || 0),
      ttfb: Math.round(nav?.responseStart || 0),
      domNodes: document.querySelectorAll('*').length,
    };
  });

  // Interaction cost: time from click to the next paint, on the busiest
  // interactive element each page has.
  const target =
    name === 'configurator' ? '.tile input' : name === 'product' ? '.gallery-thumbs button' : 'summary, .btn';
  let inp = null;
  const el = await page.$(target);
  if (el) {
    inp = await page.evaluate(async (sel) => {
      const node = document.querySelector(sel);
      if (!node) return null;
      const t0 = performance.now();
      node.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      return Math.round(performance.now() - t0);
    }, target);
  }

  rows.push({ page: name, ...m, inp, ...Object.fromEntries(Object.entries(bytes).map(([k, v]) => [k, Math.round(v / 1024)])) });
  await ctx.close();
}

await browser.close();

const pad = (s, n) => String(s).padEnd(n);
console.log('\nMobile, 4× CPU throttle, ~10 Mbps\n');
console.log(
  pad('page', 14) + pad('LCP', 8) + pad('CLS', 9) + pad('FCP', 8) + pad('INP~', 7) +
  pad('DOM', 7) + pad('total', 8) + pad('js', 7) + pad('css', 7) + pad('img', 7),
);
console.log('-'.repeat(80));
for (const r of rows) {
  const flag = r.lcp > 2500 || r.cls > 0.1 ? '  <-- over budget' : '';
  console.log(
    pad(r.page, 14) + pad(`${r.lcp}ms`, 8) + pad(r.cls, 9) + pad(`${r.fcp}ms`, 8) +
    pad(r.inp == null ? '—' : `${r.inp}ms`, 7) + pad(r.domNodes, 7) +
    pad(`${r.total}K`, 8) + pad(`${r.js}K`, 7) + pad(`${r.css}K`, 7) + pad(`${r.img}K`, 7) + flag,
  );
}

const over = rows.filter((r) => r.lcp > 2500 || r.cls > 0.1);
console.log(`\nTargets: LCP < 2500ms, CLS < 0.1 — ${over.length ? `${over.length} page(s) over` : 'all pages within budget'}\n`);
process.exit(over.length ? 1 : 0);
