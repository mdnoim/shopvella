"use client";

import productsJson from "@/data/products.json";
import { Close } from "@/components/ui/Icons";
import { ProductPhoto } from "@/components/ui/ProductPhoto";
import { formatPrice } from "@/lib/format";
import { cartStore } from "@/lib/stores";
import type { Product } from "@/lib/types";
import { brandButton } from "./cards/shared";

const products = productsJson as Product[];

export function CartView({ onClose }: { onClose: () => void }) {
  const lines = cartStore.useStore().flatMap((l) => {
    const product = products.find((p) => p.sku === l.sku);
    return product ? [{ ...l, product }] : [];
  });
  const total = lines.reduce((sum, l) => sum + l.product.price * l.quantity, 0);

  return (
    <div className="flex min-h-0 flex-1 flex-col p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold tracking-tight">Your cart</h3>
        <button type="button" onClick={onClose} className="rounded-lg px-2 py-1.5 text-sm font-semibold underline underline-offset-4">Back to chat</button>
      </div>
      {lines.length === 0 ? (
        <p className="mt-4 text-muted">Your cart is empty. Ask for something in the chat and add it from there.</p>
      ) : (
        <>
          <ul className="mt-3 min-h-0 flex-1 divide-y divide-line overflow-y-auto">
            {lines.map((l) => (
              <li key={`${l.sku}-${l.size}`} className="flex items-center gap-3 py-3">
                <ProductPhoto src={l.product.image} className="size-14 rounded-xl" />
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-semibold">{l.product.name}</p>
                  <p className="text-muted">{l.size === "One size" ? l.size : `Size ${l.size}`}{l.quantity > 1 && `, quantity ${l.quantity}`}</p>
                </div>
                <p className="text-sm font-semibold">{formatPrice(l.product.price * l.quantity)}</p>
                <button
                  type="button" aria-label={`Remove ${l.product.name}, size ${l.size}`}
                  onClick={() => cartStore.set((all) => all.filter((x) => !(x.sku === l.sku && x.size === l.size)))}
                  className="grid size-9 place-items-center rounded-lg text-muted hover:bg-fg/10 hover:text-fg"
                ><Close className="size-4" /></button>
              </li>
            ))}
          </ul>
          <div className="border-t border-line pt-4">
            <p className="flex justify-between font-bold"><span>Total</span><span>{formatPrice(total)}</span></p>
            <p className="mb-3 mt-1 text-sm text-muted">Checkout is switched off in this demo.</p>
            <button type="button" onClick={onClose} className={`${brandButton} w-full`}>Back to chat</button>
          </div>
        </>
      )}
    </div>
  );
}
