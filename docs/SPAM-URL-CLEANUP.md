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

So the injected content was never WordPress content. It was served outside the
CMS, and the two candidates that fit the evidence are files dropped on disk
below the application, or the AMP surface — which is where the second data point
points.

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

## Spam URLs requiring manual Search Console removal

We cannot enumerate the injected URLs from any available source — they are absent
from the Pages report, the WordPress export, and the Wayback index. They have to
be read out of the live Search Console account, which requires owner access.

**Do this in Search Console:**

1. **Performance → Search results**, set the date range to the last 16 months.
2. Filter **Queries** containing `ultra`, then `royal`, then `slot`, then
   `gacor`, then `judi`, then `situs`, then `maxwin`.
3. For each query, open it and switch to the **Pages** tab. That reveals the
   exact URL Google associated with the query — this is the list we cannot see
   from the outside.
4. For every URL that is not a legitimate page on the list in
   [MIGRATION-RECONCILIATION.md](MIGRATION-RECONCILIATION.md), submit it under
   **Removals → New request → Temporarily remove URL**, choosing *Remove this URL
   only* (or *Remove all URLs with this prefix* where a whole directory was
   injected).
5. Removals last about six months. That is enough time for the 410s to drop the
   URLs permanently — the removal buys visibility, the 410 does the real work.
6. If gambling terms are still associated with the domain after 90 days, use
   **Security Issues** to confirm no manual action is outstanding, then consider
   a reconsideration request.

Also worth doing: **Search Console → Indexing → Pages → "Not indexed"** and sort
by "Crawled – currently not indexed". Injected URLs frequently linger there.

## Expected effect

Removing 399 clicks of gambling traffic will look like a traffic decline. It is
not one. That traffic converts at zero, has never generated an enquiry, and its
presence is what put the domain's topical association at risk in the first place.

The metric to watch instead is clicks on soap-packaging queries, which is where
the 1,308 legitimate clicks and 151,265 legitimate impressions sit.
