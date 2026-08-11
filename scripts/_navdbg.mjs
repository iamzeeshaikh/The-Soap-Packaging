import { chromium } from 'playwright';
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 390, height: 844 } });
await p.goto('http://localhost:4791/', { waitUntil: 'networkidle' });
await p.click('#nav-toggle');
await p.waitForTimeout(400);
console.log(JSON.stringify(await p.evaluate(() => {
  const pick = (el) => { const c = getComputedStyle(el); const r = el.getBoundingClientRect();
    return { rect: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)],
      display: c.display, position: c.position, visibility: c.visibility, transform: c.transform,
      zIndex: c.zIndex, overflow: c.overflow, bg: c.backgroundColor, opacity: c.opacity }; };
  const shell = document.querySelector('.nav-shell');
  const nav = document.getElementById('main-nav');
  const ul = nav.querySelector('ul');
  return { shell: pick(shell), nav: pick(nav), ul: pick(ul),
           firstLink: pick(ul.querySelector('a')), logo: pick(document.querySelector('.logo-type')) };
}), null, 1));
await b.close();
