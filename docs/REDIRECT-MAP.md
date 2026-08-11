# Redirect map

Generated 2026-08-11 from `.vercel/output/config.json`, which is the
authoritative routing table for a prebuilt Vercel deploy. `vercel.json`
headers are ignored for these deployments; `scripts/patch-vercel-config.mjs`
writes the table below.

Every rule is placed **before** Astro's trailing-slash normalisation, so each
one resolves in a single hop. `scripts/qa.mjs` fails the build if a 301 ever
ends up after that point.

## Summary

| Group | Rules |
|---|---|
| Canonical host (www → apex) | 1 |
| AMP → canonical page | 62 |
| Query-parameter collapse | 11 |
| Paginated archives and author URLs | 6 |
| **Total redirects** | **80** |
| 410 Gone rules | 18 |

## Host and legacy media

| Source | Status | Destination |
|---|---|---|
| `www.thesoappackaging.com/*` | 308 | `https://thesoappackaging.com/$1` |
| `/wp-content/uploads/(.*)` | 301 | `/images/uploads/$1` |

The media rule matters beyond backlinks: every image URL in the Google Merchant
Center feed still points at `/wp-content/uploads/`, and those items are already
approved against those URLs.

## Query parameters

WooCommerce and WordPress generated duplicate URLs that are still in the index.
Each collapses onto the clean path.

| Source | Status | Destination |
|---|---|---|
| any path with `?amp=` | 301 | same path, parameters stripped |
| any path with `?add-to-cart=` | 301 | same path, parameters stripped |
| any path with `?shop_view=` | 301 | same path, parameters stripped |
| any path with `?per_page=` | 301 | same path, parameters stripped |
| any path with `?orderby=` | 301 | same path, parameters stripped |
| any path with `?gQT=` | 301 | same path, parameters stripped |
| any path with `?replytocom=` | 301 | same path, parameters stripped |
| any path with `?attachment_id=` | 301 | same path, parameters stripped |
| any path with `?p=` | 301 | same path, parameters stripped |
| any path with `?cat=` | 301 | same path, parameters stripped |
| any path with `?tag=` | 301 | same path, parameters stripped |

## Archives, pagination and authors

| Source | Status | Destination |
|---|---|---|
| `^/shop/page/\d+/?$` | 301 | `/shop/` |
| `^/our-blog/page/\d+/?$` | 301 | `/our-blog/` |
| `^/product-category/([a-z0-9-]+)/page/\d+/?$` | 301 | `/product-category/$1/` |
| `^/category/([a-z0-9-]+)/page/\d+/?$` | 301 | `/category/$1/` |
| `^/author/admin/?$` | 301 | `/editorial-team/` |
| `^/author/[^/]+/?$` | 301 | `/editorial-team/` |

## AMP

See [AMP-REDIRECT-MAP.md](AMP-REDIRECT-MAP.md) for the full one-to-one list.
