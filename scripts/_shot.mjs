import { chromium } from 'playwright';
const [outDir, base, ...rest] = process.argv.slice(2);
const pages = rest.map((s) => s.split('='));
const b = await chromium.launch();
for (const [name, path] of pages) {
  for (const [vp, w, h] of [['desktop', 1440, 900], ['mobile', 390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    const errs = [];
    p.on('console', (m) => m.type() === 'error' && errs.push(m.text()));
    p.on('pageerror', (e) => errs.push('PAGEERROR ' + e.message));
    try { await p.goto(base + path, { waitUntil: 'networkidle', timeout: 30000 }); } catch (e) { errs.push('NAV ' + e.message); }
    // horizontal overflow check
    // Scroll the page so anything gated on IntersectionObserver has revealed
    // before the full-page capture.
    await p.evaluate(async () => {
      const step = window.innerHeight;
      for (let y = 0; y < document.body.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 90));
      }
      window.scrollTo(0, 0);
      await new Promise((r) => setTimeout(r, 250));
      // Bounded: a lazy image below the fold may legitimately never decode.
      await Promise.race([
        Promise.all([...document.images].filter((i) => !i.complete).map((i) => i.decode().catch(() => {}))),
        new Promise((r) => setTimeout(r, 2000)),
      ]);
    });

    // Real horizontal scrollability, not scrollWidth: `overflow-x: clip`
    // leaves scrollWidth wide while making the page genuinely unscrollable.
    const overflow = await p.evaluate(() => {
      window.scrollTo(9999, 0);
      const x = window.scrollX;
      window.scrollTo(0, 0);
      return x > 0 ? { scrolledBy: x, winW: window.innerWidth, scrollW: document.documentElement.scrollWidth } : null;
    });
    await p.screenshot({ path: `${outDir}/${name}-${vp}.png`, fullPage: true });
    await p.close();
    if (errs.length || overflow) console.log(`  ${name}/${vp}`, overflow ? `OVERFLOW ${JSON.stringify(overflow)}` : '', errs.slice(0, 3).join(' | '));
  }
  console.log('shot', name);
}
await b.close();
