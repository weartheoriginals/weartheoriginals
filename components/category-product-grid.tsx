'use client';

import { useState } from 'react';
import SwipeProductCard, { type SwipeProductCardData } from './swipe-product-card';

export default function CategoryProductGrid({
  products,
  extraProducts,
}: {
  products: SwipeProductCardData[];
  extraProducts: SwipeProductCardData[];
}) {
  const [open, setOpen] = useState(false);
  const showExtra = open || products.length === 0;
  const visible = showExtra ? [...products, ...extraProducts] : products;

  if (visible.length === 0) {
    return <p className="py-16 text-center text-umber">No pieces available in this category yet.</p>;
  }

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-x-5 gap-y-10 md:gap-x-6 md:gap-y-12 py-12 md:py-16">
        {visible.map(product => (
          <SwipeProductCard key={product.slug} product={product} />
        ))}
      </div>

      {!showExtra && extraProducts.length > 0 && (
        <div className="flex justify-center pb-16 md:pb-20">
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="font-mono-label border border-espresso/30 px-8 py-3 text-[11px] uppercase text-espresso transition-colors hover:bg-espresso/5"
          >
            Load more
          </button>
        </div>
      )}
    </>
  );
}
