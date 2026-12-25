function luminance(hex: string): number | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return null;
  const [r, g, b] = [0, 2, 4].map((i) => {
    const c = parseInt(m[1].slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * CSS variables for a custom brand colour, with text that stays readable on it.
 * "auto" returns nothing, so the page theme decides.
 */
export function brandStyle(hex: string): React.CSSProperties {
  const l = luminance(hex);
  if (l === null) return {};
  const white = 1.05 / (l + 0.05);
  const dark = (l + 0.05) / 0.0543;
  return {
    "--brand": hex,
    "--on-brand": white > dark ? "#ffffff" : "#0e0e10",
    // The logo is a graphic, so 3:1 is enough for white.
    "--brand-mark": white >= 3 ? "#ffffff" : "#0e0e10",
    "--brand-mark-cut": white >= 3 ? "#0e0e10" : hex,
  } as React.CSSProperties;
}
