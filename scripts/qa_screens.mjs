import { chromium } from 'playwright';
const pages = [
  ['home', '/'],
  ['category', '/product-category/soap-boxes-by-industry/'],
  ['product-long', '/product/soap-display-boxes/'],
  ['product-gallery', '/product/handmade-soap-boxes/'],
  ['contact', '/contact/'],
  ['get-quote', '/get-quote/'],
  ['policy', '/privacy-policy/'],
  ['thank-you', '/thank-you/'],
  ['blog', '/our-blog/'],
  ['post', '/what-options-to-customize-the-soap-boxes/'],
  ['404', '/404.html'],
];
const widths = [320, 375, 768, 1024, 1100, 1150, 1250, 1440, 1920];
const browser = await chromium.launch();
const issues = [];
for (const [name, path] of pages) {
  for (const w of widths) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
    const page = await ctx.newPage();
    const errors = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto('http://localhost:4321' + path, { waitUntil: 'networkidle' });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (overflow > 1) issues.push(`${name}@${w}: horizontal overflow ${overflow}px`);
    if (errors.length) issues.push(`${name}@${w}: console errors: ${errors.slice(0,2).join(' | ')}`);
    if (w === 375 || w === 1440) {
      await page.screenshot({ path: `../qa/${name}-${w}.png`, fullPage: name === 'home' || name.startsWith('product') });
    }
    await ctx.close();
  }
}
await browser.close();
console.log(issues.length ? issues.join('\n') : 'QA: no overflow, no console errors');
