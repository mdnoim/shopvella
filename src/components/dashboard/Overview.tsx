"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "@/components/ui/Icons";
import { analytics, timeAgo, useConversations, useLeads, useNow, useTickets } from "@/lib/dashboard";
import { OutcomeChart, SpeedChart, type Point } from "./Charts";
import { Empty, PageHeader, panel, Segments } from "./ui";

const TODAY = 24 * 60;
const today = analytics.days.at(-1)!;
const before = analytics.yesterdaySameTime;

const change = (now: number, then: number, unit = "") => {
  const diff = Math.round((now - then) * 10) / 10;
  if (diff === 0) return "Same as this time yesterday";
  return `${Math.abs(diff)}${unit} ${diff > 0 ? "more" : "fewer"} than this time yesterday`;
};

export function Overview() {
  const [range, setRange] = useState(30);
  const now = useNow();
  const tickets = useTickets();
  const leads = useLeads();
  const yourChat = useConversations().find((c) => c.yours && c.minutesAgo < TODAY);

  // The visitor's own chat counts too, so the numbers match the other pages.
  const yourTickets = tickets.filter((t) => t.yours && t.minutesAgo < TODAY).length;
  const handoffs = today.handedOff + yourTickets;
  const conversations = today.resolved + today.handedOff + today.open + (yourChat ? 1 : 0);
  const open = today.open + (yourChat?.status === "open" ? 1 : 0);
  const rate = Math.round((today.resolved / (today.resolved + handoffs)) * 100);
  const leadsToday = leads.filter((l) => l.minutesAgo < TODAY).length;

  const format = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric" });
  const days: Point[] = analytics.days.slice(-range).map((d) => ({ ...d, date: format.format((now - d.daysAgo * TODAY) * 60_000) }));

  const topics = Object.keys(today.topics)
    .map((name) => ({ name, count: days.reduce((sum, d) => sum + d.topics[name], 0) }))
    .sort((a, b) => b.count - a.count);
  const all = topics.reduce((sum, t) => sum + t.count, 0);

  const waiting = tickets.filter((t) => t.status === "open").sort((a, b) => Number(b.priority === "high") - Number(a.priority === "high")).slice(0, 4);
  const speedDiff = Math.round((before.firstReplySeconds - today.firstReplySeconds) * 10) / 10;

  return (
    <>
      <PageHeader title="Overview">How support is going today. Anything you do in the chat on this site is added to these numbers.</PageHeader>

      <section aria-label="Today" className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,8fr)]">
        <div className="flex flex-col justify-between gap-8 rounded-3xl border border-line bg-tile-a p-6 sm:p-7">
          <h2 className="font-semibold">Conversations today</h2>
          <div>
            <p className="text-[clamp(5rem,9vw,7.5rem)] font-bold leading-[.8] tracking-[-.06em]">{conversations}</p>
            <p className="mt-5 text-[15px]">{open} still open. {change(conversations, before.conversations)}.</p>
          </div>
        </div>
        <dl className={`${panel} grid grid-cols-1 overflow-hidden sm:grid-cols-2`}>
          <Figure label="Resolution rate" value={`${rate}%`} note={change(rate, before.resolutionRate, " points").replace("more", "higher").replace("fewer", "lower")} />
          <Figure label="Average first reply" value={`${today.firstReplySeconds} s`} note={`${speedDiff} s faster than this time yesterday`} />
          <Figure label="Handoffs to a person" value={handoffs} note={change(handoffs, before.handoffs)} />
          <Figure label="Leads captured" value={leadsToday} note={change(leadsToday, before.leads)} />
        </dl>
      </section>

      <div className="mb-4 mt-9 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold tracking-tight">Last {range} days</h2>
        <Segments label="Date range" value={range} onChange={setRange} options={[{ value: 7, label: "7 days" }, { value: 14, label: "14 days" }, { value: 30, label: "30 days" }]} />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <OutcomeChart data={days} className="lg:col-span-2" />
        <section className={`${panel} p-5 sm:p-6`}>
          <h2 className="text-xl font-bold tracking-tight">What shoppers ask about</h2>
          <p className="mt-0.5 text-[15px] text-muted">Share of conversations</p>
          <ul className="mt-6 space-y-5">
            {topics.map((t) => (
              <li key={t.name}>
                <div className="mb-1.5 flex justify-between gap-3 text-[15px]"><span>{t.name}</span><span className="tabular-nums"><strong>{Math.round((t.count / all) * 100)}%</strong><span className="sr-only">, {t.count} conversations</span></span></div>
                <div aria-hidden="true" title={`${t.count} conversations`} className="h-3"><div className="h-full rounded-r-[4px] bg-[var(--chart-resolved)]" style={{ width: `${(t.count / topics[0].count) * 100}%` }} /></div>
              </li>
            ))}
          </ul>
        </section>
        <SpeedChart data={days} className="lg:col-span-2" />
        <section className={`${panel} flex flex-col p-5 sm:p-6`}>
          <h2 className="text-xl font-bold tracking-tight">Waiting for your team</h2>
          <ul className="mt-3 flex-1 divide-y divide-line">
            {waiting.map((t) => (
              <li key={t.id} className="py-3">
                <p className="font-semibold leading-snug">{t.subject}</p>
                <p className="mt-0.5 text-sm text-muted">{t.priority === "high" ? "High priority, " : ""}{timeAgo(t.minutesAgo).toLowerCase()}</p>
              </li>
            ))}
          </ul>
          {!waiting.length && <Empty>No open tickets. Your team is up to date.</Empty>}
          <Link href="/dashboard/tickets" className="mt-3 inline-flex items-center gap-2 self-start py-1 font-semibold underline decoration-fg/30 underline-offset-4">See all tickets <ArrowRight className="size-4" /></Link>
        </section>
      </div>
    </>
  );
}

function Figure({ label, value, note }: { label: string; value: string | number; note: string }) {
  return (
    <div className="border-line p-5 not-first:border-t sm:p-6 sm:not-first:border-t-0 sm:nth-[even]:border-l sm:nth-[n+3]:border-t!">
      <dt className="font-semibold">{label}</dt>
      <dd className="mt-2">
        <span className="block text-[2.75rem] font-bold leading-none tracking-[-.045em]">{value}</span>
        <span className="mt-2 block text-[15px] text-muted">{note}</span>
      </dd>
    </div>
  );
}
