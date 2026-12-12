// components/store/product-card.tsx (NEW)
"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Check, ImageOff, ShoppingCart, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart/cart-provider";
import { formatPrice } from "@/lib/money";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  const { add, qtyOf, hydrated } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  function handleAdd() {
    add({
      id: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
    });
    setJustAdded(true);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setJustAdded(false), 1200);
  }

  const inCart = qtyOf(product.id);

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="overflow-hidden rounded-2xl border border-line bg-panel"
    >
      <div className="relative aspect-square bg-panel-2">
        {product.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.imageUrl}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="size-full object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted">
            <ImageOff className="size-10" aria-hidden="true" />
          </div>
        )}
        {product.badge ? (
          <span className="absolute left-2 top-2 rounded-full bg-gold px-2.5 py-1 text-xs font-semibold text-vault">
            {product.badge}
          </span>
        ) : null}
      </div>

      <div className="flex flex-col gap-2 p-3">
        <h3 className="line-clamp-2 font-semibold text-ink">{product.name}</h3>

        {product.rating > 0 ? (
          <div className="flex items-center gap-1 text-sm">
            <Star className="size-4 fill-gold text-gold" aria-hidden="true" />
            <span className="text-ink">{product.rating.toFixed(1)}</span>
            <span className="text-muted">({product.ratingCount})</span>
          </div>
        ) : null}

        <div className="flex items-baseline gap-2">
          <span className="font-heading text-lg font-bold text-ink">
            {formatPrice(product.price)}
          </span>
          {product.oldPrice !== null ? (
            <span className="text-sm text-muted line-through">
              {formatPrice(product.oldPrice)}
            </span>
          ) : null}
        </div>

        {hydrated && inCart > 0 ? (
          <p className="text-xs text-success">In cart: {inCart}</p>
        ) : null}

        <Button fullWidth onClick={handleAdd}>
          {justAdded ? (
            <>
              <Check className="size-4" aria-hidden="true" />
              Added
            </>
          ) : (
            <>
              <ShoppingCart className="size-4" aria-hidden="true" />
              Add to Cart
            </>
          )}
        </Button>
      </div>
    </motion.article>
  );
}