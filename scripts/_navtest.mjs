import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
await p.goto('http://localhost:4791/', { waitUntil: 'networkidle' });
await p.click('#nav-toggle');
await p.waitForTimeout(400);
const st = await p.evaluate(() => {
  const n = document.getElementById('main-nav');
  const r = n.getBoundingClientRect();
  return { open: document.body.classList.contains('nav-open'), left: Math.round(r.left), right: Math.round(r.right),
           expanded: document.getElementById('nav-toggle').getAttribute('aria-expanded'),
           focused: document.activeElement?.tagName + '.' + (document.activeElement?.className || '') };
});
console.log('after open:', JSON.stringify(st));
await p.screenshot({ path: '../docs/screenshots/after/nav-open-mobile.png' });
await p.keyboard.press('Escape');
await p.waitForTimeout(400);
console.log('after Escape:', await p.evaluate(() => ({ open: document.body.classList.contains('nav-open'), expanded: document.getElementById('nav-toggle').getAttribute('aria-expanded') })));
await b.close();
