"use client";

import { useCart } from "@/lib/cart-context";
import { getFinalPrice, type ProductSummary } from "@/lib/product-ui";
import type { GroupedVariants, ProductVariant } from "@/lib/types";
import { isSelectionComplete, resolveVariantIds } from "@/lib/variant-helpers";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import BestSellerBadge from "./best-seller-badge";
import OptionPicker from "./option-picker";
import Price from "./price";
import StarRating from "./star-rating";

export default function ProductInfo({
  product,
  imageUrl,
  variants,
  grouped,
  selections,
  onSelect,
  rating,
}: {
  product: ProductSummary;
  imageUrl: string;
  variants: ProductVariant[];
  grouped: GroupedVariants;
  selections: Record<string, string>;
  onSelect: (attr: string, value: string) => void;
  rating: { rating: number; count: number };
}) {
  const { addItem } = useCart();
  const router = useRouter();
  const [added, setAdded] = useState(false);
  const [error, setError] = useState("");

  const attrs = Object.keys(grouped);
  const outOfStock = !product.isInStock;
  const finalPrice = getFinalPrice(product.price, product.discountPercent);
  const hasDiscount = finalPrice < product.price;

  function pick(attr: string, value: string) {
    onSelect(attr, value);
    setError("");
  }

  function addToCart(): boolean {
    const base = {
      product_id: product.id,
      slug: product.slug,
      name: product.name,
      price: finalPrice,
      originalPrice: product.price,
      imageUrl,
    };

    if (attrs.length > 0) {
      if (!isSelectionComplete(grouped, selections)) {
        setError("Please select an option for every attribute.");
        return false;
      }
      const variantIds = resolveVariantIds(variants, selections);
      if (!variantIds) {
        setError("That combination is not available.");
        return false;
      }
      if (outOfStock) {
        setError("This product is out of stock.");
        return false;
      }
      addItem({ ...base, customizations: selections, variantIds });
    } else {
      addItem({ ...base, customizations: {}, variantIds: [] });
    }
    return true;
  }

  function handleAdd() {
    if (!addToCart()) return;
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
  }

  function handleBuyNow() {
    if (addToCart()) router.push("/cart");
  }

  const shipsText =
    product.processingMin && product.processingMax
      ? `Ships within ${product.processingMin}-${product.processingMax} business days`
      : null;

  return (
    <div className="md:sticky md:top-28 self-start">
      {product.isBestSeller && <BestSellerBadge className="mb-4" />}
      <p className="font-mono-label text-xs uppercase tracking-widest text-umber">
        {product.brand}
      </p>
      <h1 className="mt-2 font-display font-light text-3xl md:text-4xl text-espresso">
        {product.name}
      </h1>

      <div className="mt-6 flex items-baseline gap-3">
        <p className="font-display text-2xl text-espresso">
          <Price amount={finalPrice} />
        </p>
        {hasDiscount && (
          <>
            <p className="text-base text-umber line-through">
              <Price amount={product.price} />
            </p>
            <p className="font-mono-label text-xs uppercase tracking-wider text-brass">
              {Math.round(product.discountPercent)}% off
            </p>
          </>
        )}
      </div>

      {!outOfStock && product.fomoQuantity && (
        <p className="mt-3 inline-flex items-center gap-2 border border-brass/40 bg-brass/10 px-3 py-1.5 font-mono-label text-xs uppercase tracking-wider text-brass">
          <span className="h-2 w-2 animate-pulse rounded-full bg-brass" />
          Only {product.fomoQuantity} left in stock
        </p>
      )}
      <div className="mt-3">
        <StarRating rating={rating.rating} count={rating.count} />
      </div>

      {attrs.length > 0 && (
        <div
          className={`mt-6 grid gap-3 border-t border-espresso/10 pt-6 ${
            attrs.length === 1 ? "grid-cols-1" : "grid-cols-2"
          }`}
        >
          {attrs.map((attr) => (
            <div key={attr}>
              {/* <div className="flex items-baseline justify-between">
                <p className="text-sm text-umber">{attr}</p>
                <p className="text-base font-medium text-espresso">{selections[attr]}</p>
              </div> */}

              <OptionPicker
                label={attr}
                options={grouped[attr]}
                value={selections[attr]}
                onChange={(value) => pick(attr, value)}
              />
            </div>
          ))}
        </div>
      )}

      {error && <p className="mt-4 text-sm text-red-500">{error}</p>}

      <button
        type="button"
        onClick={handleAdd}
        disabled={outOfStock}
        className="mt-8 w-full bg-espresso text-ivory font-mono-label text-[12px] uppercase py-4 hover:bg-umber transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {outOfStock ? "Out of Stock" : added ? "Added to Bag" : "Add to Bag"}
      </button>

      <button
        type="button"
        onClick={handleBuyNow}
        disabled={outOfStock}
        className="mt-3 w-full bg-brass text-ivory font-mono-label text-[12px] uppercase py-4 hover:bg-saddle transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Buy Now
      </button>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-espresso/10 pt-6">
        <div>
          <p className="text-sm text-espresso">
            {product.freeDelivery ? "Free Shipping" : "Shipping"}
          </p>
          <p className="text-xs text-umber">
            {product.freeDelivery ? "On this item" : "Calculated at checkout"}
          </p>
        </div>
        <div>
          <p className="text-sm text-espresso">Secure Payment</p>
          <p className="text-xs text-umber">100% protected</p>
        </div>
        <div>
          <p className="text-sm text-espresso">Easy Returns</p>
          <p className="text-xs text-umber">Details below</p>
        </div>
      </div>

      <p className="mt-5 text-xs text-umber">
        {outOfStock ? "Out of stock" : "In stock"}
        {shipsText && !outOfStock ? ` · ${shipsText}` : ""}
      </p>

      <div className="mt-6 border-t border-espresso/10 pt-6">
        <p className="text-sm text-umber">Want this customized?</p>
        <Link
          href={`/custom?product=${product.slug}`}
          className="mt-3 flex w-full items-center justify-center border border-espresso px-5 py-3.5 font-mono-label text-[12px] uppercase tracking-widest text-espresso transition-colors hover:bg-espresso hover:text-ivory"
        >
          Request Customization
        </Link>
      </div>
    </div>
  );
}
