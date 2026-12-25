"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "@/components/ui/Icons";
import { setTicketStatus, TICKET_LABEL, timeAgo, useTickets, type TicketRow } from "@/lib/dashboard";
import type { TicketStatus } from "@/lib/types";
import { PageHeader, Status } from "./ui";

const COLUMNS: TicketStatus[] = ["open", "in_progress", "resolved"];

export function Tickets() {
  const tickets = useTickets();
  const linked = useSearchParams().get("t");
  const [announcement, setAnnouncement] = useState("");

  return (
    <>
      <PageHeader title="Tickets">Chats the bot passed to a person. Ask for a human in the chat and your ticket appears here.</PageHeader>
      <p role="status" className="sr-only">{announcement}</p>
      <div className="grid gap-6 lg:grid-cols-3 lg:items-start lg:gap-4">
        {COLUMNS.map((status) => {
          const list = tickets.filter((t) => t.status === status);
          return (
            <section key={status} aria-label={`${TICKET_LABEL[status]} tickets`} className="rounded-3xl bg-raised p-3">
              <h2 className="flex items-center justify-between px-2 pb-3 pt-1"><Status status={status} label={TICKET_LABEL[status]} /><span className="text-sm font-semibold text-muted">{list.length}</span></h2>
              <ul className="space-y-3">
                {list.map((t) => (
                  <TicketItem key={t.id} ticket={t} linked={t.id === linked} onMove={(next) => {
                    setTicketStatus(t, next);
                    setAnnouncement(`${t.subject}: moved to ${TICKET_LABEL[next]}`);
                    // The card moves to another column, so keep focus on its status menu.
                    requestAnimationFrame(() => document.getElementById(`status-${t.id}`)?.focus());
                  }} />
                ))}
              </ul>
              {!list.length && <p className="px-2 pb-3 text-[15px] text-muted">{status === "open" ? "Nothing waiting. New handoffs land here." : `No tickets ${status === "resolved" ? "resolved" : "in progress"} yet.`}</p>}
            </section>
          );
        })}
      </div>
    </>
  );
}

function TicketItem({ ticket: t, linked, onMove }: { ticket: TicketRow; linked: boolean; onMove: (s: TicketStatus) => void }) {
  const item = useRef<HTMLLIElement>(null);
  useEffect(() => { if (linked) item.current?.scrollIntoView({ block: "center" }); }, [linked]);
  return (
    <li ref={item} className={`rounded-2xl border bg-surface p-4 ${linked ? "border-fg outline-1 outline-fg" : "border-line"}`}>
      <p className="flex justify-between gap-3 text-sm text-muted"><span>{t.id}{t.yours ? ", from your chat" : ""}</span><span className="shrink-0">{timeAgo(t.minutesAgo)}</span></p>
      <h3 className="mt-1.5 break-words text-[17px] font-bold leading-snug tracking-tight">{t.subject}</h3>
      {t.priority === "high" && <p className="mt-2 w-fit rounded-full bg-invert px-2.5 py-1 text-[13px] leading-none text-on-invert">High priority</p>}
      <p className="mt-2 break-words text-[15px] leading-snug text-muted">{t.summary}</p>
      <p className="mt-2.5 break-words text-[15px]">{t.email ?? "No email left"}</p>
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <select id={`status-${t.id}`} aria-label={`Status of ${t.subject}`} value={t.status} onChange={(e) => onMove(e.target.value as TicketStatus)} className="h-10 rounded-xl border border-fg/45 bg-surface px-2.5 text-base sm:text-[15px]">
          {COLUMNS.map((s) => <option key={s} value={s}>{TICKET_LABEL[s]}</option>)}
        </select>
        {t.conversationId && <Link href={`/dashboard/conversations?c=${t.conversationId}`} className="inline-flex min-h-10 items-center gap-1.5 text-[15px] font-semibold underline decoration-fg/30 underline-offset-4">Read chat <ArrowRight className="size-4" /></Link>}
      </div>
    </li>
  );
}
