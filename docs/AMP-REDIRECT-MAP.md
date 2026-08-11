# AMP redirect map

Generated 2026-08-11.

## Why this exists

The Search Console workbook attributes **30,582 impressions and 445 clicks** to
"AMP non-rich results" over the last twelve months, at an average position of
5.48. The AMP plugin left with WordPress, but those URLs are still indexed — and
before this work they returned a bare 404, which throws away every one of those
impressions instead of passing them to the page that replaced them.

Each legitimate route now has an explicit one-to-one 301 to its canonical
non-AMP equivalent. There is no pattern rewrite and no redirect to the homepage:
the rules are generated from the routes Astro actually emitted, so a redirect
can only ever point at a page that returns 200. `scripts/qa.mjs` verifies that
for every rule on every build.

Anything else under `/*/amp/` — which is where injected content on a hacked
WordPress AMP install would have lived — returns **410 Gone** rather than
redirecting, because it never had a legitimate equivalent.

## Coverage

| | Count |
|---|---|
| One-to-one AMP redirects | 62 |
| Redirect targets verified as 200 | 62 |
| Hops per redirect | 1 |
| Unmatched `/*/amp/` → 410 | catch-all |

## Query-string variants

`?amp` and `?amp=1` on any URL collapse onto the clean path with a 301.

## One-to-one map

| AMP URL | Status | Canonical destination |
|---|---|---|
| `/5-reasons-customers-love-custom-soap-wrappers/amp/` | 301 | `/5-reasons-customers-love-custom-soap-wrappers/` |
| `/6-eco-friendly-soap-sleeve-packaging-ideas/amp/` | 301 | `/6-eco-friendly-soap-sleeve-packaging-ideas/` |
| `/about-us/amp/` | 301 | `/about-us/` |
| `/category/ideas/amp/` | 301 | `/category/ideas/` |
| `/category/information/amp/` | 301 | `/category/information/` |
| `/contact/amp/` | 301 | `/contact/` |
| `/editorial-team/amp/` | 301 | `/editorial-team/` |
| `/get-quote/amp/` | 301 | `/get-quote/` |
| `/how-to-choose-packaging-for-luxury-soap/amp/` | 301 | `/how-to-choose-packaging-for-luxury-soap/` |
| `/how-to-design-ideal-custom-soap-boxes/amp/` | 301 | `/how-to-design-ideal-custom-soap-boxes/` |
| `/how-to-measure-a-soap-bar-for-custom-packaging/amp/` | 301 | `/how-to-measure-a-soap-bar-for-custom-packaging/` |
| `/how-to-prepare-artwork-for-custom-soap-boxes/amp/` | 301 | `/how-to-prepare-artwork-for-custom-soap-boxes/` |
| `/label-information-for-soap-packaging/amp/` | 301 | `/label-information-for-soap-packaging/` |
| `/materials-and-finishes/amp/` | 301 | `/materials-and-finishes/` |
| `/our-blog/amp/` | 301 | `/our-blog/` |
| `/packaging-configurator/amp/` | 301 | `/packaging-configurator/` |
| `/packaging-for-soap-subscription-boxes/amp/` | 301 | `/packaging-for-soap-subscription-boxes/` |
| `/packaging-requirements-for-handmade-soap-brands/amp/` | 301 | `/packaging-requirements-for-handmade-soap-brands/` |
| `/privacy-policy/amp/` | 301 | `/privacy-policy/` |
| `/product-category/custom-bath-bomb-boxes/amp/` | 301 | `/product-category/custom-bath-bomb-boxes/` |
| `/product-category/custom-soap-boxes/amp/` | 301 | `/product-category/custom-soap-boxes/` |
| `/product-category/custom-soap-labels-sticker/amp/` | 301 | `/product-category/custom-soap-labels-sticker/` |
| `/product-category/soap-boxes-by-industry/amp/` | 301 | `/product-category/soap-boxes-by-industry/` |
| `/product-category/soap-sleeves-and-wrappers/amp/` | 301 | `/product-category/soap-sleeves-and-wrappers/` |
| `/product/3x3x1-soap-boxes/amp/` | 301 | `/product/3x3x1-soap-boxes/` |
| `/product/bath-bomb-gift-boxes/amp/` | 301 | `/product/bath-bomb-gift-boxes/` |
| `/product/bath-bomb-subscription-boxes/amp/` | 301 | `/product/bath-bomb-subscription-boxes/` |
| `/product/bathroom-soap-boxes/amp/` | 301 | `/product/bathroom-soap-boxes/` |
| `/product/christmas-soap-boxes/amp/` | 301 | `/product/christmas-soap-boxes/` |
| `/product/custom-kraft-soap-boxes/amp/` | 301 | `/product/custom-kraft-soap-boxes/` |
| `/product/custom-soap-wrappers/amp/` | 301 | `/product/custom-soap-wrappers/` |
| `/product/eco-friendly-soap-packaging/amp/` | 301 | `/product/eco-friendly-soap-packaging/` |
| `/product/hand-soap-sticker/amp/` | 301 | `/product/hand-soap-sticker/` |
| `/product/handmade-soap-boxes/amp/` | 301 | `/product/handmade-soap-boxes/` |
| `/product/homemade-soap-labels/amp/` | 301 | `/product/homemade-soap-labels/` |
| `/product/luxury-soap-packaging/amp/` | 301 | `/product/luxury-soap-packaging/` |
| `/product/private-soap-labels/amp/` | 301 | `/product/private-soap-labels/` |
| `/product/round-soap-packaging/amp/` | 301 | `/product/round-soap-packaging/` |
| `/product/single-bath-bomb-packaging/amp/` | 301 | `/product/single-bath-bomb-packaging/` |
| `/product/soap-bar-boxes/amp/` | 301 | `/product/soap-bar-boxes/` |
| `/product/soap-bar-labels/amp/` | 301 | `/product/soap-bar-labels/` |
| `/product/soap-boxes-with-window/amp/` | 301 | `/product/soap-boxes-with-window/` |
| `/product/soap-display-boxes/amp/` | 301 | `/product/soap-display-boxes/` |
| `/product/soap-gift-boxes/amp/` | 301 | `/product/soap-gift-boxes/` |
| `/product/soap-sleeve-packaging/amp/` | 301 | `/product/soap-sleeve-packaging/` |
| `/product/white-soap-boxes/amp/` | 301 | `/product/white-soap-boxes/` |
| `/product/white-soap-labels/amp/` | 301 | `/product/white-soap-labels/` |
| `/refund_returns/amp/` | 301 | `/refund_returns/` |
| `/shipping-handmade-soap-without-packaging-damage/amp/` | 301 | `/shipping-handmade-soap-without-packaging-damage/` |
| `/shipping-information/amp/` | 301 | `/shipping-information/` |
| `/shop/amp/` | 301 | `/shop/` |
| `/soap-box-materials-and-board-thickness-guide/amp/` | 301 | `/soap-box-materials-and-board-thickness-guide/` |
| `/soap-gift-packaging-solutions-from-everyday-boxes-to-holiday-presentations/amp/` | 301 | `/soap-gift-packaging-solutions-from-everyday-boxes-to-holiday-presentations/` |
| `/soap-packaging-costs-and-quote-factors/amp/` | 301 | `/soap-packaging-costs-and-quote-factors/` |
| `/soap-sleeves-vs-full-soap-boxes/amp/` | 301 | `/soap-sleeves-vs-full-soap-boxes/` |
| `/sustainable-soap-packaging-claims-explained/amp/` | 301 | `/sustainable-soap-packaging-claims-explained/` |
| `/terms-conditions/amp/` | 301 | `/terms-conditions/` |
| `/thank-you/amp/` | 301 | `/thank-you/` |
| `/what-kind-of-boxes-should-we-use-for-soap-packaging/amp/` | 301 | `/what-kind-of-boxes-should-we-use-for-soap-packaging/` |
| `/what-options-to-customize-the-soap-boxes/amp/` | 301 | `/what-options-to-customize-the-soap-boxes/` |
| `/why-luxury-soap-packaging-makes-a-difference-in-buyer-perception/amp/` | 301 | `/why-luxury-soap-packaging-makes-a-difference-in-buyer-perception/` |
| `/amp/` | 301 | `/` |
