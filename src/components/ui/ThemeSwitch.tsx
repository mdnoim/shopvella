"use client";

import { useEffect } from "react";
import { themeStore } from "@/lib/stores";

/** Swaps between the violet and the sky-and-yellow colour versions. */
export function ThemeSwitch() {
  const theme = themeStore.useStore();
  const next = theme === "sky" ? "violet" : "sky";
  // Read the store directly: during hydration `theme` is still the default.
  useEffect(() => { document.documentElement.dataset.theme = themeStore.get(); }, [theme]);

  return (
    <button
      type="button" onClick={() => themeStore.set(next)} title="Change colours"
      aria-label={next === "sky" ? "Switch to blue and yellow" : "Switch to black and violet"}
      className="grid size-11 place-items-center rounded-xl transition-colors hover:bg-fg/10"
    >
      <span aria-hidden="true" className="size-6 rounded-full border-2 border-fg" style={{ background: next === "sky" ? "linear-gradient(115deg,#1f93dc 50%,#f8e547 50%)" : "linear-gradient(115deg,#0e0e10 50%,#7b61ff 50%)" }} />
    </button>
  );
}
