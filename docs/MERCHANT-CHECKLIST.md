# Merchant Center checklist

## Why this needed care

Merchant listings are the single most valuable search surface this domain has:

| Search appearance | Clicks | Impressions | CTR | Position |
|---|---|---|---|---|
| **Merchant listings** | **595** | **3,553** | **16.75%** | **1.53** |
| AMP non-rich results | 445 | 30,582 | 1.46% | 5.48 |
| Product snippets | 165 | 42,211 | 0.39% | 21.37 |
| Review snippet | 136 | 28,704 | 0.47% | 37.06 |

Merchant listings produce a **16.75% CTR at position 1.53** — more clicks than
any other appearance from 1/12th the impressions. Breaking the feed would cost
more than every other improvement in this project combined.

## What was preserved exactly

Every attribute that ties a feed row to an approved offer is carried over
byte-for-byte from the Merchant Center export. Changing any of them re-creates
the offer instead of updating it, which means losing its history.

| Attribute | Status | Verified |
|---|---|---|
| `g:id` (`gla_<post-id>` and two hashed ids) | Unchanged | ✅ 25/25 identical |
| `g:mpn` | Unchanged | ✅ |
| `g:link` | Unchanged | ✅ 25/25 identical, all resolve to 200 |
| `g:image_link` | Unchanged, still `/wp-content/uploads/…` | ✅ 301s to the migrated copy |
| `g:additional_image_link` | Unchanged | ✅ |
| `g:price` | Unchanged — `0.30 USD` on all 25 | ✅ |
| `g:availability` | Unchanged — `in stock` | ✅ |
| `g:condition`, `g:brand`, `g:identifier_exists`, `g:product_type` | Unchanged | ✅ |
| Item count | 25 (23 products + 2 category items) | ✅ |

## What was changed, and why it had to be

**`g:description` is regenerated from the live product data.**

The exported descriptions still contained claims that have been removed from the
site: food-safe (2), moisture (16), biodegradable (14), compostable (5), FDA (4),
free shipping (5), 24/7 (2), heat-resistant (1).

That is a Merchant Center problem in two ways. Google requires the feed to match
the landing page, and a mismatch of this size risks item disapproval or an
account-level warning. Separately, "food-safe" and "FDA" on a product with no
supporting documentation is a misrepresentation risk in its own right.

`src/pages/google-merchant-feed.xml.ts` now builds each description from the same
`summary`, `intro` and first two sections that the page renders, so the two
cannot drift again. Verified: **0 unverifiable claims** remain in the feed.

## Consistency checks

| Check | Result |
|---|---|
| Feed price vs. page price guidance | Both `$0.30` — the page states "From $0.30 per piece on large volume orders" |
| Feed price vs. `Product` schema `offers.price` | Schema reads the same `gmc-items.json`, so they cannot diverge |
| Feed availability vs. schema availability | Both `in stock` / `InStock` |
| Feed description vs. landing-page copy | Generated from the same source |
| Landing pages return 200 | All 25 verified against the built routes |
| Mobile landing pages | Same URLs, responsive; no separate mobile site |
| Canonical on each landing page | Self-referencing, https, apex host, trailing slash |
| Redirects on landing pages | None — feed links point at final URLs |
| Structured data present | `Product` + `Offer` + `OfferShippingDetails` + `MerchantReturnPolicy` on all 23 product pages |
| Shipping policy published | `/shipping-information/` (new) |
| Return policy published | `/refund_returns/` (rewritten for custom manufacture) |
| Contact information published | `/contact/` (rewritten), plus footer on every page |
| Business address in schema | Matches the footer and `/contact/` |

## Manual checks required after deploy

These need Merchant Center access.

1. **Products → Diagnostics** — 24–48 hours after the feed refreshes, confirm no
   new disapprovals. The description change is the one to watch.
2. **Confirm the feed source.** If Merchant Center is still configured to pull
   from the old WooCommerce Content API, point it at
   `https://thesoappackaging.com/google-merchant-feed.xml` on a daily schedule.
3. **Re-verify the website** under Business information → Website if the
   verification method was a WordPress plugin. Meta-tag or DNS verification is
   unaffected by this work.
4. **Check the two category items** (`leczwjzn`, `uvflppzz`). They point at
   `/product-category/custom-bath-bomb-boxes/` and
   `/product-category/custom-soap-labels-sticker/` rather than at products. Both
   resolve and both pages were rewritten, but category-level items in a product
   feed are unusual and may attract a "missing required attribute" flag.
5. **Shipping settings.** The `Product` schema declares free shipping to 20
   countries. Confirm the Merchant Center shipping settings agree — a mismatch
   between feed shipping and schema shipping is a common disapproval cause.
6. **Return policy settings.** The schema declares a 10-day free return window by
   mail. Set the same in Merchant Center → Shipping and returns.
7. **Watch for image-crawl warnings.** Image URLs still use `/wp-content/uploads/`
   and 301 to `/images/uploads/`. Google follows those, and keeping the URLs
   avoids re-review — but if warnings appear, switching the feed to direct
   `/images/uploads/` paths is a one-line change in the feed route.

## If items are disapproved

The likely causes, in order:

1. **Description mismatch** — should be *fixed* by this change, not caused by it.
2. **Price mismatch** — `$0.30` is a from-price on a quote-based business. If
   Google objects to the absence of a purchasable price, the answer is to keep
   the price guidance visible on the landing page, which it is, in the buy box.
3. **Missing checkout** — this is a quote-based business with no cart. If items
   are disapproved for "not enough product information", the shipping and return
   policy pages are the supporting evidence to cite.

## What was deliberately not done

- No `AggregateRating` or `Review` markup was added. There are no verifiable
  reviews, and invented ones are the fastest route to account suspension.
- No prices were invented per product. All 25 stay at the exported `0.30 USD`.
- No product IDs were regenerated, no items removed, no items added.
