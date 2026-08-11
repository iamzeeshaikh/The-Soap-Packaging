# Image gaps

Audited 2026-08-11. **282 distinct image references** across 62 pages, all
resolving — verified on every build by `scripts/qa.mjs`, which fails if any
`src` or `srcset` candidate is missing from disk.

## What is in place

| | |
|---|---|
| Format | WebP throughout, with `-200` / `-400` / `-800` renditions and a 1200px master |
| Responsive delivery | `srcset` + `sizes` on every content image, resolved at build time against files that actually exist |
| Dimensions | `width` and `height` on every `<img>` — enforced by QA, which is why CLS is 0.000 on every page measured |
| Loading | Lazy below the fold; eager with `fetchpriority="high"` on each page's LCP image |
| Alt text | Product-specific on content images; empty on decorative ones |
| Gallery | Keyboard-navigable thumbnails with roving tabindex; all frames in the DOM |

## Gaps worth filling

These are not broken — they are places where a better photograph would do more
than any further code change.

### 1. The logo was unusable

The supplied `Logo-The-Soap-Packaging.png` is **white type on a transparent
background at 500×40**. On the previous dark header it worked; on the new warm
off-white header it was almost entirely invisible.

It has been replaced with a typographic lockup drawn as inline SVG plus live
text, which is crisp at any size, theme-correct and costs no request. A square
raster version (`/logo-the-soap-packaging.png`) was generated for Organization
schema and social cards.

**Needed:** a proper logo file — ideally SVG, or PNG at 1000px+ with a dark-ink
version for light backgrounds. The current lockup is a competent stand-in, not a
brand asset.

### 2. Product photography is inconsistent

The 23 products draw on ~150 images inherited from WordPress. They vary in
lighting, background, angle and crop, which is visible when they sit side by side
in a grid.

**Highest value first:**

| Priority | What | Why |
|---|---|---|
| 1 | One consistent hero shot per product, same lighting and background | The category grids are the first impression and currently look assembled rather than art-directed |
| 2 | A scale reference — a bar beside its packaging | Every product page tells buyers to measure a cured bar. A photograph would say it faster |
| 3 | Flat dielines, one per construction | We supply these with quotes anyway. Published, they are strong content for the artwork and measuring guides |
| 4 | Material close-ups: kraft, white SBS, recycled, E-flute, rigid | `/materials-and-finishes/` compares five boards in a table with no images of any of them |
| 5 | Finish comparison: matte, gloss, soft-touch, foil, emboss | Same page, same problem. Finish is a tactile decision and photographs poorly in words |

### 3. Blog images are reused product shots

All 18 articles use product photography rather than illustrative imagery.
Adequate, but the guides would be considerably stronger with:

- **Measuring a soap bar** — calipers on a cured bar, showing where to measure
- **Board thickness guide** — the five stocks edge-on at the same scale
- **Sleeves vs boxes** — the same bar in both, side by side
- **Shipping damage** — an actual crushed corner, and the fitted insert that prevents it
- **Artwork preparation** — a dieline with artwork laid on it, safe area marked

### 4. No photograph of the operation

`/about-us/` argues that the specialism is the differentiator and shows nothing.
One photograph of the press, the cutting table or finished work in progress would
support the whole page. Nothing staged — the real thing is more convincing.

## Deliberate decisions

- **No stock photography.** Generic imagery is one of the things that made the
  old site read as a template.
- **No people.** Better nothing than a stock-photo team.
- **Decorative images carry `alt=""`.** The hero bleed image on wide screens is
  `aria-hidden` and empty-alt, because it says nothing a screen-reader user needs.
- **The old badge images are unused** — "Secure Payment Methods", "Secure Site",
  "Trust Pilot", "100% Urgent Printing". Each asserted something unverifiable.
