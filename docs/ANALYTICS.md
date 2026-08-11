# Analytics

## Starting position

There was **no analytics of any kind** on the site — no GA4, no Tag Manager, no
data layer. The only Google connection was Search Console verification.

## How it is wired

`src/components/Analytics.astro` is included once by `BaseLayout`, so it cannot
be double-mounted. It reads `PUBLIC_GA4_ID` from the environment:

- **Unset** → no gtag script is injected and `track()` becomes a no-op. No page
  ever ships a broken analytics call. This is the current state.
- **Set** → GA4 loads with `anonymize_ip: true` and `allow_google_signals: false`.

To switch on: set `PUBLIC_GA4_ID` in Vercel → Project → Settings → Environment
Variables, then redeploy.

## Two rules enforced in code, not by convention

**No personal data reaches GA4.** Only field *names* and non-identifying
selections are sent. Never a name, email, phone number, message body, or an
uploaded file's name. The `file_upload` event carries the extension and a size in
KB, and nothing else.

**Every event fires once.** Click handlers are delegated to `document` and
attached a single time. One-shot events (`form_start`) guard on a `WeakSet` keyed
to the form element, so a visitor typing in six fields produces exactly one
`form_start`. Verified: filling the same field twice still yields a single event.

## Event reference

### Engagement

| Event | Trigger | Parameters |
|---|---|---|
| `phone_click` | Any `[data-track="phone"]` — header, footer, product aside, sticky bar | `page_path`, `page_type`, `link_text`, `link_url` |
| `email_click` | Any `[data-track="email"]` | same |
| `whatsapp_click` | The floating WhatsApp button | same |
| `quote_cta_click` | Any quote CTA — header, footer, hero, sticky bar, 404 | same |
| `blog_to_product_click` | A product link inside an article | same, plus `item_name` |
| `select_item` | A product card in any grid | same, plus `item_name` |

### Forms

| Event | Trigger | Parameters |
|---|---|---|
| `form_start` | First input on a form, once per form per page view | `form_name`, `page_path`, `page_type` |
| `file_upload` | An artwork file is chosen | `form_name`, `file_extension`, `file_size_kb` |
| `form_success` | The **server** confirms delivery — not the click | `form_name`, `page_path` |
| `form_error` | Validation or delivery failure | `form_name`, `error_message` (first 100 chars, server text only) |

`form_success` is dispatched from the submit handler's response branch, so it
reflects a lead that was actually delivered. A visitor who submits and hits an
SMTP failure produces `form_error`, not `form_success`.

`form_name` values: `quick-quote`, `product-quick-quote`, `full-quote`,
`configurator`.

### Configurator

| Event | Trigger | Parameters |
|---|---|---|
| `configurator_start` | First interaction with any control | `page_path` |
| `configurator_selection` | Any option chosen, or a step change | `step`, `field`, `selection` |
| `configurator_complete` | A successful submission from the configurator | `page_path` |

`configurator_selection` carries the field label and the chosen value — "Material
/ Kraft board" — which is what makes the funnel readable. None of it is personal.

### Page views

| Event | Fires on | Parameters |
|---|---|---|
| `view_item` | Product pages | `item_name`, `item_category` |
| `view_item_list` | Category and shop pages | `item_list_name` |

Driven by `data-page-type` on `<body>`, set by the layout.

## Lead attribution without analytics

Independent of GA4, every submission carries a `lead_context` field captured on
first page view and held in `sessionStorage`, so it survives a visitor browsing
several pages before converting:

```
landing=/product/soap-sleeve-packaging/ | referrer=https://www.google.com/ |
utm_source=google utm_medium=cpc | device=mobile
```

This arrives in the notification email. It means the source of every lead is
visible in the inbox even before GA4 is switched on — which is the more useful
half of attribution for a quote-based business.

## Reports worth building once GA4 is live

1. **Conversions:** mark `form_success` as a key event. That is the number that matters.
2. **Configurator funnel:** `configurator_start` → `configurator_selection` →
   `configurator_complete`, to see which step loses people.
3. **Form abandonment:** `form_start` minus `form_success`, split by `form_name`.
   A high gap on `full-quote` and a low one on `quick-quote` would say the long
   form is too long.
4. **Product interest:** `view_item` by `item_name`, against Search Console
   impressions, to find pages with demand but no engagement.
5. **Contact preference:** `phone_click` vs `email_click` vs `whatsapp_click` by
   device. Worth knowing before investing further in any one channel.

## Verification

Tested in Chromium against the built output:

```
gtag events on a product page : ["view_item", "form_start"]
form_start after two inputs   : 1 event (no duplicate)
configurator step navigation  : steps hidden/shown correctly
configurator session restore  : selections survive a reload
```

Because `PUBLIC_GA4_ID` is unset, the test harness stubs `window.gtag` and reads
`dataLayer` directly — which also confirms nothing is sent when the ID is absent.
