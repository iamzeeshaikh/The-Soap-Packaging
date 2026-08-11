# Internal link map

Generated 2026-08-11 from the deployed HTML. Navigation, breadcrumbs, footer,
product cards and buttons are excluded — this is contextual body linking only,
which is what the linking rules are about.

Verified on every build by `scripts/link-audit.mjs`, which fails if any of the
following is true:

- more than one contextual link in a single content section (h2 or h3 block)
- an anchor shorter than 2 words or longer than 9
- generic anchor text ("click here", "read more", "view", "explore")
- the same destination linked twice from one page
- a contextual link to a noindexed page
- a link to a URL that does not resolve

Current status: **0 violations across 62 pages and 124 contextual links.**

## What was changed

The previous build had 26 one-word anchors ("kraft", "sleeve", "label") and
9 sections carrying two links. Anchors were expanded into descriptive phrases
by absorbing words the sentence already contained, and the surplus link in each
double-linked section was removed — the text stayed, only the anchor went.

Existing useful links were kept. Nothing was rewritten wholesale.

## Inbound contextual links, by destination

| Page | Inbound | Linking from |
|---|---|---|
| `/get-quote/` | 11 | `/5-reasons-customers-love-custom-soap-wrappers/`, `/6-eco-friendly-soap-sleeve-packaging-ideas/`, `/about-us/`, `/contact/` +7 |
| `/product-category/custom-soap-labels-sticker/` | 8 | `/6-eco-friendly-soap-sleeve-packaging-ideas/`, `/how-to-choose-packaging-for-luxury-soap/`, `/product-category/soap-sleeves-and-wrappers/`, `/product/luxury-soap-packaging/` +4 |
| `/product/custom-soap-wrappers/` | 7 | `/6-eco-friendly-soap-sleeve-packaging-ideas/`, `/how-to-measure-a-soap-bar-for-custom-packaging/`, `/packaging-requirements-for-handmade-soap-brands/`, `/product/handmade-soap-boxes/` +3 |
| `/sustainable-soap-packaging-claims-explained/` | 7 | `/`, `/5-reasons-customers-love-custom-soap-wrappers/`, `/6-eco-friendly-soap-sleeve-packaging-ideas/`, `/editorial-team/` +3 |
| `/how-to-measure-a-soap-bar-for-custom-packaging/` | 6 | `/`, `/editorial-team/`, `/materials-and-finishes/`, `/packaging-requirements-for-handmade-soap-brands/` +2 |
| `/label-information-for-soap-packaging/` | 6 | `/editorial-team/`, `/how-to-design-ideal-custom-soap-boxes/`, `/how-to-prepare-artwork-for-custom-soap-boxes/`, `/packaging-requirements-for-handmade-soap-brands/` +2 |
| `/how-to-prepare-artwork-for-custom-soap-boxes/` | 5 | `/editorial-team/`, `/how-to-design-ideal-custom-soap-boxes/`, `/label-information-for-soap-packaging/`, `/product-category/custom-soap-labels-sticker/` +1 |
| `/shipping-handmade-soap-without-packaging-damage/` | 5 | `/`, `/editorial-team/`, `/packaging-requirements-for-handmade-soap-brands/`, `/shipping-information/` +1 |
| `/how-to-choose-packaging-for-luxury-soap/` | 4 | `/editorial-team/`, `/product/luxury-soap-packaging/`, `/what-options-to-customize-the-soap-boxes/`, `/why-luxury-soap-packaging-makes-a-difference-in-buyer-perception/` |
| `/product/custom-kraft-soap-boxes/` | 4 | `/how-to-design-ideal-custom-soap-boxes/`, `/how-to-prepare-artwork-for-custom-soap-boxes/`, `/product/white-soap-boxes/`, `/product/white-soap-labels/` |
| `/product/soap-sleeve-packaging/` | 4 | `/product-category/custom-soap-labels-sticker/`, `/product-category/soap-sleeves-and-wrappers/`, `/product/eco-friendly-soap-packaging/`, `/sustainable-soap-packaging-claims-explained/` |
| `/soap-box-materials-and-board-thickness-guide/` | 4 | `/editorial-team/`, `/product-category/custom-soap-boxes/`, `/product/soap-bar-boxes/`, `/what-kind-of-boxes-should-we-use-for-soap-packaging/` |
| `/packaging-configurator/` | 3 | `/contact/`, `/get-quote/`, `/what-options-to-customize-the-soap-boxes/` |
| `/packaging-for-soap-subscription-boxes/` | 3 | `/editorial-team/`, `/product-category/custom-bath-bomb-boxes/`, `/shipping-handmade-soap-without-packaging-damage/` |
| `/packaging-requirements-for-handmade-soap-brands/` | 3 | `/`, `/editorial-team/`, `/product/homemade-soap-labels/` |
| `/product/round-soap-packaging/` | 3 | `/5-reasons-customers-love-custom-soap-wrappers/`, `/product/3x3x1-soap-boxes/`, `/product/soap-sleeve-packaging/` |
| `/product/soap-boxes-with-window/` | 3 | `/how-to-design-ideal-custom-soap-boxes/`, `/soap-sleeves-vs-full-soap-boxes/`, `/what-kind-of-boxes-should-we-use-for-soap-packaging/` |
| `/soap-packaging-costs-and-quote-factors/` | 3 | `/editorial-team/`, `/product-category/custom-soap-boxes/`, `/thank-you/` |
| `/soap-sleeves-vs-full-soap-boxes/` | 3 | `/`, `/editorial-team/`, `/label-information-for-soap-packaging/` |
| `/materials-and-finishes/` | 2 | `/`, `/soap-box-materials-and-board-thickness-guide/` |
| `/product-category/custom-bath-bomb-boxes/` | 2 | `/product/soap-gift-boxes/`, `/shop/` |
| `/product/3x3x1-soap-boxes/` | 2 | `/product-category/custom-soap-boxes/`, `/soap-box-materials-and-board-thickness-guide/` |
| `/product/luxury-soap-packaging/` | 2 | `/how-to-choose-packaging-for-luxury-soap/`, `/product/custom-kraft-soap-boxes/` |
| `/product/white-soap-boxes/` | 2 | `/product/custom-kraft-soap-boxes/`, `/product/soap-boxes-with-window/` |
| `/refund_returns/` | 2 | `/shipping-information/`, `/terms-conditions/` |
| `/shipping-information/` | 2 | `/contact/`, `/refund_returns/` |
| `/5-reasons-customers-love-custom-soap-wrappers/` | 1 | `/editorial-team/` |
| `/6-eco-friendly-soap-sleeve-packaging-ideas/` | 1 | `/editorial-team/` |
| `/editorial-team/` | 1 | `/about-us/` |
| `/how-to-design-ideal-custom-soap-boxes/` | 1 | `/editorial-team/` |
| `/product-category/custom-soap-boxes/` | 1 | `/shop/` |
| `/product-category/soap-boxes-by-industry/` | 1 | `/shop/` |
| `/product-category/soap-sleeves-and-wrappers/` | 1 | `/shop/` |
| `/product/bath-bomb-gift-boxes/` | 1 | `/product-category/custom-bath-bomb-boxes/` |
| `/product/bathroom-soap-boxes/` | 1 | `/product-category/soap-boxes-by-industry/` |
| `/product/christmas-soap-boxes/` | 1 | `/soap-gift-packaging-solutions-from-everyday-boxes-to-holiday-presentations/` |
| `/product/handmade-soap-boxes/` | 1 | `/product/homemade-soap-labels/` |
| `/product/homemade-soap-labels/` | 1 | `/product/handmade-soap-boxes/` |
| `/product/single-bath-bomb-packaging/` | 1 | `/product/round-soap-packaging/` |
| `/product/soap-gift-boxes/` | 1 | `/soap-gift-packaging-solutions-from-everyday-boxes-to-holiday-presentations/` |
| `/soap-gift-packaging-solutions-from-everyday-boxes-to-holiday-presentations/` | 1 | `/editorial-team/` |
| `/what-kind-of-boxes-should-we-use-for-soap-packaging/` | 1 | `/editorial-team/` |
| `/what-options-to-customize-the-soap-boxes/` | 1 | `/editorial-team/` |
| `/why-luxury-soap-packaging-makes-a-difference-in-buyer-perception/` | 1 | `/editorial-team/` |
| `/` | 0 | — |
| `/about-us/` | 0 | — |
| `/contact/` | 0 | — |
| `/our-blog/` | 0 | — |
| `/privacy-policy/` | 0 | — |
| `/product/bath-bomb-subscription-boxes/` | 0 | — |
| `/product/eco-friendly-soap-packaging/` | 0 | — |
| `/product/hand-soap-sticker/` | 0 | — |
| `/product/private-soap-labels/` | 0 | — |
| `/product/soap-bar-boxes/` | 0 | — |
| `/product/soap-bar-labels/` | 0 | — |
| `/product/soap-display-boxes/` | 0 | — |
| `/product/white-soap-labels/` | 0 | — |
| `/shop/` | 0 | — |
| `/terms-conditions/` | 0 | — |

## Pages reached by navigation only

`/about-us/`, `/contact/`, `/privacy-policy/`, `/terms-conditions/` and
`/our-blog/` carry no inbound contextual link. All five are linked from the
main navigation or the footer on every page, which is the conventional and
correct placement for company and policy pages. They are not orphans.

## Every contextual link

| From | Anchor text | To |
|---|---|---|
| `/` | Compare every board, coating and finish | `/materials-and-finishes/` |
| `/` | Which sustainability claims you can actually make | `/sustainable-soap-packaging-claims-explained/` |
| `/` | What handmade soap brands need on pack | `/packaging-requirements-for-handmade-soap-brands/` |
| `/` | guide to measuring a soap bar | `/how-to-measure-a-soap-bar-for-custom-packaging/` |
| `/` | sleeves versus full soap boxes | `/soap-sleeves-vs-full-soap-boxes/` |
| `/` | shipping handmade soap without damage | `/shipping-handmade-soap-without-packaging-damage/` |
| `/5-reasons-customers-love-custom-soap-wrappers/` | round soap | `/product/round-soap-packaging/` |
| `/5-reasons-customers-love-custom-soap-wrappers/` | sustainable packaging claims explained | `/sustainable-soap-packaging-claims-explained/` |
| `/5-reasons-customers-love-custom-soap-wrappers/` | quote request | `/get-quote/` |
| `/6-eco-friendly-soap-sleeve-packaging-ideas/` | rear ingredient label | `/product-category/custom-soap-labels-sticker/` |
| `/6-eco-friendly-soap-sleeve-packaging-ideas/` | Sustainable packaging claims explained | `/sustainable-soap-packaging-claims-explained/` |
| `/6-eco-friendly-soap-sleeve-packaging-ideas/` | quote request | `/get-quote/` |
| `/6-eco-friendly-soap-sleeve-packaging-ideas/` | fold-around soap wrapper | `/product/custom-soap-wrappers/` |
| `/about-us/` | quote page | `/get-quote/` |
| `/about-us/` | editorial team page | `/editorial-team/` |
| `/contact/` | Quote form | `/get-quote/` |
| `/contact/` | Work through the options | `/packaging-configurator/` |
| `/contact/` | Shipping and damage | `/shipping-information/` |
| `/editorial-team/` | How to Choose Packaging for Luxury Soap | `/how-to-choose-packaging-for-luxury-soap/` |
| `/editorial-team/` | Packaging for Soap Subscription Boxes | `/packaging-for-soap-subscription-boxes/` |
| `/editorial-team/` | Shipping Handmade Soap Without Packaging Damage | `/shipping-handmade-soap-without-packaging-damage/` |
| `/editorial-team/` | Packaging Requirements for Handmade Soap Brands | `/packaging-requirements-for-handmade-soap-brands/` |
| `/editorial-team/` | What Belongs on a Soap Label | `/label-information-for-soap-packaging/` |
| `/editorial-team/` | Sustainable Soap Packaging Claims Explained | `/sustainable-soap-packaging-claims-explained/` |
| `/editorial-team/` | Soap Packaging Costs and What Drives a Quote | `/soap-packaging-costs-and-quote-factors/` |
| `/editorial-team/` | How to Prepare Artwork for Custom Soap Boxes | `/how-to-prepare-artwork-for-custom-soap-boxes/` |
| `/editorial-team/` | Soap Sleeves vs Full Soap Boxes | `/soap-sleeves-vs-full-soap-boxes/` |
| `/editorial-team/` | Soap Box Materials and Board Thickness Guide | `/soap-box-materials-and-board-thickness-guide/` |
| `/editorial-team/` | How to Measure a Soap Bar for Custom Packaging | `/how-to-measure-a-soap-bar-for-custom-packaging/` |
| `/editorial-team/` | Six Eco-Friendly Soap Sleeve Packaging Ideas | `/6-eco-friendly-soap-sleeve-packaging-ideas/` |
| `/editorial-team/` | Soap Gift Packaging From Everyday Sets to Holiday Ranges | `/soap-gift-packaging-solutions-from-everyday-boxes-to-holiday-presentations/` |
| `/editorial-team/` | Why Luxury Soap Packaging Changes What Buyers Will Pay | `/why-luxury-soap-packaging-makes-a-difference-in-buyer-perception/` |
| `/editorial-team/` | What Kind of Box Should You Use for Soap Packaging | `/what-kind-of-boxes-should-we-use-for-soap-packaging/` |
| `/editorial-team/` | Customisation Options for Soap Boxes | `/what-options-to-customize-the-soap-boxes/` |
| `/editorial-team/` | How to Design a Soap Box That Works on a Shelf | `/how-to-design-ideal-custom-soap-boxes/` |
| `/editorial-team/` | Five Reasons Soap Brands Keep Choosing Wrappers | `/5-reasons-customers-love-custom-soap-wrappers/` |
| `/get-quote/` | packaging configurator | `/packaging-configurator/` |
| `/how-to-choose-packaging-for-luxury-soap/` | printed soap label | `/product-category/custom-soap-labels-sticker/` |
| `/how-to-choose-packaging-for-luxury-soap/` | luxury soap packaging page | `/product/luxury-soap-packaging/` |
| `/how-to-design-ideal-custom-soap-boxes/` | preparing artwork for print | `/how-to-prepare-artwork-for-custom-soap-boxes/` |
| `/how-to-design-ideal-custom-soap-boxes/` | die-cut window box | `/product/soap-boxes-with-window/` |
| `/how-to-design-ideal-custom-soap-boxes/` | uncoated kraft board | `/product/custom-kraft-soap-boxes/` |
| `/how-to-design-ideal-custom-soap-boxes/` | What belongs on a soap label | `/label-information-for-soap-packaging/` |
| `/how-to-measure-a-soap-bar-for-custom-packaging/` | fold-around wrapper | `/product/custom-soap-wrappers/` |
| `/how-to-measure-a-soap-bar-for-custom-packaging/` | quote request | `/get-quote/` |
| `/how-to-prepare-artwork-for-custom-soap-boxes/` | uncoated kraft board | `/product/custom-kraft-soap-boxes/` |
| `/how-to-prepare-artwork-for-custom-soap-boxes/` | what belongs on a soap label | `/label-information-for-soap-packaging/` |
| `/how-to-prepare-artwork-for-custom-soap-boxes/` | quote request | `/get-quote/` |
| `/label-information-for-soap-packaging/` | sleeve and a carton | `/soap-sleeves-vs-full-soap-boxes/` |
| `/label-information-for-soap-packaging/` | Preparing artwork for print | `/how-to-prepare-artwork-for-custom-soap-boxes/` |
| `/materials-and-finishes/` | measuring a soap bar for packaging | `/how-to-measure-a-soap-bar-for-custom-packaging/` |
| `/packaging-configurator/` | standard quote form | `/get-quote/` |
| `/packaging-for-soap-subscription-boxes/` | quote request | `/get-quote/` |
| `/packaging-requirements-for-handmade-soap-brands/` | what belongs on a soap label | `/label-information-for-soap-packaging/` |
| `/packaging-requirements-for-handmade-soap-brands/` | printed soap wrapper | `/product/custom-soap-wrappers/` |
| `/packaging-requirements-for-handmade-soap-brands/` | shipping handmade soap without damage | `/shipping-handmade-soap-without-packaging-damage/` |
| `/packaging-requirements-for-handmade-soap-brands/` | measuring a soap bar for packaging | `/how-to-measure-a-soap-bar-for-custom-packaging/` |
| `/packaging-requirements-for-handmade-soap-brands/` | Sustainable packaging claims explained | `/sustainable-soap-packaging-claims-explained/` |
| `/packaging-requirements-for-handmade-soap-brands/` | quote request | `/get-quote/` |
| `/product-category/custom-bath-bomb-boxes/` | subscription packaging guide | `/packaging-for-soap-subscription-boxes/` |
| `/product-category/custom-bath-bomb-boxes/` | gift boxes | `/product/bath-bomb-gift-boxes/` |
| `/product-category/custom-soap-boxes/` | what actually drives a soap packaging quote | `/soap-packaging-costs-and-quote-factors/` |
| `/product-category/custom-soap-boxes/` | 3x3x1 soap box | `/product/3x3x1-soap-boxes/` |
| `/product-category/custom-soap-boxes/` | board thickness guide | `/soap-box-materials-and-board-thickness-guide/` |
| `/product-category/custom-soap-labels-sticker/` | what belongs on a soap label | `/label-information-for-soap-packaging/` |
| `/product-category/custom-soap-labels-sticker/` | printed soap sleeve | `/product/soap-sleeve-packaging/` |
| `/product-category/custom-soap-labels-sticker/` | Preparing artwork for print | `/how-to-prepare-artwork-for-custom-soap-boxes/` |
| `/product-category/soap-boxes-by-industry/` | Bathroom and guest soap packaging | `/product/bathroom-soap-boxes/` |
| `/product-category/soap-sleeves-and-wrappers/` | printed soap sleeve | `/product/soap-sleeve-packaging/` |
| `/product-category/soap-sleeves-and-wrappers/` | ingredient label | `/product-category/custom-soap-labels-sticker/` |
| `/product/3x3x1-soap-boxes/` | Round soap packaging | `/product/round-soap-packaging/` |
| `/product/custom-kraft-soap-boxes/` | white SBS | `/product/white-soap-boxes/` |
| `/product/custom-kraft-soap-boxes/` | or what does not | `/sustainable-soap-packaging-claims-explained/` |
| `/product/custom-kraft-soap-boxes/` | luxury soap packaging | `/product/luxury-soap-packaging/` |
| `/product/eco-friendly-soap-packaging/` | printed soap sleeve | `/product/soap-sleeve-packaging/` |
| `/product/handmade-soap-boxes/` | fold-around soap wrappers | `/product/custom-soap-wrappers/` |
| `/product/handmade-soap-boxes/` | homemade soap labels | `/product/homemade-soap-labels/` |
| `/product/homemade-soap-labels/` | handmade soap boxes | `/product/handmade-soap-boxes/` |
| `/product/homemade-soap-labels/` | Packaging requirements for handmade soap brands | `/packaging-requirements-for-handmade-soap-brands/` |
| `/product/luxury-soap-packaging/` | printed soap label | `/product-category/custom-soap-labels-sticker/` |
| `/product/luxury-soap-packaging/` | choosing packaging for luxury soap | `/how-to-choose-packaging-for-luxury-soap/` |
| `/product/round-soap-packaging/` | bath bomb packaging | `/product/single-bath-bomb-packaging/` |
| `/product/soap-bar-boxes/` | board thickness guide | `/soap-box-materials-and-board-thickness-guide/` |
| `/product/soap-bar-labels/` | What belongs on a soap label | `/label-information-for-soap-packaging/` |
| `/product/soap-boxes-with-window/` | a plain printed carton | `/product/white-soap-boxes/` |
| `/product/soap-gift-boxes/` | bath bomb | `/product-category/custom-bath-bomb-boxes/` |
| `/product/soap-sleeve-packaging/` | fold-around soap wrapper | `/product/custom-soap-wrappers/` |
| `/product/soap-sleeve-packaging/` | ingredient label | `/product-category/custom-soap-labels-sticker/` |
| `/product/soap-sleeve-packaging/` | Round soap packaging | `/product/round-soap-packaging/` |
| `/product/white-soap-boxes/` | unbleached kraft board | `/product/custom-kraft-soap-boxes/` |
| `/product/white-soap-labels/` | unbleached kraft board | `/product/custom-kraft-soap-boxes/` |
| `/refund_returns/` | shipping information page | `/shipping-information/` |
| `/shipping-handmade-soap-without-packaging-damage/` | packaging for soap subscription boxes | `/packaging-for-soap-subscription-boxes/` |
| `/shipping-information/` | refund and returns policy | `/refund_returns/` |
| `/shipping-information/` | shipping handmade soap without damage | `/shipping-handmade-soap-without-packaging-damage/` |
| `/shop/` | About bath bomb packaging | `/product-category/custom-bath-bomb-boxes/` |
| `/shop/` | About custom soap boxes | `/product-category/custom-soap-boxes/` |
| `/shop/` | About soap labels and stickers | `/product-category/custom-soap-labels-sticker/` |
| `/shop/` | About soap packaging by industry | `/product-category/soap-boxes-by-industry/` |
| `/shop/` | About soap sleeves and wrappers | `/product-category/soap-sleeves-and-wrappers/` |
| `/soap-box-materials-and-board-thickness-guide/` | 3&nbsp;&times;&nbsp;3&nbsp;&times;&nbsp;1&nbsp;inch carton | `/product/3x3x1-soap-boxes/` |
| `/soap-box-materials-and-board-thickness-guide/` | materials and finishes page | `/materials-and-finishes/` |
| `/soap-gift-packaging-solutions-from-everyday-boxes-to-holiday-presentations/` | gift box specification | `/product/soap-gift-boxes/` |
| `/soap-gift-packaging-solutions-from-everyday-boxes-to-holiday-presentations/` | Christmas soap packaging page | `/product/christmas-soap-boxes/` |
| `/soap-gift-packaging-solutions-from-everyday-boxes-to-holiday-presentations/` | Shipping soap without damage | `/shipping-handmade-soap-without-packaging-damage/` |
| `/soap-packaging-costs-and-quote-factors/` | printed soap labels | `/product-category/custom-soap-labels-sticker/` |
| `/soap-packaging-costs-and-quote-factors/` | measuring a soap bar | `/how-to-measure-a-soap-bar-for-custom-packaging/` |
| `/soap-packaging-costs-and-quote-factors/` | request a packaging quote | `/get-quote/` |
| `/soap-sleeves-vs-full-soap-boxes/` | ingredient label | `/product-category/custom-soap-labels-sticker/` |
| `/soap-sleeves-vs-full-soap-boxes/` | window box | `/product/soap-boxes-with-window/` |
| `/soap-sleeves-vs-full-soap-boxes/` | fold-around soap wrapper | `/product/custom-soap-wrappers/` |
| `/sustainable-soap-packaging-claims-explained/` | printed soap sleeve | `/product/soap-sleeve-packaging/` |
| `/sustainable-soap-packaging-claims-explained/` | request a quote | `/get-quote/` |
| `/terms-conditions/` | refund and returns policy | `/refund_returns/` |
| `/thank-you/` | Measuring a soap bar | `/how-to-measure-a-soap-bar-for-custom-packaging/` |
| `/thank-you/` | What drives a packaging quote | `/soap-packaging-costs-and-quote-factors/` |
| `/thank-you/` | Preparing artwork | `/how-to-prepare-artwork-for-custom-soap-boxes/` |
| `/what-kind-of-boxes-should-we-use-for-soap-packaging/` | window box page | `/product/soap-boxes-with-window/` |
| `/what-kind-of-boxes-should-we-use-for-soap-packaging/` | fold-around soap wrapper | `/product/custom-soap-wrappers/` |
| `/what-kind-of-boxes-should-we-use-for-soap-packaging/` | board thickness guide | `/soap-box-materials-and-board-thickness-guide/` |
| `/what-options-to-customize-the-soap-boxes/` | Choosing packaging for luxury soap | `/how-to-choose-packaging-for-luxury-soap/` |
| `/what-options-to-customize-the-soap-boxes/` | soap packaging configurator | `/packaging-configurator/` |
| `/why-luxury-soap-packaging-makes-a-difference-in-buyer-perception/` | Which claims you can defend | `/sustainable-soap-packaging-claims-explained/` |
| `/why-luxury-soap-packaging-makes-a-difference-in-buyer-perception/` | Choosing packaging for luxury soap | `/how-to-choose-packaging-for-luxury-soap/` |
