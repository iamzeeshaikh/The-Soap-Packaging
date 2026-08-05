export interface ProductImage {
  src: string;
  origUrl?: string;
  alt: string;
  title?: string;
}

export interface Product {
  slug: string;
  name: string;
  category: string;
  categoryName: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  shortDescription: string;
  description: string;
  specifications: string;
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
  products: string[];
}

export interface Post {
  slug: string;
  title: string;
  date: string;
  category: string;
  categoryName: string;
  metaTitle: string;
  metaDescription: string;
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

/** All products in stable (post id) order — the order used for grids. */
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

/** Homepage grid order — matches the live "Most Selling Products" listing (alphabetical). */
export const productsAlpha: Product[] = [...products].sort((a, b) => a.name.localeCompare(b.name));
