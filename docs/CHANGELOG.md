# Changelog

**2026-08-11 — Recovery, rebuild and content rewrite**

A single continuous project covering spam and hacked-index cleanup, legacy URL
reconciliation, a new design system, a full content rewrite, and a conversion
and measurement layer that did not previously exist.

---

## Spam, hacked index and legacy URLs

- Established from the Search Console workbook that **399 clicks and 13,816
  impressions** came from 55 gambling queries — `ultra777` at position 2.51,
  `royal188` at 5.81 — and that **no spam URL appears in the Pages report**,
  meaning the injected content was served outside WordPress.
- Verified the codebase, the deployed HTML, the WordPress export and the Wayback
  index are all clean, and that the site does not cloak (Googlebot and browser
  responses are byte-identical apart from a Cloudflare email nonce).
- Added **18 precise 410 rules** for gambling URL shapes and dead WordPress
  surfaces. Proven safe on every build: `scripts/qa.mjs` tests all 62 real routes
  against all 18 rules and fails if any rule matches a real page.
- Added **62 one-to-one AMP redirects**, generated from the routes Astro emitted,
  recovering the 30,582 impressions previously landing on a 404.
- Added query-parameter collapse for the WooCommerce duplicates still in the
  index (`add-to-cart`, `shop_view`, `per_page`, `orderby`, `gQT`, `amp`).
- `/author/admin/` → `/editorial-team/`; "admin" is no longer presented as an
  author anywhere.
- Added a Content Security Policy pinning script execution to `'self'` plus three
  named third parties, HSTS with preload, COOP, and tightened `Permissions-Policy`.

## Design system

- Replaced the Soledad/Elementor teal-and-red palette with a paper-and-board
  system: warm off-white ground, sage and clay accents, kraft tints, warm
  charcoal. **Every text pair checked against WCAG AA**, ratios recorded in the
  stylesheet.
- Replaced five static font files with two variable faces — Fraunces for display,
  Inter for body — with metric-matched fallbacks. 85KB total, full weight range.
- Built a token system for colour, type scale, spacing, containers, radius,
  shadow, motion and breakpoints.
- Replaced the supplied logo, which was **white type on transparency and
  invisible on a light header**, with a typographic lockup in inline SVG.
- New header with curated navigation (8 groups, not 23 products), a focus-trapped
  mobile drawer with Escape-to-close, and a four-column footer.
- Fixed a `backdrop-filter` on the sticky header that was making it a containing
  block for `position: fixed` children — the mobile drawer was being trapped
  inside the header's own 72px box.

## Homepage

Rebuilt from a wall of SEO paragraphs into a 13-section commercial page:

- Hero with a specialist proposition and a **five-field quote form above the
  fold**.
- Trust strip carrying only structurally true statements.
- Nine packaging types, five boards, six box styles, printing and finish.
- A **drag-rotatable 3D carton** built from CSS transforms — no library, no
  canvas, no WebGL. Progressive enhancement with static, no-JS and reduced-motion
  fallbacks.
- Five-step process, six buyer paths, a sustainability section that is explicit
  about what will *not* be printed, and a soap-specific expertise section.
- Removed: "We Provide Custom Soap Boxes & Packaging Solution", "We follow the
  Quality", "More than 1500 customers", and every keyword-stuffed paragraph.

## Products

- **All 23 rewritten.** None merged, redirected or noindexed — every one has
  distinct Search Console demand and describes a different construction. See
  [PRODUCT-AUDIT.md](PRODUCT-AUDIT.md).
- New content model: `summary`, `intro`, 4–6 **per-product** sections in a
  per-product order, a product-specific spec table, and 5 product-specific FAQs.
  No two pages share a section list.
- Removed across the set: 67 "biodegradable", 41 "free shipping", 22
  "moisture-resistant", 21 "food-safe", 17 "compostable", 13 "FDA", plus the
  duplicated benefit strip on every page.
- Fixed "Our soap sleeve sleeves", Christmas copy on non-seasonal pages, and spec
  tables listing "Bakery, Apparel, Food Packaging" for a soap sleeve.
- New product page: breadcrumbs, one H1, gallery, buy box with price guidance and
  a short quote form above the fold, spec card, FAQs, related products.

## Categories

- **New:** `/product-category/custom-soap-boxes/` — the largest gap in the data,
  ~10,900 impressions of "custom soap boxes / soap boxes wholesale" intent with
  no page to land on.
- **New:** `/product-category/soap-sleeves-and-wrappers/`.
- **Rewritten, URLs preserved:** custom-soap-labels-sticker (61 clicks),
  custom-bath-bomb-boxes (8,108 impressions), soap-boxes-by-industry.
- Five further categories from the brief were **deliberately not created** —
  their target queries are already owned by ranking product pages. Reasoning in
  [KEYWORD-MAP.md](KEYWORD-MAP.md).
- `/shop/` rebuilt as a grouped browse hub targeting "soap packaging supplies"
  (1,876 impressions, position 10.0, previously position 66.9 with 1 click).

## Configurator and quote system

- New `/packaging-configurator/`: 8 steps covering type, shape, dimensions,
  quantity, material, printing, finish, add-ons, deadline, ZIP, artwork and
  contact.
- Built as native radio and checkbox inputs inside a real form, so **it submits
  as one long form with JavaScript disabled**. Script adds step navigation, a
  live summary, session persistence and a preview that recolours and reproportions
  with the selections.
- **No price is calculated.** A soap carton has too many variables for an on-page
  calculator to produce a number that could be relied on.
- Two-tier quote system: a five-field form on every product page and in the hero,
  and a full specification form on `/get-quote/` and the category pages.
- Sticky mobile quote bar, click-to-call, click-to-email, WhatsApp bottom-left.

## Forms and security

- Upload validation now checks the **file signature as well as the extension**, so
  a renamed script cannot pass. Filenames are rebuilt from scratch rather than
  sanitised.
- Added a customer confirmation email alongside the business notification.
- Added server-side duplicate suppression (same email, message and page within
  two minutes) on top of the existing per-IP rate limit.
- Added lead attribution — landing page, referrer, UTM parameters, device —
  captured on first view and delivered with the lead.
- Control characters stripped from every field that reaches a mail header.

## Content and E-E-A-T

- **11 new guides**, each 1,100+ words with varied structure, tables and one
  contextual link per section.
- **All 7 existing posts rewritten**, URLs preserved, each now 1,100+ words.
- Articles attributed to "The Soap Packaging Editorial Team" with a real
  `/editorial-team/` page describing the process and what will not be published.
  No invented author, no stock headshot, no fabricated credential.
- Policy pages rewritten for a quote-based custom manufacturer: artwork approval,
  dieline ownership, colour variation, quantity and dimensional tolerance,
  cancellation, and the limits of returns on custom work.
- New `/shipping-information/` and `/materials-and-finishes/`.

## Technical SEO

- Sitemap rebuilt: 45 → 59 URLs, all canonical, indexable and 200, with
  `lastmod`, `changefreq` and `priority`. Removed `/author/admin/` and both thin
  category archives.
- `robots.txt` rebuilt with parameter rules and a sitemap reference.
- Self-referencing canonicals on all 62 pages, verified on every build.
- Schema: Organization, WebSite, BreadcrumbList, Product with Offer,
  OfferShippingDetails and MerchantReturnPolicy, FAQPage, BlogPosting,
  CollectionPage, ItemList, AboutPage, ContactPage. No rating or review markup —
  there is no verifiable review data.
- Metadata rewritten for all 59 indexable pages. 59 distinct titles, 59 distinct
  descriptions, no colons in titles.

## Merchant Center

- Every identifying attribute preserved byte-for-byte — ids, mpn, links, image
  URLs, prices, availability. Verified 25/25 identical.
- Feed descriptions regenerated from live product data, because the exported copy
  still carried food-safe, FDA, biodegradable and free-shipping claims that had
  been removed from the pages. Feed and landing page can no longer drift.

## Analytics

- Built a full GA4 event layer where **none previously existed**: 16 events
  covering engagement, forms, the configurator and page views.
- No personal data reaches GA4. Every event fires once — delegated listeners plus
  a `WeakSet` guard, verified by test.
- Inert until `PUBLIC_GA4_ID` is set. No measurement ID was available.

## Accessibility, performance and responsiveness

- **0 serious or critical axe violations** across 13 pages × 2 viewports.
- **0 horizontal overflow** at 320, 375, 390, 430, 768, 1024, 1280 and 1440px.
- **0 touch targets below 24×24** outside the WCAG inline exception.
- Fixed contrast on the muted ink token (3.7:1 → 5.8:1), the footer CTA
  (3.8:1 → 5.8:1) and the process numerals (1.5:1 → 4.6:1).
- Scrollable tables made keyboard reachable and labelled.
- LCP 216–368ms and **CLS 0.000** on every page measured, mobile with 4× CPU
  throttling. Site JavaScript is effectively 0KB — Astro inlines what little there
  is.
- Chat widget deferred harder: loads on interaction, otherwise after 15s idle,
  and not at all on a metered or slow connection.
- Fixed the configurator scrolling the page to itself on load.

## Tooling added

| Script | Purpose |
|---|---|
| `scripts/qa.mjs` | 30+ checks over the built output; exits non-zero on any failure |
| `scripts/link-audit.mjs` | Contextual internal-link rules |
| `scripts/a11y-responsive.mjs` | axe-core, overflow and target size across 8 breakpoints |
| `scripts/perf.mjs` | LCP, CLS, FCP, DOM size and transfer weight |
| `scripts/gen-docs.mjs` | Regenerates the data-driven documentation from the build |
