"use client";

import { MotionConfig } from "framer-motion";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { cartStore, chatStore, knowledgeStore, leadStore, returnStore, settingsStore, ticketStore } from "@/lib/stores";
import type { Card, ChatAction, ChatEvent, ChatMessage } from "@/lib/types";

export type Surface = "hero" | "demo" | "floating";

interface ChatContextValue {
  busy: boolean;
  /** True until the first word of a reply arrives. */
  thinking: boolean;
  /** The panel the visitor is using. Only that one announces replies to screen readers. */
  surface: Surface | null;
  setSurface: (s: Surface) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  send: (text: string, action?: ChatAction) => void;
  retry: () => void;
  reset: () => void;
  markSubmitted: (messageId: string) => void;
}

const ChatContext = createContext<ChatContextValue | null>(null);

export function useChat() {
  const value = useContext(ChatContext);
  if (!value) throw new Error("useChat must be used inside <ChatProvider>");
  return value;
}

const makeMessage = (role: ChatMessage["role"], text: string): ChatMessage => ({
  id: crypto.randomUUID(), role, text, createdAt: new Date().toISOString(),
});

/** A short note about each card, so the assistant remembers what is on screen. */
function describeCards(cards: Card[] = []): string {
  return cards.map((c) => {
    switch (c.kind) {
      case "products": return `Products: ${c.products.map((p) => `${p.name} (${p.sku})`).join(", ")}`;
      case "order": return `Order #${c.order.number}, ${c.order.statusLabel}`;
      case "return_form": return "Return form";
      case "return_confirmed": return `Return ${c.request.id} booked for ${c.request.itemName}`;
      case "ticket": return `Support ticket ${c.ticket.id} created`;
      case "email_capture": return "Email form for the discount";
      case "lead": return `Discount code ${c.lead.offerCode} issued`;
    }
  }).join(". ").slice(0, 600);
}

/** Save anything the dashboard needs. */
function recordCards(cards: Card[]) {
  for (const c of cards) {
    if (c.kind === "ticket") ticketStore.set((all) => [c.ticket, ...all]);
    if (c.kind === "lead") leadStore.set((all) => [c.lead, ...all.filter((l) => l.email !== c.lead.email)]);
    if (c.kind === "return_confirmed") returnStore.set((all) => [c.request, ...all]);
  }
}

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [busy, setBusy] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [surface, setSurface] = useState<Surface | null>(null);
  const [open, setOpen] = useState(false);
  const running = useRef<AbortController | null>(null);

  useEffect(() => () => running.current?.abort(), []);

  const request = useCallback(async (action?: ChatAction) => {
    const controller = new AbortController();
    running.current = controller;
    setBusy(true);
    setThinking(true);

    const reply = makeMessage("assistant", "");
    const update = (change: (m: ChatMessage) => ChatMessage) => {
      if (controller.signal.aborted) return;
      setThinking(false);
      chatStore.set((s) => {
        const exists = s.messages.some((m) => m.id === reply.id);
        const messages = exists ? s.messages : [...s.messages, reply];
        return { ...s, messages: messages.map((m) => (m.id === reply.id ? change(m) : m)) };
      });
    };
    const handle = (event: ChatEvent) => {
      switch (event.type) {
        case "mode": chatStore.set((s) => ({ ...s, mode: event.mode })); break;
        case "text": update((m) => ({ ...m, text: m.text + event.delta })); break;
        case "cards":
          recordCards(event.cards);
          update((m) => ({ ...m, cards: event.cards }));
          break;
        case "chips": update((m) => ({ ...m, chips: event.chips })); break;
        case "error": throw new Error(event.message);
        case "done": break;
      }
    };

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          messages: chatStore.get().messages.filter((m) => !m.error).slice(-20)
            .map((m) => ({ role: m.role, text: m.text.slice(0, 4000), shown: describeCards(m.cards) || undefined })),
          action,
          cart: cartStore.get(),
          settings: settingsStore.get(),
          knowledge: knowledgeStore.get() ?? undefined,
        }),
      });
      if (!response.ok || !response.body) {
        const body = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(body?.error ?? "Something went wrong. Please try again.");
      }
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      let finished = false;
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += value;
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line || controller.signal.aborted) continue;
          const event = JSON.parse(line) as ChatEvent;
          if (event.type === "done") finished = true;
          handle(event);
        }
      }
      if (!finished && !controller.signal.aborted) throw new Error("The reply was cut off. Please try again.");
    } catch (error) {
      if (controller.signal.aborted) return;
      const text = error instanceof TypeError ? "I can't connect right now. Check your internet connection and try again." : (error as Error).message;
      update((m) => ({ ...m, error: true, cards: undefined, chips: undefined, text }));
    } finally {
      if (running.current === controller) {
        running.current = null;
        setBusy(false);
        setThinking(false);
      }
    }
  }, []);

  const lastAction = useRef<ChatAction | undefined>(undefined);
  const send = useCallback((text: string, action?: ChatAction) => {
    const clean = text.trim().slice(0, 1000);
    if (!clean || running.current) return;
    lastAction.current = action;
    chatStore.set((s) => ({ ...s, messages: [...s.messages, makeMessage("user", clean)].slice(-80) }));
    void request(action);
  }, [request]);

  const retry = useCallback(() => {
    if (running.current) return;
    chatStore.set((s) => ({ ...s, messages: s.messages.filter((m) => !m.error) }));
    if (chatStore.get().messages.at(-1)?.role === "user") void request(lastAction.current);
  }, [request]);

  const reset = useCallback(() => {
    running.current?.abort();
    running.current = null;
    setBusy(false);
    setThinking(false);
    chatStore.set({ messages: [], mode: null });
  }, []);

  const markSubmitted = useCallback((id: string) => {
    chatStore.set((s) => ({ ...s, messages: s.messages.map((m) => (m.id === id ? { ...m, submitted: true } : m)) }));
  }, []);

  const value = useMemo(
    () => ({ busy, thinking, surface, setSurface, open, setOpen, send, retry, reset, markSubmitted }),
    [busy, thinking, surface, open, send, retry, reset, markSubmitted],
  );
  return (
    <ChatContext.Provider value={value}>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </ChatContext.Provider>
  );
}
