"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { ArrowLeft, Mark } from "@/components/ui/Icons";
import { ThemeSwitch } from "@/components/ui/ThemeSwitch";
import { useHydrated, useTickets } from "@/lib/dashboard";
import { sessionStore } from "@/lib/stores";
import { Login } from "./Login";

const links = [
  ["/dashboard", "Overview"],
  ["/dashboard/conversations", "Conversations"],
  ["/dashboard/tickets", "Tickets"],
  ["/dashboard/knowledge", "Knowledge"],
  ["/dashboard/leads", "Leads"],
  ["/dashboard/settings", "Bot settings"],
];

export function Shell({ children }: { children: React.ReactNode }) {
  const hydrated = useHydrated();
  const signedIn = sessionStore.useStore();
  if (!hydrated) return <div className="min-h-dvh" />;
  if (!signedIn) return <Login />;
  return (
    <div className="lg:grid lg:grid-cols-[264px_minmax(0,1fr)]">
      <Sidebar />
      <main id="main" className="workspace min-h-dvh min-w-0 px-4 pb-28 pt-7 sm:px-8 lg:rounded-l-[32px] lg:px-10 lg:pt-10">
        <div className="mx-auto max-w-[1240px]">{children}</div>
      </main>
    </div>
  );
}

function Sidebar() {
  const path = usePathname();
  const waiting = useTickets().filter((t) => t.status === "open").length;
  const nav = useRef<HTMLElement>(null);

  // On phones the links scroll sideways, so keep the current one in view.
  useEffect(() => {
    const row = nav.current;
    const current = row?.querySelector<HTMLElement>("[aria-current]");
    if (row && current) row.scrollTo({ left: current.offsetLeft - 20 });
  }, [path]);

  return (
    <div className="z-20 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:px-4 lg:py-6">
      <div className="flex items-center justify-between px-4 py-2 lg:px-3 lg:py-0">
        <Link href="/" className="flex items-center gap-2.5 py-2 text-xl font-bold tracking-tight"><Mark className="size-7 text-white" />Shopvella</Link>
        <div className="flex items-center lg:hidden"><ThemeSwitch /><LogOut /></div>
      </div>
      <nav ref={nav} aria-label="Dashboard" className="scroll-row flex gap-1 overflow-x-auto px-3 pb-3 [scrollbar-width:none] lg:mt-8 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0">
        {links.map(([href, label]) => {
          const active = path === href;
          return (
            <Link
              key={href} href={href} aria-current={active ? "page" : undefined}
              className={`flex h-12 shrink-0 items-center justify-between gap-2.5 rounded-2xl px-4 text-[19px] font-bold tracking-tight transition-colors ${active ? "bg-tile-a text-fg" : "hover:bg-fg/12"}`}
            >
              {label}
              {href.endsWith("tickets") && waiting > 0 && (
                <span className="grid h-6 min-w-6 place-items-center rounded-full bg-pop px-1.5 text-sm text-on-pop">{waiting}<span className="sr-only"> open</span></span>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto hidden items-center justify-between lg:flex">
        <LogOut /><ThemeSwitch />
      </div>
    </div>
  );
}

const LogOut = () => (
  <button type="button" onClick={() => sessionStore.set(false)} className="flex h-12 items-center gap-2 rounded-2xl px-4 text-[19px] font-bold tracking-tight hover:bg-fg/12">
    <ArrowLeft className="hidden size-5 lg:block" />Log out
  </button>
);
