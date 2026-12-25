"use client";

import { useId, useState } from "react";
import { Check } from "@/components/ui/Icons";
import { ProductPhoto } from "@/components/ui/ProductPhoto";
import { formatPrice } from "@/lib/format";
import { cartStore } from "@/lib/stores";
import type { Product } from "@/lib/types";
import { brandButton, cardShell } from "./shared";

export function addToCart(sku: string, size: string) {
  cartStore.set((lines) => {
    const same = lines.find((l) => l.sku === sku && l.size === size);
    return same
      ? lines.map((l) => (l === same ? { ...l, quantity: Math.min(l.quantity + 1, 20) } : l))
      : [...lines, { sku, size, quantity: 1 }].slice(-20);
  });
}

export function ProductCard({ product: p, className = "" }: { product: Product; className?: string }) {
  const id = useId();
  const [size, setSize] = useState(p.sizes[Math.floor(p.sizes.length / 2)]);
  const cart = cartStore.useStore();
  const inCart = cart.some((l) => l.sku === p.sku && l.size === size);
  const soldOut = p.stock === 0;

  return (
    <li className={`${cardShell} flex flex-col overflow-hidden ${className}`}>
      <ProductPhoto src={p.image} label={`${p.name} in ${p.color.toLowerCase()}`} sizes="240px" className="aspect-[5/4]" />
      <div className="flex flex-1 flex-col p-3">
        <p className="font-semibold leading-snug">{p.name}</p>
        <p className="text-sm text-muted">{p.color}</p>
        <div className="mt-2 flex items-center justify-between gap-2">
          <p className="font-semibold">
            {formatPrice(p.price)}
            {p.compareAt && <s className="ml-1.5 text-sm font-medium text-muted">{formatPrice(p.compareAt)}</s>}
          </p>
          {p.sizes.length > 1 && !soldOut && (
            <>
              <label htmlFor={id} className="sr-only">Size for {p.name}</label>
              <select id={id} value={size} onChange={(e) => setSize(e.target.value)} className="h-9 rounded-lg border border-fg/20 bg-surface px-1.5 text-base text-fg sm:text-sm">
                {p.sizes.map((s) => <option key={s}>{s}</option>)}
              </select>
            </>
          )}
        </div>
        <button type="button" disabled={soldOut} onClick={() => addToCart(p.sku, size)} className={`${brandButton} mt-3 w-full px-2`}>
          {soldOut ? "Sold out" : inCart ? <><Check className="size-4" /> Added to cart</> : "Add to cart"}
        </button>
      </div>
    </li>
  );
}

export function ProductCards({ products }: { products: Product[] }) {
  return (
    <ul className="scroll-row -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2" aria-label="Products" tabIndex={0}>
      {products.map((p) => <ProductCard key={p.sku} product={p} className="w-44 shrink-0 snap-start scroll-ml-4" />)}
    </ul>
  );
}
