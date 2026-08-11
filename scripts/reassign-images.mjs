/**
 * Rebuild every product's image set from the high-resolution part of the
 * library.
 *
 * Roughly half of what the galleries used was 396px square, laid out in a
 * 560px frame — upscaled, and visibly soft. The library also holds ~60 shots at
 * 1200px that nothing referenced. This maps each product onto six of those.
 *
 * Reuse across products is deliberate: these are all soap cartons, and a shot
 * of a kraft carton with a window belongs on more than one page.
 *
 *   node scripts/reassign-images.mjs
 */
import fs from 'node:fs';

const DIR = 'src/data/products';
const P10 = '/images/uploads/2023/10/';
const P11 = '/images/uploads/2023/11/';

// file stem -> what the photograph actually shows, for alt text.
const SHOT = {
  'bar-of-soap-packaging': 'a printed rectangular soap carton',
  'bar-soap-wrappers': 'a printed carton beside two wrapped bars',
  'cardboard-soap-sleeves': 'a patterned sleeve wrapped around a bar',
  'custom-eco-friendly-soap-boxes-packaging': 'a tall kraft carton with cut-out windows',
  'custom-kraft-soap-boxes': 'a large kraft carton printed in one colour',
  'custom-luxury-soap-boxes.png': 'sleeved bars stacked in a group',
  'custom-luxury-soap-packaging': 'printed sleeves and wrapped bars laid out together',
  'custom-soap-bar-boxes': 'a slide-out drawer box holding a white bar',
  'custom-soap-boxes-with-window': 'a black carton and a white carton side by side',
  'Custom-Soap-Boxes': 'a flat carton printed edge to edge',
  'custom-soap-gift-boxes': 'a kraft hinged box holding four pastel bars',
  'custom-Soap-packaging': 'kraft cartons printed with a one-colour design',
  'custom-soap-sleeves': 'a floral sleeve with ribbon-tied wrapped bars',
  'custom-soap-wrappers': 'a kraft sleeve printed in black over a bar',
  'custom-white-soap-boxes': 'a white carton with a die-cut window',
  'custom-window-soap-boxes': 'a patterned carton with a window showing the bar',
  'eco-friendly-soap-boxes': 'open kraft cartons flat on a surface',
  'eco-friendly-soap-packaging': 'a printed brown carton for a multi-bar set',
  'gift-soap-boxes': 'gold gift boxes filled with shred and soap',
  'handcrafted-soap-packaging': 'a kraft mailer box packed with four coloured bars',
  'Handmade-Soap-boxes': 'three wrapped bars with printed labels',
  'Handmade-Soap-Packaging': 'a printed sleeve around a rough-cut bar',
  'homemade-soap-packaging': 'small pastel cartons tumbling together',
  'homemade-soap-wrappers': 'grey and white patterned cartons',
  'kraft-paper-soap-boxes': 'small kraft sleeve boxes in a group',
  'kraft-soap-boxes-wholesale': 'a green printed kraft carton',
  'kraft-soap-boxes-with-window': 'a kraft carton with an oval window',
  'kraft-soap-boxes': 'orange printed kraft cartons',
  'luxury-soap-boxes': 'a painterly printed wrap around a bar',
  'luxury-soap-packaging': 'printed cartons stacked in three colours',
  'soap-bar-boxes': 'a navy printed sleeve on a bar',
  'soap-bar-packaging': 'a patterned paper wrap folded around a bar',
  'soap-boxes-with-window': 'a kraft carton with a large window',
  'Soap-Boxes': 'a pink and orange printed carton',
  'soap-gift-boxes': 'a window gift box holding soap and a candle',
  'soap-gift-packaging': 'a kraft gift box tied with ribbon',
  'soap-packaging-eco-friendly': 'a kraft carton with a round bar seated in a cavity',
  'Soap-packaging': 'a printed corrugated mailer',
  'soap-sleeve-boxes': 'a white carton printed with a botanical design',
  'soap-sleeve-packaging': 'a printed sleeve on a green bar',
  'soap-wrapping-paper': 'floral wrapping paper with a printed band',
  'white-soap-box-with-window': 'a white slide-open box with a white bar',
  'white-soap-boxes-with-window': 'a white carton with a round window',
  'white-soap-boxes': 'plain white and kraft cartons',
  'wholesale-custom-Soap-Boxes': 'kraft tags and labels tied to bars with twine',
  'bathroom-soap-boxes': 'a paper band wrapped around a bar',
  'How-to-design-ideal-custom-soap-boxes': 'a group of small kraft cartons',
  'round-soap-packaging': 'a round kraft tube beside a round bar',
  'single-bath-bomb-packaging': 'an open carton holding a single bath bomb',
  'soap-boxes-banner': 'a white carton with a round bar beside it',
  'What-kind-of-boxes-should-we-use-for-soap-packaging_': 'an assortment of kraft cartons',
  'What-Options-to-Customize-the-Soap-Boxes': 'a pink printed carton beside a pink bar',
  '6-Eco-Friendly-Soap-Sleeve-Packaging-Ideas': 'a grid of sleeved and wrapped bars',
};

const at10 = (n) => `${P10}${n}.webp`;
const at11 = (n) => `${P11}${n}.webp`;
const banner = `${P11}soap-boxes-banner.webp`;
// NOTE: 2025/11/6-Eco-Friendly-Soap-Sleeve-Packaging-Ideas.webp is deliberately
// not used here. It is an AI-generated image and the brand names printed on the
// sleeves are nonsense words — legible, and embarrassing, at gallery size.

// Six shots per product, most representative first — that one becomes the main
// frame and the Product schema image.
const SETS = {
  'custom-kraft-soap-boxes': ['custom-kraft-soap-boxes', 'kraft-soap-boxes', 'kraft-paper-soap-boxes', 'kraft-soap-boxes-wholesale', 'custom-eco-friendly-soap-boxes-packaging', 'eco-friendly-soap-boxes'].map(at10),
  'white-soap-boxes': ['white-soap-boxes', 'custom-white-soap-boxes', 'white-soap-box-with-window', 'white-soap-boxes-with-window', 'custom-soap-boxes-with-window', 'Custom-Soap-Boxes'].map(at10),
  'soap-boxes-with-window': ['soap-boxes-with-window', 'kraft-soap-boxes-with-window', 'custom-window-soap-boxes', 'white-soap-boxes-with-window', 'custom-white-soap-boxes', 'soap-packaging-eco-friendly'].map(at10),
  'soap-bar-boxes': ['soap-bar-boxes', 'bar-of-soap-packaging', 'custom-soap-bar-boxes', 'custom-soap-boxes-with-window', 'custom-soap-wrappers', 'bar-soap-wrappers'].map(at10),
  '3x3x1-soap-boxes': ['bar-of-soap-packaging', 'homemade-soap-packaging', 'luxury-soap-packaging', 'kraft-soap-boxes', 'homemade-soap-wrappers', 'Soap-Boxes'].map(at10),
  'handmade-soap-boxes': ['Handmade-Soap-boxes', 'handcrafted-soap-packaging', 'Handmade-Soap-Packaging', 'custom-Soap-packaging', 'Soap-packaging', 'wholesale-custom-Soap-Boxes'].map(at10),
  'luxury-soap-packaging': ['luxury-soap-packaging', 'luxury-soap-boxes', 'custom-luxury-soap-boxes.png', 'custom-luxury-soap-packaging', 'gift-soap-boxes', 'soap-gift-boxes'].map(at10),
  'eco-friendly-soap-packaging': [at10('eco-friendly-soap-packaging'), at10('eco-friendly-soap-boxes'), at10('soap-packaging-eco-friendly'), at10('custom-eco-friendly-soap-boxes-packaging'), at10('kraft-soap-boxes-wholesale'), at10('Soap-packaging')],
  'soap-display-boxes': [at10('custom-soap-gift-boxes'), at10('handcrafted-soap-packaging'), at11('How-to-design-ideal-custom-soap-boxes'), at11('What-kind-of-boxes-should-we-use-for-soap-packaging_'), at10('luxury-soap-packaging'), at10('eco-friendly-soap-packaging')],
  'soap-gift-boxes': ['gift-soap-boxes', 'soap-gift-boxes', 'soap-gift-packaging', 'custom-soap-gift-boxes', 'custom-soap-sleeves', 'handcrafted-soap-packaging'].map(at10),
  'christmas-soap-boxes': ['gift-soap-boxes', 'soap-gift-packaging', 'custom-soap-sleeves', 'luxury-soap-packaging', 'soap-gift-boxes', 'custom-soap-gift-boxes'].map(at10),
  'soap-sleeve-packaging': [at10('soap-sleeve-packaging'), at10('soap-sleeve-boxes'), at10('cardboard-soap-sleeves'), at10('custom-luxury-soap-packaging'), at10('Handmade-Soap-Packaging'), at10('soap-bar-boxes')],
  'custom-soap-wrappers': [at10('custom-soap-wrappers'), at10('soap-wrapping-paper'), at10('soap-bar-packaging'), at11('bathroom-soap-boxes'), at10('bar-soap-wrappers'), at10('Handmade-Soap-boxes')],
  'round-soap-packaging': [at11('round-soap-packaging'), at10('soap-packaging-eco-friendly'), banner, at10('white-soap-boxes-with-window'), at11('What-Options-to-Customize-the-Soap-Boxes'), at10('soap-sleeve-boxes')],
  'bathroom-soap-boxes': [at11('bathroom-soap-boxes'), at10('soap-sleeve-packaging'), at10('soap-bar-packaging'), at10('soap-wrapping-paper'), at10('Handmade-Soap-Packaging'), at10('custom-soap-wrappers')],
  'soap-bar-labels': [at10('Handmade-Soap-boxes'), at10('wholesale-custom-Soap-Boxes'), at10('soap-bar-boxes'), at10('Handmade-Soap-Packaging'), at10('soap-sleeve-packaging'), at10('bar-soap-wrappers')],
  'white-soap-labels': ['white-soap-box-with-window', 'white-soap-boxes', 'custom-soap-boxes-with-window', 'custom-white-soap-boxes', 'Handmade-Soap-boxes', 'wholesale-custom-Soap-Boxes'].map(at10),
  'homemade-soap-labels': ['wholesale-custom-Soap-Boxes', 'Handmade-Soap-boxes', 'custom-Soap-packaging', 'Handmade-Soap-Packaging', 'soap-wrapping-paper', 'soap-bar-packaging'].map(at10),
  'private-soap-labels': ['custom-soap-boxes-with-window', 'Soap-Boxes', 'Custom-Soap-Boxes', 'homemade-soap-wrappers', 'bar-of-soap-packaging', 'homemade-soap-packaging'].map(at10),
  'hand-soap-sticker': [at11('What-Options-to-Customize-the-Soap-Boxes'), at10('Soap-Boxes'), at10('bar-of-soap-packaging'), at10('Custom-Soap-Boxes'), at10('custom-soap-boxes-with-window'), at10('homemade-soap-wrappers')],
  'bath-bomb-gift-boxes': [at10('custom-soap-gift-boxes'), at10('gift-soap-boxes'), at10('handcrafted-soap-packaging'), at10('homemade-soap-packaging'), at10('soap-gift-boxes'), at10('luxury-soap-packaging')],
  'bath-bomb-subscription-boxes': [at10('handcrafted-soap-packaging'), at10('Soap-packaging'), at10('eco-friendly-soap-boxes'), at10('custom-soap-gift-boxes'), at10('homemade-soap-packaging'), at10('eco-friendly-soap-packaging')],
  'single-bath-bomb-packaging': [at11('single-bath-bomb-packaging'), at10('custom-soap-bar-boxes'), at10('homemade-soap-packaging'), at11('What-Options-to-Customize-the-Soap-Boxes'), at10('bar-of-soap-packaging'), at10('soap-packaging-eco-friendly')],
};

const stem = (src) => src.split('/').pop().replace(/\.webp$/, '');

let touched = 0;
for (const [slug, srcs] of Object.entries(SETS)) {
  const path = `${DIR}/${slug}.json`;
  const d = JSON.parse(fs.readFileSync(path, 'utf8'));

  const entries = srcs.map((src) => {
    if (!fs.existsSync(`public${src}`)) throw new Error(`missing image: ${src}`);
    const shot = SHOT[stem(src)];
    if (!shot) throw new Error(`no description for: ${src}`);
    const alt = `${shot.charAt(0).toUpperCase()}${shot.slice(1)} — ${d.name}`;
    return { src, alt, title: `${d.name} — ${shot}` };
  });

  d.image = entries[0];
  d.gallery = entries.slice(1);
  fs.writeFileSync(path, `${JSON.stringify(d, null, 2)}\n`);
  touched++;
}

const files = fs.readdirSync(DIR).filter((f) => f.endsWith('.json'));
if (touched !== files.length) throw new Error(`covered ${touched} of ${files.length} products`);
console.log(`reassigned images on ${touched} products, 6 shots each`);
