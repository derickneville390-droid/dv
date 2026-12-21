// components/store/product-card.tsx
"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Eye, ImageOff, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProductSheet } from "@/components/store/product-sheet";
import { useCart } from "@/components/cart/cart-provider";
import { formatPrice } from "@/lib/money";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  const { qtyOf, hydrated } = useCart();
  const [open, setOpen] = useState(false);

  const inCart = qtyOf(product.id);

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="overflow-hidden rounded-2xl border border-line bg-panel"
    >
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`View ${product.name}`}
        className="relative block aspect-square w-full bg-panel-2"
      >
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
      </button>

      <div className="flex flex-col gap-2 p-3">
        <h3 className="line-clamp-2 font-semibold text-ink">{product.name}</h3>

        {product.description ? (
          <p className="line-clamp-2 text-xs leading-relaxed text-muted">
            {product.description}
          </p>
        ) : null}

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

        <Button fullWidth onClick={() => setOpen(true)}>
          <Eye className="size-4" aria-hidden="true" />
          View
        </Button>
      </div>

      <ProductSheet
        product={product}
        open={open}
        onClose={() => setOpen(false)}
      />
    </motion.article>
  );
}
