"use client";

import { useId, useState } from "react";
import { ChatPanel } from "@/components/chat/ChatPanel";
import { useChat } from "@/components/chat/ChatProvider";
import { Check } from "@/components/ui/Icons";
import { brandStyle } from "@/lib/color";
import { resetDemo, settingsStore } from "@/lib/stores";
import type { BotSettings, ChatMessage } from "@/lib/types";
import { Modal } from "./Modal";
import { input, PageHeader, panel, primaryButton, quietButton } from "./ui";

const COLORS = [["auto", "Site colour"], ["#FF7A59", "Coral"], ["#1F9D6B", "Green"], ["#E0559A", "Pink"], ["#F5B820", "Amber"], ["#3D4F7C", "Navy"]] as const;

const EXAMPLE_REPLY: Record<BotSettings["tone"], string> = {
  friendly: "Good news! It's on its way and should be with you tomorrow.",
  formal: "Your order is in transit and is expected to arrive tomorrow.",
};

const example = (tone: BotSettings["tone"]): ChatMessage[] => [
  { id: "q", role: "user", text: "Where is my order?", createdAt: "" },
  { id: "a", role: "assistant", text: EXAMPLE_REPLY[tone], createdAt: "" },
];

export function Settings() {
  const id = useId();
  const chat = useChat();
  const saved = settingsStore.useStore();
  const [draft, setDraft] = useState(saved);
  const [message, setMessage] = useState("");
  const [tried, setTried] = useState(false);
  const [resetting, setResetting] = useState(false);
  const set = (change: Partial<BotSettings>) => { setDraft((d) => ({ ...d, ...change })); setMessage(""); };
  const changed = JSON.stringify(draft) !== JSON.stringify(saved);
  const noName = !draft.name.trim();
  const noGreeting = !draft.greeting.trim();
  const custom = !COLORS.some(([value]) => value === draft.brandColor);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (noName || noGreeting) {
      setTried(true);
      document.getElementById(`${id}-${noName ? "name" : "greeting"}`)?.focus();
      return;
    }
    const next = { ...draft, name: draft.name.trim(), greeting: draft.greeting.trim() };
    settingsStore.set(next);
    setDraft(next);
    setMessage("Saved. The chat on every page now uses these settings.");
  }

  return (
    <>
      <PageHeader title="Bot settings">Change how the bot looks and sounds. The preview updates as you type.</PageHeader>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start">
        <div className="min-w-0">
          <form onSubmit={submit} noValidate className={`${panel} space-y-7 p-5 sm:p-7`}>
            <div>
              <label htmlFor={`${id}-name`} className="mb-1.5 block font-semibold">Name</label>
              <input id={`${id}-name`} value={draft.name} maxLength={30} onChange={(e) => set({ name: e.target.value })} aria-invalid={tried && noName} aria-describedby={tried && noName ? `${id}-name-error` : undefined} className={`${input} max-w-xs`} />
              {tried && noName && <p id={`${id}-name-error`} className="mt-1.5 text-[15px] text-[var(--danger)]">Give your bot a name.</p>}
            </div>
            <fieldset>
              <legend className="mb-1.5 font-semibold">Tone</legend>
              <div className="grid gap-3 sm:grid-cols-2">
                {(["friendly", "formal"] as const).map((tone) => (
                  <label key={tone} className="block rounded-2xl border border-fg/35 p-4 has-checked:border-fg has-checked:bg-raised has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-pop-text">
                    <span className="flex items-center justify-between font-bold">{tone === "friendly" ? "Friendly" : "Formal"}<input type="radio" name={`${id}-tone`} checked={draft.tone === tone} onChange={() => set({ tone })} className="size-4.5 accent-pop" /></span>
                    <span className="mt-1.5 block text-[15px] leading-snug text-muted">{EXAMPLE_REPLY[tone]}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="mb-2 font-semibold">Brand colour</legend>
              <div className="flex flex-wrap gap-2.5">
                {COLORS.map(([value, name]) => (
                  <label key={value} className="flex h-11 items-center gap-2 rounded-xl border border-fg/35 pl-2 pr-3.5 text-[15px] has-checked:border-fg has-checked:bg-raised has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-pop-text">
                    <input type="radio" name={`${id}-color`} checked={draft.brandColor === value} onChange={() => set({ brandColor: value })} className="sr-only" />
                    <span aria-hidden="true" style={brandStyle(value)} className="grid size-7 place-items-center rounded-lg bg-[var(--brand)] text-[var(--on-brand)]">{draft.brandColor === value && <Check className="size-4" />}</span>{name}
                  </label>
                ))}
                <label className={`flex h-11 items-center gap-2 rounded-xl border pl-2 pr-3.5 text-[15px] ${custom ? "border-fg bg-raised" : "border-fg/35"}`}>
                  <input type="color" value={custom ? draft.brandColor : "#1f93dc"} onChange={(e) => set({ brandColor: e.target.value })} className="size-7 cursor-pointer rounded-lg bg-transparent" />Your own
                </label>
              </div>
            </fieldset>
            <div>
              <label htmlFor={`${id}-greeting`} className="mb-1.5 block font-semibold">Greeting</label>
              <textarea id={`${id}-greeting`} rows={3} value={draft.greeting} maxLength={400} onChange={(e) => set({ greeting: e.target.value })} aria-invalid={tried && noGreeting} aria-describedby={tried && noGreeting ? `${id}-greeting-error` : undefined} className={`${input} h-auto! py-2.5 leading-snug`} />
              {tried && noGreeting && <p id={`${id}-greeting-error`} className="mt-1.5 text-[15px] text-[var(--danger)]">Write a first message for shoppers.</p>}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button type="submit" disabled={!changed} className={primaryButton}>Save settings</button>
              <button type="button" disabled={!changed} onClick={() => { setDraft(saved); setTried(false); }} className={quietButton}>Undo changes</button>
              <p role="status" className="basis-full text-[15px] empty:hidden">{message}</p>
            </div>
          </form>
          <section className={`${panel} mt-4 flex flex-wrap items-center justify-between gap-4 p-5 sm:p-7`}>
            <div className="min-w-0 flex-1 basis-64"><h2 className="text-lg font-bold tracking-tight">Start the demo over</h2><p className="mt-1 text-[15px] text-muted">Clears your chat, cart, tickets, leads and edits from this browser.</p></div>
            <button type="button" onClick={() => setResetting(true)} className={quietButton}>Reset demo</button>
          </section>
        </div>
        <section aria-label="Live preview" className="max-lg:order-first lg:sticky lg:top-6">
          <ChatPanel surface="floating" preview={draft} example={example(draft.tone)} className="h-[430px] lg:h-[600px] max-h-[calc(100dvh-3rem)] rounded-3xl border border-fg/15 shadow-[0_40px_80px_-40px_rgba(0,0,0,.7)]" />
        </section>
      </div>
      {resetting && (
        <Modal title="Reset the demo?" onClose={() => setResetting(false)}>
          <p className="text-muted">Your chat, cart, tickets, leads, knowledge edits and bot settings will be deleted from this browser. Everything else stays.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className={primaryButton} onClick={() => { chat.reset(); resetDemo(); setDraft(settingsStore.get()); setMessage("The demo is back to how it started."); setResetting(false); }}>Reset demo</button>
            <button type="button" className={quietButton} onClick={() => setResetting(false)}>Keep everything</button>
          </div>
        </Modal>
      )}
    </>
  );
}
