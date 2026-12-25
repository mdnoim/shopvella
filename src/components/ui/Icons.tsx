type IconProps = { className?: string };
const Svg = ({ className = "size-5", children }: IconProps & { children: React.ReactNode }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">{children}</svg>
);

export const ArrowUp = (p: IconProps) => <Svg {...p}><path d="M10 16V4M5 9l5-5 5 5" /></Svg>;
export const ArrowRight = (p: IconProps) => <Svg {...p}><path d="M4 10h12M11 5l5 5-5 5" /></Svg>;
export const Close = (p: IconProps) => <Svg {...p}><path d="M5 5l10 10M15 5L5 15" /></Svg>;
export const Menu = (p: IconProps) => <Svg {...p}><path d="M3 7h14M3 13h14" /></Svg>;
export const Plus = (p: IconProps) => <Svg {...p}><path d="M10 4v12M4 10h12" /></Svg>;
export const Check = (p: IconProps) => <Svg {...p}><path d="M4 10.5l4 4 8-9" /></Svg>;
export const Restart = (p: IconProps) => <Svg {...p}><path d="M4 10a6 6 0 1 0 2-4.5M4 3v3.5h3.5" /></Svg>;
export const Bag = (p: IconProps) => <Svg {...p}><path d="M4 7h12l1 10H3L4 7zM7 7V6a3 3 0 0 1 6 0v1" /></Svg>;

export const Search = (p: IconProps) => <Svg {...p}><path d="M9 15A6 6 0 1 0 9 3a6 6 0 0 0 0 12zM13.5 13.5L17 17" /></Svg>;
export const Download = (p: IconProps) => <Svg {...p}><path d="M10 3v10M6 9.5l4 4 4-4M4 17h12" /></Svg>;
export const ArrowLeft = (p: IconProps) => <Svg {...p}><path d="M16 10H4M9 5l-5 5 5 5" /></Svg>;

/** Shopvella mark: a shopping bag that is also a speech bubble. */
export function Mark({ className = "size-7" }: IconProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" aria-hidden="true">
      <path d="M11 11V9a5 5 0 0 1 10 0v2" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M7.5 10.5h17a3 3 0 0 1 3 2.7l.8 8.5a3 3 0 0 1-3 3.3H15l-6 4.6V25H6.7a3 3 0 0 1-3-3.3l.8-8.5a3 3 0 0 1 3-2.7z" fill="currentColor" />
      <path d="M11.5 16.5c1 3.4 8 3.4 9 0" stroke="var(--mark-cut)" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}
