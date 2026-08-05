import { chromium } from 'playwright';
const browser = await chromium.launch();
for (const w of [1000, 1100, 1250, 1600, 2000]) {
  const page = await (await browser.newContext({ viewport: { width: w, height: 900 } })).newPage();
  await page.goto('https://thesoappackaging.vercel.app/', { waitUntil: 'networkidle' });
  const r = await page.evaluate(() => {
    const doc = document.documentElement;
    const overflow = doc.scrollWidth - doc.clientWidth;
    const cta = document.querySelector('.header-cta');
    const nav = document.querySelector('.main-nav');
    const cont = document.querySelector('.site-header .container');
    return {
      overflow,
      ctaVisible: cta ? getComputedStyle(cta).display !== 'none' : null,
      ctaRight: cta ? Math.round(cta.getBoundingClientRect().right) : null,
      navRight: nav ? Math.round(nav.getBoundingClientRect().right) : null,
      contWidth: cont ? Math.round(cont.getBoundingClientRect().width) : null,
    };
  });
  console.log(w, JSON.stringify(r));
  await page.close();
}
await browser.close();
