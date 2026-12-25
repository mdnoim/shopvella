"use client";

import { useId, useState } from "react";
import { ProductPhoto } from "@/components/ui/ProductPhoto";
import { RESOLUTIONS, RETURN_REASONS, type ChatAction, type Resolution, type ReturnableOrder, type ReturnReason } from "@/lib/types";
import { brandButton, cardShell, field } from "./shared";

interface Props {
  orders: ReturnableOrder[];
  preselect?: { orderNumber: string; sku?: string };
  disabled?: boolean;
  submitted?: boolean;
  initialReason?: ReturnReason;
  onSubmit?: (action: Extract<ChatAction, { type: "submit_return" }>, label: string) => void;
}

export function ReturnForm({ orders, preselect, disabled, submitted, initialReason, onSubmit }: Props) {
  const id = useId();
  const first = orders.find((o) => o.number === preselect?.orderNumber) ?? orders[0];
  const [number, setNumber] = useState(first.number);
  const order = orders.find((o) => o.number === number) ?? first;
  const [sku, setSku] = useState(preselect?.sku ?? first.items[0].sku);
  const [reason, setReason] = useState<ReturnReason | "">(initialReason ?? "");
  const [resolution, setResolution] = useState<Resolution>("Refund");
  const [error, setError] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!reason) return setError(true);
    const item = order.items.find((i) => i.sku === sku) ?? order.items[0];
    onSubmit?.(
      { type: "submit_return", orderNumber: order.number, sku: item.sku, reason, resolution },
      `Return ${item.name} from order #${order.number}. ${reason}. ${resolution}, please.`,
    );
  }

  return (
    <form onSubmit={submit} noValidate className={`${cardShell} p-4`} aria-label="Return request">
      <fieldset disabled={disabled || submitted} className="space-y-4 disabled:opacity-60">
        {orders.length > 1 && (
          <div>
            <label htmlFor={`${id}-order`} className="mb-1.5 block text-sm font-semibold">Order</label>
            <select id={`${id}-order`} className={field} value={number} onChange={(e) => {
              setNumber(e.target.value);
              setSku(orders.find((o) => o.number === e.target.value)!.items[0].sku);
            }}>
              {orders.map((o) => <option key={o.number} value={o.number}>#{o.number}, {o.deliveredLabel.toLowerCase()}</option>)}
            </select>
          </div>
        )}
        <fieldset>
          <legend className="mb-1.5 flex w-full justify-between text-sm font-semibold">
            Item from #{order.number}
            <span className="font-medium text-muted">{order.daysLeft === 0 ? "Last day to return" : `${order.daysLeft} days left`}</span>
          </legend>
          <div className="space-y-2">
            {order.items.map((i) => (
              <label key={i.sku} className="flex cursor-pointer items-center gap-3 rounded-xl border border-fg/15 p-2 pr-3 has-checked:border-pop has-checked:bg-pop/10">
                <ProductPhoto src={i.image} className="size-11 rounded-lg" />
                <span className="min-w-0 flex-1 text-sm leading-tight">
                  <span className="block font-semibold">{i.name}</span>
                  <span className="text-muted">Size {i.size}</span>
                </span>
                <input type="radio" name={`${id}-item`} checked={sku === i.sku} onChange={() => setSku(i.sku)} className="size-4 accent-pop" />
              </label>
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor={`${id}-reason`} className="mb-1.5 block text-sm font-semibold">Reason</label>
          <select
            id={`${id}-reason`} className={field} value={reason} aria-invalid={error} aria-describedby={error ? `${id}-error` : undefined}
            onChange={(e) => { setReason(e.target.value as ReturnReason); setError(false); }}
          >
            <option value="" disabled>Choose a reason</option>
            {RETURN_REASONS.map((r) => <option key={r}>{r}</option>)}
          </select>
          {error && <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm text-[#FF9B8A]">Choose a reason to continue.</p>}
        </div>
        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold">What would you like?</legend>
          <div className="grid grid-cols-3 gap-1 rounded-xl border border-fg/15 p-1">
            {RESOLUTIONS.map((r) => (
              <label key={r} className="flex min-h-9 cursor-pointer items-center justify-center rounded-lg px-1 text-center text-sm leading-tight has-checked:bg-fg has-checked:font-semibold has-checked:text-page has-focus-visible:outline-2 has-focus-visible:outline-pop">
                <input type="radio" name={`${id}-resolution`} checked={resolution === r} onChange={() => setResolution(r)} className="sr-only" />
                {r}
              </label>
            ))}
          </div>
        </fieldset>
        <button type="submit" className={`${brandButton} w-full`}>{submitted ? "Sent" : "Send return request"}</button>
      </fieldset>
    </form>
  );
}
