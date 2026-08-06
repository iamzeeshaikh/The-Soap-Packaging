import { chromium } from 'playwright';
const browser = await chromium.launch();
const urls = ['/', '/product/handmade-soap-boxes/', '/product-category/soap-boxes-by-industry/', '/get-quote/'];
for (const u of urls) {
  const bad = [];
  for (let w = 1000; w <= 1500; w += 25) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
    const page = await ctx.newPage();
    await page.goto('https://thesoappackaging.com' + u, { waitUntil: 'networkidle' });
    const r = await page.evaluate(() => {
      const doc = document.documentElement;
      const ov = doc.scrollWidth - doc.clientWidth;
      let culprits = [];
      if (ov > 1) {
        const cw = doc.clientWidth;
        document.querySelectorAll('*').forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.right > cw + 1 && rect.width > 20 && rect.width < cw * 2) {
            culprits.push(`${el.tagName}.${String(el.className).slice(0, 40)}|w=${Math.round(rect.width)}|r=${Math.round(rect.right)}`);
          }
        });
      }
      return { ov, culprits: culprits.slice(0, 4) };
    });
    if (r.ov > 1) bad.push(`${w}px ov=${r.ov} :: ${r.culprits.join(' ; ')}`);
    await ctx.close();
  }
  console.log(u, bad.length ? '\n  ' + bad.join('\n  ') : 'clean 1000-1500');
}
await browser.close();
