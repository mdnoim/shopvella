"use client";

import { useId, useState } from "react";
import { Check } from "@/components/ui/Icons";
import { ticketStore } from "@/lib/stores";
import type { Lead, ReturnRequest, Ticket } from "@/lib/types";
import { brandButton, cardShell, field } from "./shared";

const validEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

function EmailForm({ button, disabled, onSubmit }: { button: string; disabled?: boolean; onSubmit: (email: string) => void }) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [error, setError] = useState(false);
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (validEmail(email.trim())) onSubmit(email.trim());
        else setError(true);
      }}
    >
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">Email address</label>
      <div className="flex gap-2">
        <input
          id={id} type="email" autoComplete="email" inputMode="email" placeholder="you@example.com" value={email} disabled={disabled}
          aria-invalid={error} aria-describedby={error ? `${id}-error` : undefined}
          onChange={(e) => { setEmail(e.target.value); setError(false); }} className={`${field} min-w-0 flex-1`}
        />
        <button type="submit" disabled={disabled} className={`${brandButton} shrink-0`}>{button}</button>
      </div>
      {error && <p id={`${id}-error`} role="alert" className="mt-1.5 text-sm text-[#FF9B8A]">Enter an address like you@example.com.</p>}
    </form>
  );
}

export function EmailCaptureCard({ offer, submitted, disabled, onSubmit }: { offer: string; submitted?: boolean; disabled?: boolean; onSubmit: (email: string) => void }) {
  return (
    <div className={`${cardShell} p-4`}>
      <p className="mb-3 text-lg font-bold leading-tight tracking-tight">{offer}</p>
      {submitted
        ? <p className="text-sm text-muted">Email added.</p>
        : <>
            <EmailForm button="Get code" disabled={disabled} onSubmit={onSubmit} />
            <p className="mt-2.5 text-sm text-muted">This is a demo. Your email is saved in this browser only.</p>
          </>}
    </div>
  );
}

export function LeadCard({ lead }: { lead: Lead }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className={`${cardShell} flex items-center justify-between gap-3 p-4`}>
      <div>
        <p className="text-sm text-muted">Your code</p>
        <p className="text-2xl font-bold tracking-tight">{lead.offerCode}</p>
      </div>
      <button
        type="button" className={brandButton}
        onClick={() => navigator.clipboard?.writeText(lead.offerCode).then(() => setCopied(true), () => {})}
      >
        {copied ? "Copied" : "Copy code"}
      </button>
    </div>
  );
}

export function TicketCard({ ticket, interactive = true }: { ticket: Ticket; interactive?: boolean }) {
  const saved = ticketStore.useStore().find((t) => t.id === ticket.id);
  const email = saved?.email ?? ticket.email;
  return (
    <div className={`${cardShell} p-4`}>
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="text-muted">Ticket {ticket.id}</span>
        <span className="rounded-full border border-fg/15 px-2.5 py-1 text-xs">With our team</span>
      </div>
      <p className="mb-3 mt-2 font-semibold leading-snug">{ticket.subject}</p>
      {email
        ? <p className="flex items-center gap-2 text-sm text-muted"><Check className="size-4 text-pop" /> <span className="min-w-0 break-words">We&apos;ll reply to {email}</span></p>
        : interactive && <EmailForm button="Save" onSubmit={(value) => ticketStore.set((all) => {
            const updated = { ...ticket, ...all.find((t) => t.id === ticket.id), email: value };
            return [updated, ...all.filter((t) => t.id !== ticket.id)];
          })} />}
    </div>
  );
}

export function ReturnConfirmedCard({ request }: { request: ReturnRequest }) {
  return (
    <div className={`${cardShell} flex gap-3 p-4`}>
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-pop text-on-pop"><Check /></span>
      <div className="text-sm">
        <p className="text-base font-bold leading-tight">Return {request.id} booked</p>
        <p className="mt-1 text-muted">{request.itemName} from order #{request.orderNumber}</p>
        <p className="text-muted">{request.resolution}. {request.reason}.</p>
      </div>
    </div>
  );
}
