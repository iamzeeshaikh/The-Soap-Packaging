# Final QA

All checks run against `.vercel/output/static` — the exact artefact that deploys.
Reproduce with:

```
npm run build
node scripts/qa.mjs             # 30+ build-output checks
node scripts/link-audit.mjs     # contextual linking rules
node scripts/a11y-responsive.mjs # axe-core + 8 breakpoints  (needs a local server)
node scripts/perf.mjs            # LCP / CLS / weight        (needs a local server)
npx astro check                  # types
```

## Results

| # | Check | Result |
|---|---|---|
| 1 | Production build passes | ✅ 62 routes, no errors |
| 2 | Type check | ✅ 0 errors, 0 warnings, 0 hints across 42 files |
| 3 | Lint | ✅ `astro check` is the project's checker; clean |
| 4 | Every sitemap URL returns 200 | ✅ 59/59 resolve to a built page |
| 5 | Spam URLs return 410 | ✅ 18 rules; none matches a real route |
| 6 | Redirects work in one hop | ✅ enforced — QA fails if a 301 sits after trailing-slash normalisation |
| 7 | AMP redirects reach matching canonical pages | ✅ 62/62 targets verified against built routes |
| 8 | No broken internal links | ✅ every internal href resolves |
| 9 | No broken images | ✅ 282 references, all resolve on disk |
| 10 | No duplicate titles | ✅ 59 distinct across 59 indexable pages |
| 11 | No duplicate descriptions | ✅ 59 distinct |
| 12 | No duplicate H1s | ✅ exactly one H1 per page, all 62 |
| 13 | No accidental noindex | ✅ 3 intentional only (thank-you, 2 legacy archives) |
| 14 | No invalid canonicals | ✅ 62/62 self-referencing, https, apex, trailing slash |
| 15 | No orphan pages | ✅ 2 deliberate exceptions, documented |
| 16 | Forms submit successfully | ⚠️ all logic verified; one live send outstanding — see below |
| 17 | File uploads work securely | ✅ extension + signature + size, all paths tested |
| 18 | Error states work | ✅ 403 / 405 / 422 / 429 / 502 / 503 all verified |
| 19 | Emails contain complete lead details | ✅ 20 fields assembled; live send outstanding |
| 20 | Analytics events fire once | ✅ `form_start` fires once across repeated input |
| 21 | Configurator works | ✅ steps, summary, preview, session restore |
| 22 | Product schema validates | ✅ all JSON-LD parses on all 62 pages |
| 23 | Merchant schema consistent | ✅ 25/25 identifiers preserved; 0 unverifiable claims |
| 24 | Mobile layout passes | ✅ 0 overflow at 8 widths |
| 25 | Keyboard navigation passes | ✅ skip link first, forms and gallery reachable |
| 26 | Major accessibility issues resolved | ✅ 0 serious/critical axe violations |
| 27 | Core pages visually checked | ✅ 10 pages × 2 viewports, before and after |
| 28 | Core Web Vitals measured | ✅ LCP 216–368ms, CLS 0.000 |
| 29 | No spam phrase in build output | ✅ enforced on every build |
| 30 | No unexpected external domain | ✅ host allowlist enforced |
| 31 | robots.txt correct | ✅ sitemap referenced, site not blocked |
| 32 | sitemap.xml clean | ✅ canonical, indexable, 200, no parameters or AMP |
| 33 | Legacy URLs reconciled | ✅ 168 Search Console URLs + 45 WordPress URLs |
| 34 | Existing valuable URLs accessible | ✅ every URL with a click still 200 |

## Accessibility

axe-core, WCAG 2.0/2.1/2.2 A and AA plus best-practice, over 13 pages × 2
viewports (26 runs).

```
serious/critical violations : 0
horizontal overflow          : 0   (320, 375, 390, 430, 768, 1024, 1280, 1440)
touch targets < 24×24        : 0   (excluding the WCAG inline exception)
keyboard                     : skip link first, quote form and gallery reachable
```

Fixed during this work:

| Issue | Before | After |
|---|---|---|
| Muted ink token used for real text | 3.69:1 | 5.77:1 |
| Footer CTA button (footer link colour was overriding it) | 3.83:1 | 5.78:1 |
| Process numerals | 1.49:1 | 4.60:1 |
| Top bar outside every landmark | — | Moved inside `<header>` with a negative sticky offset |
| Floating contact controls outside every landmark | — | Wrapped in a `display: contents` complementary landmark |
| Scrollable tables not keyboard reachable | — | `tabindex="0"`, `role="region"`, labelled from the caption |
| Footer and contact links under 24px | 16–20px | ≥24px |

## Core Web Vitals

Chromium, 390×844, 4× CPU throttle, ~10 Mbps.

| Page | LCP | CLS | FCP | Interaction | DOM | Transfer | JS |
|---|---|---|---|---|---|---|---|
| Home | 368ms | 0.000 | 368ms | 17ms | 681 | 445KB | 0KB |
| Product | 264ms | 0.000 | 264ms | 5ms | 460 | 341KB | 0KB |
| Category | 288ms | 0.000 | 288ms | 4ms | 549 | 253KB | 0KB |
| Shop | 264ms | 0.000 | 264ms | 4ms | 647 | 273KB | 0KB |
| Article | 244ms | 0.000 | 244ms | 12ms | 390 | 166KB | 0KB |
| Configurator | 216ms | 0.000 | 216ms | 7ms | 526 | 166KB | 0KB |

Targets were LCP < 2.5s, CLS < 0.1, INP < 200ms. LCP is 7–11× inside budget and
CLS is exactly zero on every page, which is what explicit `width`/`height` on
every image plus metric-matched font fallbacks buys.

"JS 0KB" is real: Astro inlines the few small scripts into the HTML, so there is
no separate JavaScript request on any page. The chat widget is the only
significant script and it now loads on interaction, after 15s idle, or never on a
metered connection.

## Form endpoint

Every path exercised against a dev server.

| Test | Expected | Actual |
|---|---|---|
| POST with no `Origin` | 403 | `Invalid request origin.` |
| GET | 405 | `Method not allowed.` |
| Missing name | 422 | `Please enter your name.` |
| Malformed email | 422 | `Please enter a valid email address.` |
| Phone under 7 digits | 422 | `Please enter a phone number we can reach you on.` |
| Honeypot filled | 200, no mail sent | `{"ok":true}` |
| `.php` upload | 422 | `Files ending ".php" are not accepted.` |
| GIF bytes named `.png` | 422 | `That file does not look like a valid .png file.` |
| 6th submission in 10 min | 429 | `Too many requests from this connection.` |
| Valid, SMTP unavailable | 503 | Falls back to the phone number and email address |

**The one outstanding item.** A genuinely valid submission with SMTP configured
would deliver two real emails — a lead to `info@thesoappackaging.com` and a
confirmation to whatever address is entered. That is an outward-facing action on
a live inbox, so it was not performed. Everything up to the SMTP call is verified.

**Please do this once after deploy:** submit the form on
`https://thesoappackaging.com/get-quote/` with your own details and a small test
file, then confirm (a) the notification arrives with all fields and the
attachment, (b) the confirmation email arrives, (c) you land on `/thank-you/`.
Two minutes, and it is the last unverified link in the chain.

## Content rules

| Rule | Status |
|---|---|
| One H1 per page | ✅ enforced |
| No H4–H6 for page structure | ✅ enforced |
| No colons in titles | ✅ enforced |
| No unverifiable claims | ✅ enforced; 36 qualified mentions allowed only where the page explains why the claim will *not* be made |
| Banned wording | ✅ no occurrences |
| Articles 1,000+ words | ✅ 18/18, range 1,004–1,239 |
| One contextual link per section | ✅ 0 violations across 114 links |
| Descriptive anchors, 2–9 words | ✅ 0 violations |
| No repeated link target per page | ✅ 0 violations |

## Visual check

`docs/screenshots/before/` and `docs/screenshots/after/` — 10 pages at 1440px
and 390px, full page. Stored as WebP (31 files, 5.7MB); the original PNGs were
43MB, which would have slowed every clone and every Vercel build.

Caught and fixed during this pass:

- The mobile drawer's close button was rendering on desktop. Astro's scoped
  styles carry an `astro-cid` attribute and therefore outrank the global
  `display: none`; the override had to move into the component.
- Gallery thumbnails appeared blank in full-page captures. Not a site bug — a
  headless capture artefact — but it exposed that 72px thumbnails above the fold
  were needlessly lazy-loaded. Now eager.

## Not done, and why

| Item | Reason |
|---|---|
| Live form submission | Outward-facing; sends real mail. See above |
| GA4 activation | No measurement ID exists. The layer is built and inert |
| Location pages | The brief defers these until recovery is complete. Correct call — thin city pages now would work against a domain still shedding a spam association |
| Review or rating schema | No verifiable review data. Inventing it risks Merchant suspension |
| New product photography | Needs a camera. Prioritised in [IMAGE-GAPS.md](IMAGE-GAPS.md) |
