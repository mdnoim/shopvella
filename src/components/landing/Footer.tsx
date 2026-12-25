import { Mark } from "@/components/ui/Icons";

export function Footer() {
  return (
    <footer className="overflow-hidden border-t border-line bg-footer">
      <div className="mx-auto max-w-[1320px] px-5 pt-10 sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-6">
          <a href="#top" className="flex items-center gap-2.5 text-xl font-bold tracking-tight"><span className="grid size-10 place-items-center rounded-xl bg-[var(--brand)] text-[var(--brand-mark)] [--mark-cut:var(--brand-mark-cut)]"><Mark className="size-6" /></span>Shopvella</a>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-7 gap-y-1">
            {[["#features", "Features"], ["#how-it-works", "How it works"], ["#demo", "Demo"], ["#pricing", "Pricing"], ["#faq", "FAQ"], ["/dashboard", "Dashboard"]].map(([href, label]) => (
              <a key={href} href={href} className="py-2 text-fg/80 hover:text-fg">{label}</a>
            ))}
          </nav>
        </div>
        <p aria-hidden="true" className="-mb-[.16em] mt-14 select-none text-center text-[clamp(4rem,21.5vw,18.5rem)] font-bold leading-none tracking-[-.06em] text-ghost">Shopvella</p>
      </div>
    </footer>
  );
}
