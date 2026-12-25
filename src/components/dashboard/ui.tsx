export const panel = "rounded-3xl border border-line bg-surface";
export const input = "h-11 w-full rounded-xl border border-fg/45 bg-surface px-3 text-base text-fg placeholder:text-muted sm:text-[15px]";
export const primaryButton = "inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-pop px-4 text-[15px] font-semibold text-on-pop transition-[background-color,transform] hover:bg-pop-hover active:scale-[.98] disabled:pointer-events-none disabled:opacity-50";
export const quietButton = "inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-fg/35 px-4 text-[15px] font-semibold transition-colors hover:border-fg/70 disabled:pointer-events-none disabled:opacity-50";

export function PageHeader({ title, children, actions }: { title: string; children?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <header className="mb-7 flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div>
        <h1 className="text-[clamp(2.25rem,5vw,3.25rem)] font-bold leading-none tracking-[-.045em]">{title}</h1>
        {children && <p className="mt-2.5 max-w-[72ch] text-pretty text-muted">{children}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </header>
  );
}

const DOT = { open: "var(--chart-open)", handed_off: "var(--chart-handoff)", in_progress: "var(--chart-handoff)", resolved: "var(--chart-resolved)" };

export function Status({ status, label }: { status: keyof typeof DOT; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm font-semibold">
      <span aria-hidden="true" className="size-2 rounded-full" style={{ background: DOT[status] }} />{label}
    </span>
  );
}

export const Tag = ({ children }: { children: React.ReactNode }) => (
  <span className="whitespace-nowrap rounded-full bg-fg/8 px-2.5 py-1 text-[13px] leading-none">{children}</span>
);

/** A row of choices where one is active. */
export function Segments<T extends string | number>({ label, options, value, onChange }: { label: string; options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="scroll-row flex max-w-full gap-1 overflow-x-auto rounded-2xl border border-line bg-surface p-1">
      {options.map((o) => (
        <button
          key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}
          className="h-10 shrink-0 rounded-xl px-3.5 text-[15px] font-semibold text-muted transition-colors hover:text-fg aria-pressed:bg-invert aria-pressed:text-on-invert"
        >{o.label}</button>
      ))}
    </div>
  );
}

export const Empty = ({ children }: { children: React.ReactNode }) => (
  <p className="px-5 py-12 text-center text-muted">{children}</p>
);
