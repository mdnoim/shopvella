"use client";

import { useState } from "react";
import { Download, Search } from "@/components/ui/Icons";
import { downloadCsv, timeAgo, toCsv, useLeads, useNow } from "@/lib/dashboard";
import { Empty, input, PageHeader, panel, primaryButton, Segments } from "./ui";

const SOURCES = ["All", "Chat discount", "Cart reminder", "Restock alert"];

export function Leads() {
  const now = useNow();
  const all = useLeads();
  const [source, setSource] = useState("All");
  const [query, setQuery] = useState("");
  const list = all.filter((l) => (source === "All" || l.source === source) && l.email.toLowerCase().includes(query.trim().toLowerCase()));

  function exportCsv() {
    const rows = list.map((l) => [l.email, l.source, l.offerCode, new Date((now - l.minutesAgo) * 60_000).toISOString()]);
    downloadCsv("shopvella-leads.csv", toCsv(["Email", "Source", "Code", "Captured at"], rows));
  }

  return (
    <>
      <PageHeader
        title="Leads"
        actions={<button type="button" onClick={exportCsv} disabled={!list.length} className={primaryButton}><Download />Export {list.length} as CSV</button>}
      >Email addresses shoppers left in the chat. Yours stays in this browser.</PageHeader>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Segments label="Source" value={source} onChange={setSource} options={SOURCES.map((s) => ({ value: s, label: s }))} />
        <div className="relative min-w-52 flex-1">
          <Search className="size-5 pointer-events-none absolute left-3 top-3 text-muted" />
          <input type="search" aria-label="Search leads" placeholder="Search by email" value={query} onChange={(e) => setQuery(e.target.value)} className={`${input} pl-10!`} />
        </div>
      </div>
      <div className={`${panel} overflow-hidden`}>
        <table className="w-full text-left">
          <thead className="border-b border-line text-[15px]">
            <tr><th scope="col" className="px-5 py-3.5 font-semibold sm:px-6">Email</th><th scope="col" className="px-3 py-3.5 font-semibold max-sm:hidden">Source</th><th scope="col" className="px-3 py-3.5 font-semibold max-sm:hidden">Code</th><th scope="col" className="px-5 py-3.5 text-right font-semibold sm:px-6">Captured</th></tr>
          </thead>
          <tbody className="divide-y divide-line">
            {list.map((l) => (
              <tr key={l.id}>
                <td className="break-all px-5 py-3.5 font-semibold sm:px-6">{l.email}{l.yours && <span className="font-medium text-muted"> (you)</span>}<span className="block text-sm font-medium text-muted sm:hidden">{[l.source, l.offerCode].filter(Boolean).join(", ")}</span></td>
                <td className="px-3 py-3.5 max-sm:hidden">{l.source}</td>
                <td className="px-3 py-3.5 max-sm:hidden">{l.offerCode || <span className="text-muted">None</span>}</td>
                <td className="whitespace-nowrap px-5 py-3.5 text-right tabular-nums text-muted sm:px-6">{timeAgo(l.minutesAgo)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && <Empty>No leads match. Try another source or email.</Empty>}
      </div>
    </>
  );
}
