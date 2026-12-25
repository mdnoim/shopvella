"use client";

import { AnimatePresence, motion } from "framer-motion";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Close, Mark } from "@/components/ui/Icons";
import { brandStyle } from "@/lib/color";
import { cartStore, settingsStore } from "@/lib/stores";
import { useChat } from "./ChatProvider";
import { ChatPanel } from "./ChatPanel";

const NUDGE_AFTER_MS = 25_000;

/** Offers help once per visit when a cart has been left alone for a while. */
function useCartNudge(paused: boolean) {
  const cart = cartStore.useStore();
  const [state, setState] = useState<"waiting" | "shown" | "finished">("waiting");
  useEffect(() => {
    if (state !== "waiting" || paused || cart.length === 0) return;
    const timer = setTimeout(() => setState("shown"), NUDGE_AFTER_MS);
    return () => clearTimeout(timer);
  }, [cart, paused, state]);
  return { visible: state === "shown" && !paused && cart.length > 0, finish: () => setState("finished") };
}

/** True while the bottom of a chat on the page itself is in view. The launcher would sit on top of its buttons. */
function usePageChatInView() {
  const path = usePathname();
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) visible.add(e.target); else visible.delete(e.target);
      setInView(visible.size > 0);
    }, { threshold: 0.3 });
    document.querySelectorAll("[data-page-chat]").forEach((el) => observer.observe(el));
    return () => { observer.disconnect(); setInView(false); };
  }, [path]);
  return inView;
}

/** Floating launcher on every page. Full-screen sheet on phones, panel on larger screens. */
export function ChatBubble() {
  const { open, setOpen, busy, send, setSurface } = useChat();
  const hidden = usePageChatInView() && !open;
  const onDashboard = usePathname().startsWith("/dashboard");
  // The nudge is for shoppers, so it stays off the dashboard and away from a chat that is already on screen.
  const nudge = useCartNudge(open || busy || hidden || onDashboard);
  const { brandColor, name } = settingsStore.useStore();
  const launcher = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const phone = window.matchMedia("(max-width: 639px)").matches;
    const opener = launcher.current;
    const root = document.documentElement;
    // On phones, focusing the input would open the keyboard over the greeting.
    (phone ? dialog.current : input.current)?.focus();
    if (phone) root.style.overflow = "hidden";

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") return setOpen(false);
      if (e.key !== "Tab" || !phone || !dialog.current) return;
      const items = [...dialog.current.querySelectorAll<HTMLElement>("button:not(:disabled), input:not(:disabled), select:not(:disabled), a[href], [tabindex='0']")];
      const edge = e.shiftKey ? items[0] : items.at(-1);
      if (document.activeElement === edge || document.activeElement === dialog.current && e.shiftKey) {
        e.preventDefault();
        (e.shiftKey ? items.at(-1) : items[0])?.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      root.style.overflow = "";
      requestAnimationFrame(() => opener?.focus({ preventScroll: true }));
    };
  }, [open, setOpen]);

  return (
    <>
      <AnimatePresence>
        {nudge.visible && (
          <motion.div
            role="status" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }}
            className="fixed bottom-23 right-4 z-40 flex w-72 items-start gap-1 rounded-2xl rounded-br-md bg-invert p-1.5 text-on-invert shadow-[0_20px_60px_-12px_rgba(0,0,0,.8)] sm:bottom-25 sm:right-6"
          >
            <button
              type="button" className="flex-1 rounded-xl p-2.5 text-left leading-snug"
              onClick={() => { nudge.finish(); setSurface("floating"); setOpen(true); send("Can you help with my cart?"); }}
            >Your cart is still here. <span className="font-bold underline underline-offset-4">Need help deciding?</span></button>
            <button type="button" onClick={nudge.finish} aria-label="Dismiss" className="grid size-10 shrink-0 place-items-center rounded-xl hover:bg-on-invert/10"><Close className="size-4" /></button>
          </motion.div>
        )}
      </AnimatePresence>
      <button
        ref={launcher} type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? "Close chat" : `Chat with ${name}`}
        style={brandStyle(brandColor)}
        className={`launcher fixed bottom-4 right-4 z-40 grid size-15 place-items-center rounded-[22px] rounded-br-md shadow-[0_12px_40px_-8px_rgba(0,0,0,.8)] transition-[transform,opacity,visibility] duration-200 hover:-translate-y-0.5 active:scale-95 sm:bottom-6 sm:right-6 ${open ? "max-sm:hidden" : ""} ${hidden ? "invisible scale-90 opacity-0" : ""}`}
      >
        <Mark className="size-8" />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={dialog} role="dialog" aria-label={`Chat with ${name}`} tabIndex={-1}
            initial={{ opacity: 0, y: 28, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 420, damping: 36 }}
            className="fixed inset-0 z-50 h-dvh origin-bottom-right outline-none sm:inset-auto sm:bottom-24 sm:right-6 sm:h-[min(680px,calc(100dvh-8rem))] sm:w-[400px]"
          >
            <ChatPanel surface="floating" onClose={() => setOpen(false)} inputRef={input} className="h-full border-fg/15 pb-[env(safe-area-inset-bottom)] shadow-[0_30px_90px_-20px_rgba(0,0,0,.9)] sm:rounded-3xl sm:border sm:pb-0" />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
