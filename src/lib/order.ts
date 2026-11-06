/**
 * One price, one shipping story and one set of payment methods for every surface
 * that sells: the product-page order box, the Product Offer JSON-LD and the
 * Merchant feed (both read src/data/gmc-items.json, $0.30 USD), /checkout/ and
 * /api/order/, which re-prices every line from here and never trusts the browser.
 *
 * Facts as the site states them: from $0.30 per piece (site.json priceFrom, the
 * live Offer price), sold in runs of 100 up to 5,000 per design online. The
 * shipping page says shipping is free to the United States, Canada, the United
 * Kingdom, Europe, Australia and New Zealand (the 17 countries below; AU and NZ
 * added 2026-11-06 by owner decision), with 5–7 business days handling and 5–7 business
 * days in transit. Nothing is printed or paid before the free
 * digital proof is approved. Payment is a PayPal invoice or a bank transfer
 * invoice sent after approval, or cash on delivery for US and Canadian
 * addresses. Defect claims are raised within ten days of delivery
 * (/refund_returns/).
 */
import site from '../data/site.json';

export const UNIT_PRICE: number = Number(site.priceFrom); // 0.30
export const PACK_QTY = 100;
export const MIN_QTY = PACK_QTY;
export const MAX_QTY = 5000;
export const CURRENCY = 'USD';
export const ORDER_PREFIX = 'TSP';

export const money = (n: number) =>
  `$${Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const UNIT_PRICE_TEXT = money(UNIT_PRICE);

/** Every quantity the order box and checkout offer: 100, 200 … 5,000. */
export const QUANTITIES = Array.from({ length: MAX_QTY / PACK_QTY }, (_, i) => (i + 1) * PACK_QTY);

/** Snaps any number to a legal run: a multiple of 100 between 100 and 5,000, or 0 if unusable. */
export const normalizeQty = (raw: unknown) => {
  const n = Math.round(Number(raw));
  if (!Number.isFinite(n) || n <= 0) return 0;
  const snapped = Math.round(n / PACK_QTY) * PACK_QTY;
  return Math.min(MAX_QTY, Math.max(MIN_QTY, snapped));
};

export const lineTotal = (qty: number) => Math.round(qty * UNIT_PRICE * 100) / 100;

export type ShipCountry = { code: string; name: string };
/** The countries /shipping-information/ promises: the US, Canada, the UK, Europe, Australia and New Zealand. */
export const SHIP_COUNTRIES: ShipCountry[] = [
  { code: 'US', name: 'United States' },
  { code: 'CA', name: 'Canada' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'IE', name: 'Ireland' },
  { code: 'FR', name: 'France' },
  { code: 'DE', name: 'Germany' },
  { code: 'NL', name: 'Netherlands' },
  { code: 'ES', name: 'Spain' },
  { code: 'IT', name: 'Italy' },
  { code: 'CH', name: 'Switzerland' },
  { code: 'DK', name: 'Denmark' },
  { code: 'SE', name: 'Sweden' },
  { code: 'NO', name: 'Norway' },
  { code: 'FI', name: 'Finland' },
  { code: 'PL', name: 'Poland' },
  { code: 'AU', name: 'Australia' },
  { code: 'NZ', name: 'New Zealand' },
];
export const SHIP_LINE = 'Free shipping to the United States, Canada, the United Kingdom, Europe, Australia and New Zealand';
/** Free shipping to every SHIP_COUNTRIES entry: never add a shipping charge anywhere. */
export const SHIPPING_COST = 0;
/** Business days, as on /shipping-information/ and in Merchant Center. */
export const HANDLING_DAYS = { min: 5, max: 7 };
export const TRANSIT_DAYS = { min: 5, max: 7 };
export const FREE_SHIPPING_LINE =
  'Shipping is free to the US, Canada, the UK, Europe, Australia and New Zealand. Production takes 5–7 business days after you approve your proof, and delivery takes a further 5–7 business days.';
/** /shipping-information/: free shipping, 5–7 days handling + 5–7 days transit. */
export const DELIVERY_LINE =
  FREE_SHIPPING_LINE + ' Duties and import taxes outside the US are the buyer’s responsibility.';

export type PaymentMethod = { id: 'paypal' | 'bank' | 'cod'; name: string; detail: string };
export const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: 'paypal',
    name: 'PayPal invoice',
    detail:
      'We email a PayPal invoice once you approve your free digital proof. Pay with your PayPal balance or by card through PayPal. Production starts when it is paid.',
  },
  {
    id: 'bank',
    name: 'Bank transfer',
    detail:
      'We email an invoice with our bank details once you approve your free digital proof. Production starts when the transfer arrives.',
  },
  {
    id: 'cod',
    name: 'Cash on delivery',
    detail:
      'Nothing is paid up front. You pay the order total when the packaging is delivered. Available for addresses in the United States and Canada.',
  },
];
export const COD_COUNTRIES = ['US', 'CA'];
export const PAYMENT_LINE =
  'Pay by PayPal invoice or bank transfer after you approve your free digital proof, or cash on delivery in the US and Canada.';
