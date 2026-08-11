/**
 * Ad-hoc component screenshots for visual review.
 *
 *   node scripts/shot.mjs <path> <selector> <outfile>
 */
import { chromium } from 'playwright';

const [path = '/', selector = 'body', out = '/tmp/shot.png'] = process.argv.slice(2);
const base = process.env.BASE || 'http://localhost:4791';

const browser = await chromium.launch();
for (const [suffix, viewport] of [
  ['', { width: 1440, height: 1200 }],
  ['-m', { width: 390, height: 900 }],
]) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 2 });
  await page.goto(base + path, { waitUntil: 'networkidle' });
  await page.locator(selector).first().screenshot({ path: out.replace(/\.png$/, `${suffix}.png`) });
  await page.close();
}
await browser.close();
