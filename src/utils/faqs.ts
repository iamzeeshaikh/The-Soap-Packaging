/**
 * Page-level FAQ sets that live outside the product/category data files:
 * src/data/faqs/<key>.json, where <key> is the route with slashes turned
 * into "__" (home, about-us, our-blog, product-category__custom-soap-boxes,
 * <post-slug>, ...). Pages merge these after any FAQs they already carry.
 */
export interface Faq {
  q: string;
  a: string;
}

const modules = import.meta.glob<Faq[]>('../data/faqs/*.json', { eager: true, import: 'default' });

const byKey = new Map<string, Faq[]>();
for (const [path, faqs] of Object.entries(modules)) {
  const key = path.split('/').pop()!.replace(/\.json$/, '');
  byKey.set(key, faqs);
}

export function faqsFor(key: string): Faq[] {
  return byKey.get(key) ?? [];
}

/** Existing FAQs first, then the page's extra set, with exact-question repeats dropped. */
export function mergeFaqs(base: Faq[], key: string): Faq[] {
  const seen = new Set(base.map((f) => f.q.trim().toLowerCase()));
  const out = [...base];
  for (const f of faqsFor(key)) {
    const k = f.q.trim().toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(f);
  }
  return out;
}

/** One FAQPage node per page, with the answers stripped to text. */
export function faqSchema(absUrl: string, faqs: Faq[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    '@id': `${absUrl}#faq`,
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: f.a.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
      },
    })),
  };
}
