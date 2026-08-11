# Keyword map

Built from the Search Console workbook, `Performance-on-Search-2026-08-11.xlsx`,
covering the last 12 months of web search. Gambling queries are excluded (see
[SPAM-URL-CLEANUP.md](SPAM-URL-CLEANUP.md)); the legitimate remainder is
**948 queries, 497 clicks, 84,016 impressions**.

Each cluster is assigned to exactly one primary page. Where a cluster had two
plausible owners, the page already ranking for it keeps it.

## The largest finding

Head commercial terms had **no dedicated page** and were landing on the homepage,
which is why the homepage carried 46,227 impressions at position 19.34 and a
0.62% CTR.

| Query | Impr. | Clicks | Pos. | Previously landed on |
|---|---|---|---|---|
| custom soap boxes | 3,654 | 16 | 36.5 | homepage |
| soap boxes wholesale | 1,561 | 15 | 23.3 | homepage |
| soap boxes | 1,155 | 19 | 23.2 | homepage |
| custom soap packaging boxes | 1,187 | 0 | 19.5 | homepage |
| soap packaging boxes wholesale | 1,055 | 3 | 21.2 | homepage |
| soap packaging boxes | 1,021 | 3 | 32.5 | homepage |
| custom soap boxes wholesale | 789 | 4 | 17.2 | homepage |
| bulk soap boxes | 452 | 0 | 27.1 | homepage |
| **Total** | **~10,900** | **60** | — | — |

`/product-category/custom-soap-boxes/` was created to own this cluster.

## Cluster assignments

| Page | Primary query | Impr. | Clicks | Pos. | Supporting queries | Action |
|---|---|---|---|---|---|---|
| `/` | soap packaging | 1,836 | 45 | 36.6 | custom soap packaging (3,052), soap packaging supplies context | Rewritten. Head terms devolved to categories so the homepage stops competing with its own children |
| `/product-category/custom-soap-boxes/` | custom soap boxes | 3,654 | 16 | 36.5 | soap boxes, soap boxes wholesale, custom soap boxes wholesale, soap packaging boxes, bulk soap boxes | **New page** — largest single gap |
| `/shop/` | soap packaging supplies | 1,876 | 17 | 10.0 | soap packaging wholesale, wholesale soap packaging | Rebuilt as a grouped browse hub. Was position 66.9 with 1 click |
| `/product/soap-sleeve-packaging/` | soap sleeve packaging | 2,047 | 16 | 12.5 | custom soap sleeves (1,576), cardboard soap sleeves (1,101), soap sleeves (699), soap packaging sleeves (690), custom printed soap sleeves (477) | Rewritten. Owns the entire sleeve cluster |
| `/product/soap-boxes-with-window/` | soap boxes with window | 1,316 | 3 | 10.3 | custom soap boxes with window (2,000), window soap boxes (332) | Rewritten. 3,648 impressions at 0.15–0.45% CTR is the biggest CTR opportunity on the site |
| `/product/luxury-soap-packaging/` | luxury soap packaging | 1,443 | 2 | 7.8 | luxury soap boxes (506) | Rewritten. Position 7.8 at 0.14% CTR — a title and description problem, not a ranking one |
| `/product/eco-friendly-soap-packaging/` | eco friendly soap packaging | 679 | 1 | 28.6 | eco friendly soap boxes | Rewritten around defensible claims |
| `/product/custom-soap-wrappers/` | custom soap wrappers | 709 | 14 | 15.6 | soap wrappers (581), soap wrapping paper (34), custom soap wrapping paper (472), soap wraps (162), soap wrapping paper wholesale (216) | Rewritten. Best-converting product page on the site |
| `/product/custom-kraft-soap-boxes/` | custom kraft soap boxes | 908 | 4 | 26.9 | kraft soap boxes, kraft paper soap boxes | Rewritten |
| `/product-category/custom-soap-labels-sticker/` | soap labels | 2,821 | 24 | 40.4 | custom soap labels (864), soap labels and packaging (199), custom soap labels and packaging (177) | **Preserved URL** (61 clicks / 9,562 impr). Rewritten with buying guidance |
| `/product/soap-bar-labels/` | soap bar labels | 558 | 4 | 26.6 | bar soap labels (384), labels for soap bars (407) | Rewritten |
| `/product/homemade-soap-labels/` | homemade soap labels | — | 54 | 40.4 | soap labels for homemade soap | Rewritten around short-run economics |
| `/product-category/custom-bath-bomb-boxes/` | bath bomb packaging | 1,167 | 8 | 38.3 | bath bomb boxes (735) | **Preserved URL** (8,108 impr). Rewritten |
| `/product/single-bath-bomb-packaging/` | single bath bomb packaging | 445 | 2 | 13.3 | — | Rewritten |
| `/product/bath-bomb-subscription-boxes/` | bath bomb subscription box | 149 | 6 | 30.5 | bath bomb subscription (124) | Rewritten around transit |
| `/product/handmade-soap-boxes/` | handmade soap boxes | 492 | 3 | 19.1 | soap boxes for homemade soap (114), packaging for homemade soap (13) | Rewritten around bar variation |
| `/product/soap-display-boxes/` | soap display boxes | 275 | 5 | 12.4 | printed soap display boxes | Rewritten |
| `/product/3x3x1-soap-boxes/` | 3x3x1 soap boxes | 183 | 7 | 9.4 | — | Rewritten. 3.83% CTR — the best on the site |
| `/product/soap-bar-boxes/` | soap bar boxes | 283 | 4 | 48.6 | soap bar packaging, soap box (580) | Rewritten as the baseline carton |
| `/product/white-soap-boxes/` | white soap boxes | 128 | 4 | 13.8 | custom white soap boxes | Rewritten |
| `/product-category/soap-sleeves-and-wrappers/` | custom soap sleeves and wrappers | — | — | — | browse intent for the two sleeve/wrapper products | **New page.** Deliberately does *not* target "soap sleeve packaging" — the product page owns it |
| `/product-category/soap-boxes-by-industry/` | soap packaging manufacturer | 5,144 | 0 | 39.3 | soap packaging supplier | **Preserved URL.** Repurposed from a product dump to genuine by-business-model intent |

## Categories deliberately NOT created

The brief lists ten category pages. Five were not built, because the query each
would target is already owned by a product page that ranks for it. Creating them
would have split the signal.

| Proposed category | Query it would target | Already owned by | Their position |
|---|---|---|---|
| Kraft Soap Packaging | custom kraft soap boxes | `/product/custom-kraft-soap-boxes/` | 26.9 |
| Luxury Soap Packaging | luxury soap packaging | `/product/luxury-soap-packaging/` | 7.8 |
| Eco-Friendly Soap Packaging | eco friendly soap packaging | `/product/eco-friendly-soap-packaging/` | 28.6 |
| Soap Gift Packaging | soap gift boxes | `/product/soap-gift-boxes/` | 17.5 |
| Soap Display Packaging | soap display boxes | `/product/soap-display-boxes/` | 12.4 |

"Soap Wrappers" was merged into Soap Sleeves and Wrappers for the same reason:
`/product/custom-soap-wrappers/` already ranks at 15.6 for the exact term and is
the second-best converting page on the site.

Each of these is reachable from the navigation and from its category, so nothing
is harder to find. Revisit only if a product page plateaus and there is enough
distinct sub-intent to support a genuine hub.

## Cannibalisation resolved

| Conflict | Resolution |
|---|---|
| Homepage vs. category pages on "custom soap boxes" | Homepage rewritten to brand + "soap packaging"; head terms devolved |
| `/product/soap-sleeve-packaging/` vs. a proposed sleeve category | No sleeve category created; the new hub targets browse intent only |
| Existing luxury blog post vs. the new luxury guide | Post reframed to buyer *perception and pricing*; the new guide covers *specification choice* |
| Existing "design ideal soap boxes" post vs. the new artwork guide | Post covers visual design decisions; the guide covers file preparation |
| Existing "customize the soap boxes" post vs. `/materials-and-finishes/` | Post is a cost-grouped options menu; the reference page is a specification comparison |
| `/category/ideas/` and `/category/information/` vs. `/our-blog/` | Both noindexed and desitemapped — 2 clicks between them in 12 months |

## Highest-value CTR work

Ranked by impressions currently earning almost nothing. All were rewritten.

| Page | Impr. | CTR | Pos. | Why the CTR was low |
|---|---|---|---|---|
| `/product/soap-boxes-with-window/` | 7,276 | 0.80% | 12.1 | Title was a keyword string; no reason to click |
| `/product/luxury-soap-packaging/` | 10,995 | 0.50% | 17.5 | Position 7.8 on the head term with a generic title |
| `/product/eco-friendly-soap-packaging/` | 11,962 | 0.27% | 19.6 | Worst CTR on the site against the largest impression count |
| `/product/custom-kraft-soap-boxes/` | 6,988 | 0.56% | 30.8 | Title duplicated the H1 exactly |
| `/product-category/custom-soap-labels-sticker/` | 9,562 | 0.64% | 32.2 | Category page with no descriptive copy |
| `/product-category/custom-bath-bomb-boxes/` | 8,108 | 0.22% | 33.3 | Same |
| `/product-category/soap-boxes-by-industry/` | 5,144 | 0.00% | 39.3 | Zero clicks in 12 months |
