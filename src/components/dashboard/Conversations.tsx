"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Search } from "@/components/ui/Icons";
import { ProductPhoto } from "@/components/ui/ProductPhoto";
import { CONVERSATION_LABEL, timeAgo, useConversations, type Attachment, type Conversation, type ConversationStatus } from "@/lib/dashboard";
import { formatPrice } from "@/lib/format";
import { findProduct } from "@/lib/store-data";
import type { OrderView } from "@/lib/types";
import { Empty, input, PageHeader, panel, Segments, Status, Tag } from "./ui";

/** What a transcript shows about an order. Customer details stay on the server. */
export type OrderSummary = Pick<OrderView, "number" | "statusLabel"> & { names: string; image: string };
type Orders = Record<string, OrderSummary>;

type Filter = "all" | ConversationStatus;

/** The open conversation lives in the address, so it can be linked to from a ticket. */
const select = (id: string | null) => window.history.replaceState(null, "", id ? `?c=${id}` : window.location.pathname);

export function Conversations({ orders }: { orders: Orders }) {
  const all = useConversations();
  const chosen = useSearchParams().get("c");
  const [filter, setFilter] = useState<Filter>("all");
  const [tag, setTag] = useState("");
  const [query, setQuery] = useState("");

  const words = query.trim().toLowerCase();
  const list = all.filter((c) =>
    (filter === "all" || c.status === filter) && (!tag || c.tags.includes(tag)) &&
    (!words || [c.shopper, c.id, ...c.messages.map((m) => m.text)].join(" ").toLowerCase().includes(words)));
  const linked = all.find((c) => c.id === chosen);
  const current = linked ?? list[0];
  const tags = [...new Set(all.flatMap((c) => c.tags))].sort();
  const count = (s: Filter) => (s === "all" ? all.length : all.filter((c) => c.status === s).length);

  return (
    <>
      <PageHeader title="Conversations">The latest chats with your shoppers. Your own chat on this site shows up at the top.</PageHeader>
      <div className={`mb-4 flex flex-wrap items-center gap-3 ${linked ? "max-lg:hidden" : ""}`}>
        <Segments<Filter>
          label="Status" value={filter} onChange={(v) => { setFilter(v); select(null); }}
          options={(["all", "open", "handed_off", "resolved"] as const).map((v) => ({ value: v, label: `${v === "all" ? "All" : CONVERSATION_LABEL[v]} ${count(v)}` }))}
        />
        <select aria-label="Tag" value={tag} onChange={(e) => { setTag(e.target.value); select(null); }} className={`${input} w-auto!`}>
          <option value="">All tags</option>
          {tags.map((t) => <option key={t}>{t}</option>)}
        </select>
        <div className="relative min-w-52 flex-1">
          <Search className="size-5 pointer-events-none absolute left-3 top-3 text-muted" />
          <input type="search" aria-label="Search conversations" placeholder="Search messages or names" value={query} onChange={(e) => { setQuery(e.target.value); select(null); }} className={`${input} pl-10!`} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:items-start">
        <div className={`${panel} overflow-hidden ${linked ? "max-lg:hidden" : ""}`}>
          <ul className="divide-y divide-line lg:max-h-[calc(100dvh-15rem)] lg:overflow-y-auto">
            {list.map((c) => (
              <li key={c.id}>
                <button
                  type="button" onClick={() => select(c.id)} aria-current={c.id === current?.id ? "true" : undefined}
                  className="block w-full px-5 py-4 text-left -outline-offset-2 transition-colors hover:bg-raised/60 lg:aria-[current]:bg-raised"
                >
                  <span className="flex items-baseline justify-between gap-3"><strong className="truncate">{c.shopper}</strong><span className="shrink-0 text-sm text-muted">{timeAgo(c.minutesAgo)}</span></span>
                  <span className="mt-0.5 block truncate text-[15px] text-muted">{c.messages.find((m) => m.role === "shopper")?.text}</span>
                  <span className="mt-2.5 flex flex-wrap items-center gap-2"><Status status={c.status} label={CONVERSATION_LABEL[c.status]} />{c.tags.map((t) => <Tag key={t}>{t}</Tag>)}</span>
                </button>
              </li>
            ))}
          </ul>
          {!list.length && <Empty>No conversations match. Try another status, tag or word.</Empty>}
        </div>
        {current && <Transcript key={current.id} conversation={current} orders={orders} opened={Boolean(linked)} />}
      </div>
    </>
  );
}

function Transcript({ conversation: c, orders, opened }: { conversation: Conversation; orders: Orders; opened: boolean }) {
  const heading = useRef<HTMLHeadingElement>(null);
  // On phones the transcript replaces the list, so move focus and scroll to it.
  useEffect(() => {
    if (!opened || !window.matchMedia("(max-width: 1023px)").matches) return;
    heading.current?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
  }, [opened]);

  return (
    <article aria-label={`Conversation with ${c.shopper}`} className={`${panel} lg:sticky lg:top-6 ${opened ? "" : "max-lg:hidden"}`}>
      <header className="border-b border-line p-5">
        <button type="button" onClick={() => select(null)} className="-ml-1 mb-3 flex h-10 items-center gap-2 font-semibold lg:hidden"><ArrowLeft />All conversations</button>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <h2 ref={heading} tabIndex={-1} className="text-2xl font-bold tracking-tight outline-none">{c.shopper}</h2>
          <Status status={c.status} label={CONVERSATION_LABEL[c.status]} />
        </div>
        <p className="mt-1 text-[15px] text-muted">{[c.yours ? "Your chat in this browser" : c.id, `started ${timeAgo(c.minutesAgo).toLowerCase()}`, c.language].filter(Boolean).join(", ")}</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">{c.tags.map((t) => <Tag key={t}>{t}</Tag>)}</div>
      </header>
      <div className="space-y-3 p-5 lg:max-h-[calc(100dvh-20rem)] lg:min-h-72 lg:overflow-y-auto" tabIndex={0} role="region" aria-label="Transcript">
        {c.messages.map((m, i) => {
          const shopper = m.role === "shopper";
          return (
            <div key={i} className={`flex flex-col gap-2 ${shopper ? "items-start" : "items-end"}`}>
              {m.text && (
                <p className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-[15px] leading-snug ${shopper ? "rounded-bl-md bg-raised" : "rounded-br-md bg-invert text-on-invert"}`}>
                  <span className="sr-only">{shopper ? `${c.shopper}: ` : "Bot: "}</span>{m.text}
                </p>
              )}
              {m.attachments?.map((a, k) => <AttachmentView key={k} attachment={a} orders={orders} />)}
            </div>
          );
        })}
      </div>
      {c.ticketId && (
        <footer className="border-t border-line px-5 py-4">
          <Link href={`/dashboard/tickets?t=${c.ticketId}`} className="inline-flex items-center gap-2 font-semibold underline decoration-fg/30 underline-offset-4">Open ticket {c.ticketId} <ArrowRight className="size-4" /></Link>
        </footer>
      )}
    </article>
  );
}

const chip = "w-[85%] max-w-sm rounded-2xl border border-line p-3 text-[15px]";

function AttachmentView({ attachment: a, orders }: { attachment: Attachment; orders: Orders }) {
  if (a.type === "note") return <div className={chip}><p className="font-semibold leading-tight">{a.label}</p><p className="mt-0.5 break-words text-sm text-muted">{a.text}</p></div>;
  if (a.type === "order") {
    const order = orders[a.number];
    if (!order) return null;
    return (
      <div className={`${chip} flex items-center gap-3`}>
        <ProductPhoto src={order.image} className="size-11 shrink-0 rounded-lg" />
        <div className="min-w-0"><p className="font-semibold leading-tight">Order #{order.number}, {order.statusLabel.toLowerCase()}</p><p className="mt-0.5 truncate text-sm text-muted">{order.names}</p></div>
      </div>
    );
  }
  return (
    <ul className={`${chip} space-y-2`}>
      {a.skus.flatMap((sku) => findProduct(sku) ?? []).map((p) => (
        <li key={p.sku} className="flex items-center gap-3"><ProductPhoto src={p.image} className="size-9 shrink-0 rounded-lg" /><span className="min-w-0 flex-1 truncate font-semibold">{p.name}</span><span>{formatPrice(p.price)}</span></li>
      ))}
    </ul>
  );
}
