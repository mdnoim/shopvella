"use client";

import { useState } from "react";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { ThemeSwitch } from "@/components/ui/ThemeSwitch";
import { Close, Mark, Menu } from "@/components/ui/Icons";

const links = [
  ["#features", "Features"],
  ["#how-it-works", "How it works"],
  ["#pricing", "Pricing"],
  ["#faq", "FAQ"],
  ["/dashboard", "Dashboard"],
];

export function Header() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-page/85 backdrop-blur-lg" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <div className="mx-auto flex h-18 max-w-[1320px] items-center justify-between gap-6 px-5 sm:px-8">
        <a href="#top" className="flex items-center gap-2.5 text-xl font-bold tracking-tight"><Mark className="size-7 text-white" />Shopvella</a>
        <nav aria-label="Main" className="hidden gap-8 md:flex">
          {links.map(([href, label]) => <a key={href} href={href} className="py-2 text-[15px] text-fg/80 transition-colors hover:text-fg">{label}</a>)}
        </nav>
        <div className="ml-auto flex items-center gap-3 md:ml-0">
        <ThemeSwitch />
        <div className="hidden md:block"><ButtonLink href="#demo" className="h-11! rounded-xl! px-4! text-[15px]! shadow-none!">Try the live demo</ButtonLink></div>
        <button type="button" className="-mr-2 grid size-11 place-items-center rounded-xl md:hidden" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          {open ? <Close className="size-6" /> : <Menu className="size-6" />}
        </button>
        </div>
      </div>
      {open && (
        <nav id="mobile-menu" aria-label="Main" className="border-t border-line px-5 pb-6 pt-2 md:hidden">
          {links.map(([href, label]) => <a key={href} href={href} onClick={() => setOpen(false)} className="block py-3 text-2xl font-bold tracking-tight">{label}</a>)}
          <a href="#demo" onClick={() => setOpen(false)} className="mt-3 flex h-13 items-center justify-center rounded-2xl bg-pop font-semibold text-on-pop">Try the live demo</a>
        </nav>
      )}
    </header>
  );
}
