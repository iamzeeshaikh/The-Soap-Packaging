# Gambling spam and hacked-index cleanup

Completed 2026-08-11.

## What the data actually shows

The Search Console workbook (last 12 months, web search) contains **55 gambling
queries carrying 399 clicks and 13,816 impressions** — roughly 23% of all clicks
and 8% of all impressions on the property.

| Query | Clicks | Impressions | Avg. position |
|---|---|---|---|
| ultra777 | 259 | 7,034 | 2.51 |
| royal188 | 64 | 5,433 | 5.81 |
| ultra777 login | 28 | 289 | 2.20 |
| ultra777 slot | 25 | 141 | 2.94 |
| ultra777 link alternatif | 9 | 24 | 1.21 |
| royal188 login | 5 | 532 | 3.79 |
| …49 further variants | 9 | 363 | — |

Positions of 1.2–2.5 are not accidental association. The domain was ranking as a
primary result for these terms.

## The finding that changed the approach

**No spam URL appears anywhere in the Pages report.** All 168 rows are
legitimate URLs. Cross-checking the WordPress export confirms it from the other
direction: all 235 exported items are legitimate — 23 products, 10 pages, 7
posts, 156 attachments, 4 Elementor templates — with no injected posts or pages.
The only gambling text in the entire export sits in two *unapproved* comments.

So the injected content was never WordPress content, and — as the Search Console
check further down now confirms — it was not served at separate spam URLs either.
It was injected into these six existing pages, most likely conditionally on user
agent, which is why the WordPress export is clean while Google's memory is not.

**"AMP non-rich results" accounts for 30,582 impressions and 445 clicks at an
average position of 5.48**, closely tracking the gambling queries' position
range. A hacked WordPress AMP install is a well-known injection target because
those URLs are cached by Google and rarely reviewed by the site owner.

The injected pages are gone — the WordPress install they lived under was
replaced by a static Astro site. What remains is Google's memory of them.

## Verification performed

| Check | Result |
|---|---|
| Gambling terms in `src/`, `public/`, `scripts/`, config | none |
| Gambling terms in deployed HTML (62 pages) | none — enforced by `scripts/qa.mjs` |
| Base64 / `eval(` / `gzinflate` in the WordPress export | 0 occurrences |
| Injected posts or pages in the WordPress export | none |
| Outbound links to unexpected hosts | none — `scripts/qa.mjs` allowlists every permitted host |
| Cloaking (Googlebot UA vs. browser, byte-for-byte) | identical; the only difference is Cloudflare's email-obfuscation nonce |
| Wayback CDX index for the domain (226 archived URLs) | no spam or AMP URLs recorded |
| Service workers | none registered |

## What was implemented

### 1. A precise 410 rule for gambling URL shapes

```
^/(?!_astro/|images/|fonts/|api/).*(?:ultra7\d\d|ultra8\d|ultra\d{2,4}|ultraslot|
royal1\d\d|roya188|slot|gacor|judi|togel|toto|maxwin|jackpot|casino|bandar|situs|
sbobet|pragmatic|bocoran|rtp|poker|taruhan|betting|depo(?:sit)?-?pulsa|
link-?alternatif|daftar|hoki|cuan|zeus|mahjong|olympus|scatter|anti-?rungkad|
anti-?boncos|paket77).*$  → 410
```

This is safe by construction rather than by inspection:

- No legitimate URL on this site contains any of these tokens. `scripts/qa.mjs`
  proves it on every build by testing all 62 real routes against all 18 rules and
  failing if any rule matches a real page.
- Asset directories are excluded by the negative lookahead, because a
  content-hashed filename such as `/_astro/about-us.BLLiF2te.css` could contain
  one of these letter sequences by chance.
- This rule runs **after** the filesystem handler, so any real file is served
  before it is ever consulted. The WordPress-surface rules in the next section
  are literal path prefixes with no such risk, so those run *ahead* of Astro's
  trailing-slash normalisation — otherwise an extensionless path such as
  `/wp-json/wp/v2/posts` answers 308 first and only reaches its 410 on a second
  request. Production confirmed that before it was fixed.

410 rather than 404 is deliberate: Google drops a 410 from the index
substantially faster, and these URLs never had legitimate value.

### 2. Dead WordPress surfaces → 410

`/wp-admin/*`, `/wp-includes/*`, `/wp-json/*`, `/wp-content/plugins|themes|cache|upgrade/*`,
`/wp-login.php`, `/wp-cron.php`, `/wp-signup.php`, `/wp-trackback.php`,
`/xmlrpc.php`, any `*.php`, `/feed/`, `/comments/feed/`, `/*/feed/`, `/tag/*`,
`/attachment/*`, `?attachment_id=`, and any unmatched `/*/amp/`.

`/wp-content/uploads/*` is the deliberate exception — it 301s to
`/images/uploads/*`, because the Merchant Center feed's approved image URLs still
use those paths.

### 3. Hardening against reinfection

A Content Security Policy now pins script execution to `'self'` plus exactly
three third parties (Zendesk, Google Analytics, Cloudflare's email decoder).
Injected markup pointing at an attacker-controlled host cannot execute. Also
added: HSTS with preload, `X-Content-Type-Options`, `Referrer-Policy`,
`Permissions-Policy`, `Cross-Origin-Opener-Policy` and frame protection.

## There are no spam URLs to remove — confirmed 2026-08-11

This section originally set out how to hunt for the injected URLs. That hunt has
now been run in the live Search Console account and it has a definitive answer:
**there are none.**

Filtering Performance by `Query: +ultra` over 12 months and opening the **Pages**
tab returns **6 of 6** rows, all legitimate:

| Page | Clicks | Impressions |
|---|---|---|
| `/about-us/` | 175 | 6,917 |
| `/terms-conditions/` | 71 | 5,098 |
| `/contact/` | 68 | 5,719 |
| `/privacy-policy/` | 51 | 4,859 |
| `/our-blog/` | 46 | 3,002 |
| `/refund_returns/` | 2 | 72 |

The Page indexing report agrees: 43 indexed pages, no spam among them.

So the injected content was never served at separate spam URLs. It was served
**on these six real pages** — which is exactly why they showed the anomalous
Search Console profile flagged at the top of this document: policy pages ranking
at position 2.66 to 6.33 on thousands of impressions, which no genuine terms page
ever does.

### What this changes

**Nothing to submit under Removals.** There is no injected URL to remove. The
URLs Google associates with `ultra777` are pages you want indexed.

**The remedy is re-crawling, not removal.** All six pages were rewritten from
scratch in this project. Google is still serving its April 2026 memory of them.
The fix is to get them re-crawled so the clean content replaces it.

**Do this instead:**

1. Search Console → **URL Inspection**, one at a time for each of the six URLs
   above.
2. Click **Request Indexing** on each.
3. Re-check `Query: +ultra` → Pages after 2–4 weeks. Impressions should fall as
   Google re-evaluates the pages against their actual content.

That is the whole remaining action. It takes about five minutes.

### Why the 410 rules still earn their place

They are no longer removing anything currently indexed, but they remain the
correct defence:

- If any injected URL is still known to Google but below the reporting
  threshold, it returns 410 rather than a soft 404.
- They close `/wp-admin/`, `/wp-json/`, `/xmlrpc.php` and every `*.php` path as a
  scanning surface.
- Together with the CSP they mean a repeat of this attack cannot reach a visitor
  even if it reached the origin.

### Timeline of the attack

The daily data dates it precisely. Baseline was 30–45 clicks a week through
March 2026. Then:

| Week of | Clicks | Impressions |
|---|---|---|
| 2026-04-06 | 32 | 3,828 |
| 2026-04-13 | 66 | 4,571 |
| **2026-04-20** | **181** | **7,894** |
| **2026-04-27** | **226** | **6,261** |
| 2026-05-04 | 28 | 3,214 |

The spike is contained almost entirely in the last two weeks of April 2026 and
collapses immediately after — consistent with the injection being live for about
a fortnight and then removed with the WordPress install. Current traffic is 1–6
clicks a day at position 16–23, which is the site's genuine baseline.

## Expected effect

Removing 399 clicks of gambling traffic will look like a traffic decline. It is
not one. That traffic converts at zero, has never generated an enquiry, and its
presence is what put the domain's topical association at risk in the first place.

The metric to watch instead is clicks on soap-packaging queries, which is where
the 1,308 legitimate clicks and 151,265 legitimate impressions sit.
