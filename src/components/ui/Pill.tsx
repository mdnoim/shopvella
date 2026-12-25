export function Pill({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <span className={`inline-flex items-center gap-2 rounded-full border border-fg/20 px-3.5 py-1.5 text-sm text-fg ${className}`}>{children}</span>;
}
