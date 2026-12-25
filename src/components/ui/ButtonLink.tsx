export function ButtonLink({ href, children, variant = "primary", className = "" }: { href: string; children: React.ReactNode; variant?: "primary" | "quiet"; className?: string }) {
  const look = variant === "primary"
    ? "bg-pop text-on-pop hover:bg-pop-hover shadow-[0_10px_40px_-10px_var(--glow-strong)]"
    : "border border-fg/40 text-fg hover:border-fg/60";
  return (
    <a href={href} className={`inline-flex h-13 items-center justify-center gap-2 whitespace-nowrap rounded-2xl px-6 text-base font-semibold transition-[background-color,border-color,transform] active:scale-[.98] ${look} ${className}`}>{children}</a>
  );
}
