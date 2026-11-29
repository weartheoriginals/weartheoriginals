'use client';

import type { ProductCardData } from '@/components/product-card';
import Link from 'next/link';
import { useRef, useState } from 'react';
import BestSellerBadge from './best-seller-badge';

export type SwipeProductCardData = ProductCardData & { images: string[] };

function formatPrice(amount: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
}

function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d={dir === 'left' ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const arrowClass =
  'absolute top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-espresso shadow-md opacity-0 transition hover:bg-white group-hover:opacity-100 md:flex';

export default function SwipeProductCard({ product }: { product: SwipeProductCardData }) {
  const scroller = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const images = product.images.length ? product.images : [product.imageUrl];
  const many = images.length > 1;
  const href = `/p/${product.slug}`;

  function onScroll() {
    const el = scroller.current;
    if (!el) return;
    setIndex(Math.round(el.scrollLeft / el.clientWidth));
  }

  function go(dir: 1 | -1) {
    const el = scroller.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth, behavior: 'smooth' });
  }

  return (
    <div className="group w-full">
      <div className="relative">
        <div
          ref={scroller}
          onScroll={onScroll}
          className="flex aspect-3/4 w-full snap-x snap-mandatory overflow-x-auto bg-umber/5 scrollbar-none [&::-webkit-scrollbar]:hidden"
        >
          {images.map((src, i) => (
            <Link
              key={`${src}-${i}`}
              href={href}
              draggable={false}
              tabIndex={i === 0 ? 0 : -1}
              aria-hidden={i === 0 ? undefined : true}
              className="h-full w-full shrink-0 snap-start"
            >
              <img
                src={src}
                alt={product.name}
                draggable={false}
                loading={i === 0 ? 'eager' : 'lazy'}
                className="h-full w-full object-cover"
              />
            </Link>
          ))}
        </div>

        {product.isBestSeller && <BestSellerBadge corner />}

        {many && index > 0 && (
          <button type="button" aria-label="Previous image" onClick={() => go(-1)} className={`${arrowClass} left-2`}>
            <Chevron dir="left" />
          </button>
        )}
        {many && index < images.length - 1 && (
          <button type="button" aria-label="Next image" onClick={() => go(1)} className={`${arrowClass} right-2`}>
            <Chevron dir="right" />
          </button>
        )}

        {many && (
          <div className="pointer-events-none absolute bottom-2 left-1/2 flex -translate-x-1/2 gap-1.5">
            {images.map((_, i) => (
              <span
                key={i}
                className={`h-1.5 w-1.5 rounded-full transition-colors ${i === index ? 'bg-white' : 'bg-white/50'}`}
              />
            ))}
          </div>
        )}
      </div>

      <Link href={href} className="mt-2.5 block">
        <h3 className="font-display text-espresso stitch-underline inline-block text-sm">{product.name}</h3>
        <p className="mt-1 font-mono-label text-umber text-[11px]">{formatPrice(product.price)}</p>
        {product.tag && <p className="mt-1 font-mono-label text-[10px] uppercase text-brass">{product.tag}</p>}
      </Link>
    </div>
  );
}
