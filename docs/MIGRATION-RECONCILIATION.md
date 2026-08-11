# Migration reconciliation

Every URL known to exist for this domain, reconciled against what it does now.
Sources: the Search Console workbook Pages sheet (168 rows), the WordPress export
(235 items), the previous sitemap (45 URLs), and the current build (62 routes).

## Summary

| Source | URLs | Reconciled |
|---|---|---|
| Search Console Pages sheet | 168 | 168 |
| WordPress export, published | 45 non-attachment items | 45 |
| Previous sitemap | 45 | 45 |
| Current build | 62 routes | — |
| Current sitemap | 59 | — |

**No URL with clicks or impressions returns 404.** Everything either resolves
200, redirects in one hop to a relevant page, or returns 410 by design.

## 1. Pages that kept their URL and status

All 41 content URLs in the Search Console Pages sheet still resolve at 200 with
a self-referencing canonical. Nothing that earned a click was moved.

| URL | Clicks | Impr. | Now |
|---|---|---|---|
| `/` | 285 | 46,227 | 200 — rebuilt |
| `/about-us/` | 202 | 7,176 | 200 — rewritten |
| `/product/custom-soap-wrappers/` | 155 | 4,395 | 200 — rewritten |
| `/product/soap-sleeve-packaging/` | 88 | 10,200 | 200 — rewritten |
| `/contact/` | 88 | 6,196 | 200 — rewritten |
| `/terms-conditions/` | 75 | 5,299 | 200 — rewritten for custom manufacture |
| `/privacy-policy/` | 73 | 5,121 | 200 — rewritten |
| `/get-quote/` | 67 | 5,558 | 200 — rebuilt |
| `/product-category/custom-soap-labels-sticker/` | 61 | 9,562 | 200 — rewritten |
| `/product/soap-boxes-with-window/` | 58 | 7,276 | 200 — rewritten |
| `/our-blog/` | 57 | 3,929 | 200 — rebuilt as a guides hub |
| …29 further product and post URLs | — | — | 200 — all rewritten |
| `/shop/` | 1 | 1,195 | 200 — rebuilt (was position 66.9) |
| `/refund_returns/` | 6 | 178 | 200 — rewritten. **Underscore kept** — it earned clicks |
| `/thank-you/` | 11 | 670 | 200, now **noindex** — a conversion page should not be an entry point |

`/refund_returns/` is worth flagging: the underscore is a WordPress artefact and
looks wrong, but the URL has clicks and impressions. Renaming it would trade real
ranking for tidiness. It stays.

## 2. Legacy WordPress URLs → redirect

| Pattern | Status | Destination | Evidence |
|---|---|---|---|
| `www.thesoappackaging.com/*` | 308 | apex equivalent | Canonical host |
| `/wp-content/uploads/*` | 301 | `/images/uploads/*` | 128 image URLs in the Pages sheet, and every Merchant feed image |
| `/{slug}/amp/` × 62 | 301 | `/{slug}/` | 30,582 AMP impressions — see [AMP-REDIRECT-MAP.md](AMP-REDIRECT-MAP.md) |
| `/?amp`, `/?amp=1` | 301 | clean path | Homepage `?amp=1` returned 200 before this work |
| `/*?add-to-cart=` | 301 | clean path | `/shop/?shop_view=list&per_page=-1&add-to-cart=4633` in Pages sheet |
| `/*?shop_view=`, `?per_page=`, `?orderby=` | 301 | clean path | Same rows |
| `/*?gQT=` | 301 | clean path | 4 rows in Pages sheet, incl. one with a click |
| `/*?replytocom=`, `?attachment_id=`, `?p=`, `?cat=`, `?tag=` | 301 | clean path | Standard WordPress duplicates |
| `/shop/page/N/` | 301 | `/shop/` | `/shop/page/2/?per_page=9` and `/shop/page/3/?per_page=9` in Pages sheet |
| `/our-blog/page/N/` | 301 | `/our-blog/` | Pagination |
| `/product-category/{slug}/page/N/` | 301 | category root | Pagination |
| `/category/{slug}/page/N/` | 301 | category root | Pagination |
| `/author/admin/` | 301 | `/editorial-team/` | 1 click, 76 impressions. "admin" is not a person |
| `/author/*` | 301 | `/editorial-team/` | Any other author archive |

## 3. Dead surfaces → 410 Gone

None of these has clicks or impressions in twelve months, and none can
correspond to a page on a static site.

| Pattern | Why 410 rather than 404 |
|---|---|
| `/wp-admin/*`, `/wp-includes/*`, `/wp-json/*` | The application is gone. 410 de-indexes faster |
| `/wp-content/plugins|themes|cache|upgrade/*` | Same |
| `/wp-login.php`, `/wp-cron.php`, `/wp-signup.php`, `/wp-trackback.php`, `/xmlrpc.php`, any `*.php` | No PHP is served. Also removes a scanning surface |
| `/feed/`, `/comments/feed/`, `/*/feed/` | No feeds are published |
| `/tag/*` | Tag archives were never migrated and have no traffic |
| `/attachment/*` | WordPress attachment pages — thin by definition |
| `/*/amp/` not matched above | Where injected content most plausibly lived |
| Gambling-token URLs | See [SPAM-URL-CLEANUP.md](SPAM-URL-CLEANUP.md) |

Everything else that does not resolve returns **404**, because a typo is not
"gone".

## 4. Sitemap decisions

| URL | Previously | Now | Reason |
|---|---|---|---|
| `/author/admin/` | In sitemap | **Removed**, 301 to `/editorial-team/` | Presenting "admin" as a public author is an E-E-A-T problem |
| `/category/ideas/` | In sitemap | **Removed**, noindex, still 200 | 2 clicks / 36 impressions in 12 months. Kept live for old backlinks; nothing links to it |
| `/category/information/` | In sitemap | **Removed**, noindex, still 200 | 0 clicks / 4 impressions |
| `/thank-you/` | Not in sitemap | Unchanged, now also noindex | Was ranking at position 3.97 on 670 impressions — a conversion page acting as an entry point |
| `/materials-and-finishes/` | — | **Added** | New reference page |
| `/packaging-configurator/` | — | **Added** | New tool |
| `/editorial-team/` | — | **Added** | New; the destination for `/author/admin/` |
| `/shipping-information/` | — | **Added** | New; required by Merchant Center |
| `/product-category/custom-soap-boxes/` | — | **Added** | New category, ~10,900 impressions of unowned intent |
| `/product-category/soap-sleeves-and-wrappers/` | — | **Added** | New category |
| 11 new guides | — | **Added** | See [CHANGELOG.md](CHANGELOG.md) |

Sitemap went from 45 → 59 URLs, all canonical, indexable, 200 and valuable.
`lastmod`, `changefreq` and `priority` were added; articles carry their real
updated date.

## 5. Canonicals

Every page carries a self-referencing canonical, https, apex host, lowercase,
trailing slash. Verified on all 62 built pages by `scripts/qa.mjs`, which fails
the build on any mismatch.

No canonical points at a redirect, a 404 or a noindexed page.

## 6. Content mapped from WordPress

| WordPress item type | Count | Destination |
|---|---|---|
| `product` | 23 | `/product/{slug}/` — all preserved, all rewritten |
| `post` | 7 | `/{slug}/` at root — all preserved, all rewritten, all now 1,100+ words |
| `page` (published) | 10 | Preserved; `/thank-you/` now noindex |
| `page` (draft) | 4 | Not migrated — never published |
| `attachment` | 156 | Media only; `/wp-content/uploads/*` 301s to `/images/uploads/*` |
| `elementor_library` | 4 | Not migrated — page-builder templates |
| `nav_menu_item` | 28 | Replaced by `src/data/menus.json` |
| `penci_builder`, `saswp`, `wp_navigation` | 3 | Not migrated — theme and plugin internals |

## 7. Trailing slashes

`trailingSlash: 'always'` in `astro.config.mjs`. Every internal link, canonical,
sitemap entry and redirect destination ends in a slash. `scripts/qa.mjs` fails on
any internal link without one.
