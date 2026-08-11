export interface ProductImage {
  src: string;
  origUrl?: string;
  alt: string;
  title?: string;
}

/** A named block of product copy. Which blocks a product carries, and in what
 *  order, is decided per product — there is no fixed section list. */
export interface Section {
  h: string;
  body: string;
}

export interface SpecRow {
  label: string;
  value: string;
}

export interface Product {
  slug: string;
  name: string;
  category: string;
  categoryName: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  /** The one query this page is the primary target for. Used by KEYWORD-MAP.md. */
  primaryQuery: string;
  /** One line under the H1 describing what the thing physically is. */
  summary: string;
  /** ~100-word pitch with a bullet list, shown beside the buy box. */
  pitch: string;
  intro: string;
  sections: Section[];
  specs: SpecRow[];
  faqs: { q: string; a: string }[];
  image: ProductImage | null;
  gallery: ProductImage[];
  related: string[];
  date: string;
}

export interface Category {
  slug: string;
  name: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  primaryQuery: string;
  intro: string;
  /** How to choose between the products listed on the page. */
  guidance: Section[];
  faqs: { q: string; a: string }[];
  products: string[];
  image?: string;
}

export interface Post {
  slug: string;
  title: string;
  date: string;
  updated?: string;
  category: string;
  categoryName: string;
  metaTitle: string;
  metaDescription: string;
  excerpt: string;
  readingTime?: number;
  image: ProductImage | null;
  content: string;
}

export interface PageData {
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  content: string;
}

const productModules = import.meta.glob<Product>('../data/products/*.json', { eager: true, import: 'default' });
const categoryModules = import.meta.glob<Category>('../data/categories/*.json', { eager: true, import: 'default' });
const postModules = import.meta.glob<Post>('../data/posts/*.json', { eager: true, import: 'default' });
const pageModules = import.meta.glob<PageData>('../data/pages/*.json', { eager: true, import: 'default' });

export const products: Product[] = Object.keys(productModules)
  .sort()
  .map((k) => productModules[k]);

export const productBySlug = new Map(products.map((p) => [p.slug, p]));

export const categories: Category[] = Object.keys(categoryModules)
  .sort()
  .map((k) => categoryModules[k]);

export const categoryBySlug = new Map(categories.map((c) => [c.slug, c]));

export const posts: Post[] = Object.values(postModules).sort((a, b) => (a.date < b.date ? 1 : -1));

export const postBySlug = new Map(posts.map((p) => [p.slug, p]));

export const pageBySlug = new Map(Object.values(pageModules).map((p) => [p.slug, p]));

export const productsAlpha: Product[] = [...products].sort((a, b) => a.name.localeCompare(b.name));

/** Every category a product appears in — a product may be listed in more than one. */
export function categoriesForProduct(slug: string): Category[] {
  return categories.filter((c) => c.products.includes(slug));
}

/** The category used for breadcrumbs and the Product schema. */
export function primaryCategory(p: Product): Category | undefined {
  return categoryBySlug.get(p.category);
}

/** Rough reading time for an article, at 220 words per minute. */
export function readingTime(html: string): number {
  const words = html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
