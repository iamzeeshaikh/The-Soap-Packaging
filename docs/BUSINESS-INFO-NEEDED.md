# Business information needed

Every claim below was on the old site. None of it could be verified from the
codebase, the WordPress export, the Merchant Center export or the Search Console
data, so it has been **removed or qualified** rather than reprinted.

Send us whatever is true and documented and it goes back on, stated precisely.
Nothing here is a criticism of the business — it is a list of things only you
can confirm.

## 1. Claims removed from the live site

| Claim | Where it appeared | Status | What we need |
|---|---|---|---|
| "More than 1500 customers from USA, as well as from Europe" | Homepage | **Removed** | The actual figure and the date it was counted. A verifiable number is worth having |
| "Free Shipping" / "Free Design Support & Shipping" | Homepage, all 23 product pages, forms | **Removed** (41 instances) | Is shipping free? To where, above what order value, on which services? |
| "100% Satisfaction Guarantee" | Product forms, badges | **Removed** | What does it actually entitle a customer to, and how is it claimed? |
| "We contact you within an hour" / "within 10 hours" | Quote forms, thank-you page | **Removed** | A response time you can hold to on every enquiry, including weekends |
| "Online 24/7 Support Team" | All product pages | **Removed** | Actual support hours and channels |
| "No Die & Plate Charges" | All product pages, benefit strip | **Removed** | Is this universal, or above a quantity? It is a strong differentiator if true |
| "4–6 day" / "6–8 day" turnaround | Product content | **Removed** | Realistic production times per construction, and whether they exclude proofing |
| MOQ of 100 / "Low MOQ" | Product content | **Replaced** with "quoted per style" | Minimum order quantity per construction |
| "Hassle-free returns", "full refunds" | Policy pages | **Rewritten** to reflect custom manufacture | Confirm the rewritten [refund policy](../src/pages/refund_returns.astro) matches your actual practice |
| Physical sampling | Product content | **Replaced** with "ask when you request your quote" | Do you send physical samples? Free, charged, or credited against an order? |
| Payment method badges (Amex, Visa, Mastercard, PayPal, Maestro) | Product pages | **Removed** | Which methods do you actually accept? |
| "Trust Pilot" badge image | Assets | **Not used** | Is there a real Trustpilot profile? If so, the URL |

## 2. Material and regulatory claims removed

These carry legal weight in the United States under the FTC Green Guides, and
each needs documentation for the **specific stock a run is printed on** — not
for the material category in general.

| Claim | Instances removed | What would substantiate it |
|---|---|---|
| Biodegradable | 67 | A stated timeframe and disposal environment; unqualified use is specifically discouraged |
| Compostable | 17 | Certification to ASTM D6400 / D6868 for that stock, and whether it is industrial-only |
| Food-safe | 21 | Migration testing and a declaration of compliance for the board |
| FDA-approved / FDA-compliant | 13 | FDA does not "approve" packaging; a compliance statement for the specific material |
| Moisture-resistant | 22 | Paperboard is not a moisture barrier. Only meaningful with a coating specification |
| Heat-resistant | 1 | Same |
| 100% recyclable | several | Kept in the narrower, defensible form: "uncoated paperboard, recyclable in kerbside paper collection in most of the US" |
| Plastic-free | — | Achievable but must be verified across board, lamination, window film and label adhesive |
| FSC-certified | — | Chain-of-custody certification covering the printer, per job |
| Recycled percentage | — | The mill certificate for the stock used |

**What is on the site now:** uncoated paperboard recycles kerbside across most of
the US; a sleeve uses roughly a third of the board of a carton; film lamination
ends straightforward recyclability. All three are checkable by anyone holding the
pack.

If you hold mill certificates for any stock you run regularly, send them and the
specific claims go back on the relevant product pages.

## 3. Business identity to confirm

| Item | Currently published | Needs |
|---|---|---|
| Address | 123 E San Carlos St Unit #43, San Jose, CA 95112 | Confirm this is a real address you can receive mail at. It appears in Organization schema, the footer, /contact/ and both policy pages, and Merchant Center cross-checks it |
| Phone | 503-358-0443 | Confirm. Note this is an Oregon area code against a California address — not a problem, but worth knowing it looks inconsistent |
| Email | info@thesoappackaging.com | Confirmed working (SMTP configured) |
| Facebook | facebook.com/thesoappackaging | Confirm the profile exists and is active — it is in `sameAs` |
| LinkedIn | linkedin.com/company/thesoappackaging | Same |
| Legal entity name | Not published | The registered business name for the terms and privacy pages |
| Founded | Not published | An old asset says "working since 2012". If accurate it is worth stating |

## 4. Google Analytics

There was **no analytics on the site at all** — no GA4, no Tag Manager, no
verification tag beyond Search Console. A full event layer is now built and
tested (see [ANALYTICS.md](ANALYTICS.md)) but it is inert until a measurement ID
is supplied.

**To switch it on:** create a GA4 property and set `PUBLIC_GA4_ID` in the Vercel
environment (Project → Settings → Environment Variables), then redeploy. Nothing
else is required — with the variable unset, no gtag call is emitted at all.

## 5. Cloudflare is blocking AI crawlers

Verified on the live site after deploy. Cloudflare's **managed robots.txt** is
prepending its own rules ahead of the site's, and they disallow:

```
GPTBot, ClaudeBot, Google-Extended, CCBot, Bytespider,
Amazonbot, Applebot-Extended, meta-externalagent
Content-Signal: search=yes, ai-train=no, use=reference
```

The site's own robots.txt is still served underneath and Google's normal crawler
is unaffected, so indexing is fine. What is affected is AI visibility:
`Google-Extended` withdraws the site from Gemini and AI Overviews grounding, and
the GPTBot and ClaudeBot blocks remove it from those assistants' answers.

For a site being recovered from a spam association, appearing in AI answers for
"custom soap packaging" is visibility worth having. Whether to allow it is a
business decision about content licensing, not a technical one — so it has been
left alone and flagged rather than changed.

**If you want it off:** Cloudflare dashboard → the `thesoappackaging.com` zone →
Security → Settings → turn off AI Crawl Control / block AI bots. It cannot be
changed from the repository; editing `src/pages/robots.txt.ts` has no effect on
the injected block.

## 6. Returns policy countries

The Product schema declares free returns within 10 days by mail for 20
countries, carried over from the previous build. Confirm this matches your actual
policy — it is a structured-data claim Google can act on, and Merchant Center
checks it against the landing page.

## 7. Testimonials and reviews

The old site carried "Review snippet" appearances in Search Console (28,704
impressions) with **no visible reviews on any page**. No review or rating schema
has been added, and no testimonials have been written, because no verifiable
customer feedback exists in any source we have.

If you have real, attributable reviews — a Trustpilot profile, Google Business
reviews, named customers who have agreed — send them and they can be added with
correct `Review` markup. Until then there is deliberately nothing, which is the
right position: invented reviews are a Merchant Center suspension risk and the
single most common cause of packaging-site penalties.
