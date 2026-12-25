import { ProductPhoto } from "@/components/ui/ProductPhoto";
import { formatPrice } from "@/lib/format";
import type { OrderView, TimelineStep } from "@/lib/types";
import { cardShell } from "./shared";

const dot: Record<TimelineStep["state"], string> = {
  done: "bg-pop",
  current: "bg-pop ring-4 ring-pop/25",
  upcoming: "border-2 border-fg/30 bg-page",
  problem: "bg-[#FFB454] ring-4 ring-[#FFB454]/20",
};

export function OrderCard({ order }: { order: OrderView }) {
  return (
    <article className={`${cardShell} p-4`} aria-label={`Order ${order.number}`}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm text-muted">Order #{order.number}</p>
          <p className="mt-0.5 text-lg font-bold leading-tight tracking-tight">{order.headline}</p>
        </div>
        <span className="shrink-0 rounded-full border border-fg/15 px-2.5 py-1 text-xs">{order.statusLabel}</span>
      </div>

      <ol className="mt-4">
        {order.timeline.map((step, i) => (
          <li key={step.label} className="relative flex gap-3 pb-4 last:pb-0">
            {i < order.timeline.length - 1 && (
              <span aria-hidden="true" className={`absolute left-[5px] top-4 h-full w-0.5 ${step.state === "done" ? "bg-pop" : "bg-fg/15"}`} />
            )}
            <span aria-hidden="true" className={`relative mt-1 size-3 shrink-0 rounded-full ${dot[step.state]}`} />
            <span className={`flex flex-1 justify-between gap-3 text-sm ${step.state === "upcoming" ? "text-muted" : ""}`}>
              <span>{step.label}</span>
              <span className="text-muted">{step.when}</span>
            </span>
          </li>
        ))}
      </ol>

      {order.note && <p className="mt-4 text-sm text-muted">{order.note}</p>}

      <div className="mt-4 flex items-center gap-2 border-t border-line pt-3">
        {order.items.map((i) => (
          <ProductPhoto key={i.sku} src={i.image} label={i.name} className="size-10 rounded-lg" />
        ))}
        <p className="ml-1 min-w-0 flex-1 truncate text-sm text-muted">
          {order.items.reduce((n, i) => n + i.quantity, 0)} {order.items.length === 1 && order.items[0].quantity === 1 ? "item" : "items"}
          {order.carrier && ` with ${order.carrier}`}
        </p>
        <p className="text-sm font-semibold">{formatPrice(order.total)}</p>
      </div>
    </article>
  );
}
