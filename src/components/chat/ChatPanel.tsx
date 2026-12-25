"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { ArrowUp, Bag, Close, Mark, Restart } from "@/components/ui/Icons";
import { EMAIL_SHARED, STARTER_CHIPS } from "@/lib/chips";
import { brandStyle } from "@/lib/color";
import { cartStore, chatStore, settingsStore, type ChatState } from "@/lib/stores";
import type { BotSettings, Card, ChatMessage } from "@/lib/types";
import { CartView } from "./CartView";
import { EmailCaptureCard, LeadCard, ReturnConfirmedCard, TicketCard } from "./cards/ContactCards";
import { OrderCard } from "./cards/OrderCard";
import { ProductCards } from "./cards/ProductCards";
import { ReturnForm } from "./cards/ReturnForm";
import { useChat, type Surface } from "./ChatProvider";

interface Props {
  surface: Surface;
  className?: string;
  /** Shown until the visitor sends a message. */
  example?: ChatMessage[];
  /** Unsaved settings from the dashboard. Shows the widget without making it usable. */
  preview?: BotSettings;
  onClose?: () => void;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

const NOTHING: ChatState = { messages: [], mode: null };
const iconButton = "grid size-10 place-items-center rounded-xl text-muted transition-colors hover:bg-fg/10 hover:text-fg";

export function ChatPanel({ surface, className = "", example = [], preview, onClose, inputRef }: Props) {
  const chat = useChat();
  const conversation = chatStore.useStore();
  const { messages, mode } = preview ? NOTHING : conversation;
  const savedSettings = settingsStore.useStore();
  const settings = preview ?? savedSettings;
  const cart = cartStore.useStore();
  const cartCount = preview ? 0 : cart.reduce((n, l) => n + l.quantity, 0);
  const [draft, setDraft] = useState("");
  const [showCart, setShowCart] = useState(false);
  const scroller = useRef<HTMLDivElement>(null);
  const started = messages.length > 0;
  const last = messages.at(-1);

  useEffect(() => {
    const el = scroller.current;
    if (el && started) el.scrollTo({ top: el.scrollHeight });
  }, [messages, chat.thinking, started, showCart]);

  function ask(text: string) {
    chat.setSurface(surface);
    if (text === "Talk to a human") chat.send(text, { type: "talk_to_human" });
    else chat.send(text);
  }

  const chips = chat.busy && !preview ? [] : !started ? STARTER_CHIPS : last?.role === "assistant" ? last.chips ?? [] : [];
  const brand = brandStyle(settings.brandColor);

  return (
    <section
      aria-label={preview ? "Widget preview" : `Chat with ${settings.name}`} inert={Boolean(preview)} style={brand} onFocus={() => chat.setSurface(surface)}
      className={`device relative flex flex-col overflow-hidden bg-surface text-fg ${className}`}
    >
      {surface !== "floating" && <span data-page-chat aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-16" />}
      <header className="flex items-center gap-3 border-b border-line py-3 pl-4 pr-2">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[var(--brand)] text-[var(--brand-mark)] [--mark-cut:var(--brand-mark-cut)]"><Mark className="size-6" /></span>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate font-bold">{settings.name}</p>
          <p className="truncate text-sm text-muted">Fable &amp; Lace support</p>
        </div>
        <button type="button" className={`${iconButton} relative`} onClick={() => setShowCart((v) => !v)} aria-pressed={showCart} aria-label={`Cart, ${cartCount} ${cartCount === 1 ? "item" : "items"}`}>
          <Bag />
          {cartCount > 0 && <span className="absolute right-0.5 top-0.5 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-[var(--brand)] px-1 text-xs font-bold text-[var(--on-brand)]">{cartCount}</span>}
        </button>
        {started && <button type="button" className={iconButton} onClick={() => { chat.reset(); setShowCart(false); }} aria-label="Start a new chat"><Restart /></button>}
        {onClose && <button type="button" className={iconButton} onClick={onClose} aria-label="Close chat"><Close /></button>}
      </header>

      {showCart ? <CartView onClose={() => setShowCart(false)} /> : (
        <>
          <div
            ref={scroller} role="log" aria-label="Messages" aria-live={chat.surface === surface ? "polite" : "off"} tabIndex={0}
            className="relative min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-4"
          >
            <Bubble role="assistant" text={settings.greeting} />
            {!started && example.map((m) => <Message key={m.id} message={m} inert />)}
            {messages.map((m) => <Message key={m.id} message={m} />)}
            {chat.thinking && !preview && <Typing name={settings.name} />}
            {chips.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {chips.map((c) => (
                  <button key={c} type="button" onClick={() => ask(c)} className="min-h-10 rounded-full border border-fg/20 px-3.5 py-2 text-left text-sm leading-tight transition-colors hover:border-[var(--brand)] hover:bg-[var(--brand)]/15">{c}</button>
                ))}
              </div>
            )}
          </div>

          <form
            className="border-t border-line p-3"
            onSubmit={(e) => { e.preventDefault(); if (!draft.trim() || chat.busy) return; ask(draft); setDraft(""); }}
          >
            <div className="flex items-center gap-2 rounded-2xl border border-fg/20 bg-page pl-4 pr-1.5 focus-within:border-[var(--brand)]">
              <input
                ref={inputRef} value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={1000} aria-label="Your message"
                placeholder="Ask about an order, a product, a return" enterKeyHint="send" autoComplete="off"
                className="h-12 min-w-0 flex-1 text-ellipsis bg-transparent text-base outline-none placeholder:text-muted sm:text-sm"
              />
              <button type="submit" disabled={!draft.trim() || chat.busy} aria-label="Send message" className="grid size-9 shrink-0 place-items-center rounded-xl bg-[var(--brand)] text-[var(--on-brand)] transition-opacity disabled:opacity-40"><ArrowUp /></button>
            </div>
            <p className="mt-2 text-center text-xs text-muted">
              {mode === "live" ? "Replies by Claude." : mode === "demo" ? "Scripted replies." : "Ask in English, Spanish, French or German."}
            </p>
          </form>
        </>
      )}
    </section>
  );
}

function Bubble({ role, text, error }: { role: ChatMessage["role"]; text: string; error?: boolean }) {
  if (!text) return null;
  const mine = role === "user";
  return (
    <div className={`flex ${mine ? "justify-end" : "justify-start"}`}>
      <p className={`max-w-[86%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-[15px] leading-snug ${
        mine ? "rounded-br-md bg-[var(--brand)] text-[var(--on-brand)]" : error ? "rounded-bl-md border border-[#FF9B8A]/50 bg-[#FF9B8A]/10" : "rounded-bl-md bg-raised"
      }`}>
        <span className="sr-only">{mine ? "You: " : "Assistant: "}</span>{text}
      </p>
    </div>
  );
}

function Message({ message: m, inert }: { message: ChatMessage; inert?: boolean }) {
  const chat = useChat();
  return (
    <motion.div initial={inert ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="space-y-3" inert={inert}>
      <Bubble role={m.role} text={m.text} error={m.error} />
      {m.error && <button type="button" onClick={chat.retry} className="min-h-10 rounded-full border border-fg/20 px-3.5 text-sm hover:bg-fg/10">Try again</button>}
      {m.cards?.map((card, i) => <CardView key={i} card={card} message={m} />)}
    </motion.div>
  );
}

function CardView({ card, message }: { card: Card; message: ChatMessage }) {
  const chat = useChat();
  switch (card.kind) {
    case "products": return <ProductCards products={card.products} />;
    case "order": return <OrderCard order={card.order} />;
    case "return_form":
      return (
        <ReturnForm
          orders={card.orders} preselect={card.preselect} submitted={message.submitted} disabled={chat.busy}
          onSubmit={(action, label) => { chat.markSubmitted(message.id); chat.send(label, action); }}
        />
      );
    case "return_confirmed": return <ReturnConfirmedCard request={card.request} />;
    case "ticket": return <TicketCard ticket={card.ticket} />;
    case "email_capture":
      return (
        <EmailCaptureCard
          offer={card.offer} submitted={message.submitted} disabled={chat.busy}
          onSubmit={(email) => { chat.markSubmitted(message.id); chat.send(EMAIL_SHARED, { type: "submit_lead", email }); }}
        />
      );
    case "lead": return <LeadCard lead={card.lead} />;
  }
}

function Typing({ name }: { name: string }) {
  return (
    <AnimatePresence>
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex w-fit gap-1.5 rounded-2xl rounded-bl-md bg-raised px-4 py-3.5" role="status">
        <span className="sr-only">{name} is typing</span>
        {[0, 1, 2].map((i) => (
          <motion.span key={i} aria-hidden="true" className="size-1.5 rounded-full bg-fg/70" animate={{ y: [0, -4, 0] }} transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.14 }} />
        ))}
      </motion.div>
    </AnimatePresence>
  );
}
