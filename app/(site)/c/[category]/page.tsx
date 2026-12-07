import CategoryHero from '@/components/category-hero';
import CategoryProductGrid from '@/components/category-product-grid';
import type { SwipeProductCardData } from '@/components/swipe-product-card';
import SubcategoryNav from '@/components/subcategory-nav';
import { getAllCategories, getCategoryBySlug } from '@/lib/queries/categories';
import { getProductsByCategorySlug } from '@/lib/queries/products';
import type { ProductWithImages } from '@/lib/types';
import { getProductImageUrl, PLACEHOLDER_IMAGE } from '@/lib/utils';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

const MAX_IMAGES = 5;

function toProductCardData(product: ProductWithImages): SwipeProductCardData {
  const sorted = [...product.images].sort(
    (a, b) => Number(b.is_primary) - Number(a.is_primary) || (a.display_order ?? 0) - (b.display_order ?? 0),
  );
  const images = sorted.slice(0, MAX_IMAGES).map(img => getProductImageUrl(img.image_url));
  return {
    slug: product.slug,
    name: product.name,
    price: product.price,
    isBestSeller: product.is_best_seller,
    discountPercent: Number(product.discount_percent) || 0,
    imageUrl: images[0] ?? PLACEHOLDER_IMAGE,
    images,
  };
}

export async function generateStaticParams() {
  const categories = await getAllCategories();
  return categories.map(category => ({ category: category.slug }));
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category: categorySlug } = await params;

  const category = await getCategoryBySlug(categorySlug);
  if (!category) {
    notFound();
  }

  const products = (await getProductsByCategorySlug(categorySlug)).map(toProductCardData);

  const allCategories = await getAllCategories();
  const parent = category.parent_id ? (allCategories.find(c => c.id === category.parent_id) ?? category) : category;
  const children = allCategories.filter(c => c.parent_id === parent.id);

  // Sub-category products only load behind "Load more", and only on a top-level page
  const extraProducts = category.parent_id
    ? []
    : (await Promise.all(children.map(c => getProductsByCategorySlug(c.slug)))).flat().map(toProductCardData);

  return (
    <main>
      <CategoryHero
        title={category.name}
        copy={category.hero_copy ?? ''}
        imageUrl={category.image_url ?? PLACEHOLDER_IMAGE}
        imageAlt={category.hero_image_alt ?? category.name}
      />
      <SubcategoryNav parent={parent} items={children} activeSlug={category.slug} />

      <section className="mx-auto max-w-350 px-6 md:px-10">
        <CategoryProductGrid products={products} extraProducts={extraProducts} />
      </section>
    </main>
  );
}
