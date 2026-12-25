"use client";

import storeJson from "@/data/store.json";
import { createPersistentStore } from "./persistent-store";
import { DEFAULT_THEME, THEME_KEY, type Theme } from "./theme";
import type { BotSettings, CartLine, ChatMessage, ChatMode, KnowledgeEntry, Lead, ReturnRequest, Ticket, TicketStatus } from "./types";

const isList = (v: unknown) => Array.isArray(v);
const isObject = (v: unknown) => typeof v === "object" && v !== null && !Array.isArray(v);

export interface ChatState {
  messages: ChatMessage[];
  mode: ChatMode | null;
}

export const chatStore = createPersistentStore<ChatState>(
  "shopvella.chat.v1", { messages: [], mode: null },
  (v) => isObject(v) && isList((v as ChatState).messages),
);
export const cartStore = createPersistentStore<CartLine[]>("shopvella.cart.v1", [], isList);
export const ticketStore = createPersistentStore<Ticket[]>("shopvella.tickets.v1", [], isList);
export const leadStore = createPersistentStore<Lead[]>("shopvella.leads.v1", [], isList);
export const returnStore = createPersistentStore<ReturnRequest[]>("shopvella.returns.v1", [], isList);
export const settingsStore = createPersistentStore<BotSettings>(
  "shopvella.settings.v1", storeJson.bot as BotSettings,
  (v) => isObject(v) && typeof (v as BotSettings).name === "string" && typeof (v as BotSettings).brandColor === "string",
);
/** null means "use the original knowledge base". The dashboard editor writes a full list here. */
export const knowledgeStore = createPersistentStore<KnowledgeEntry[] | null>("shopvella.knowledge.v1", null, isList);
export const themeStore = createPersistentStore<Theme>(THEME_KEY, DEFAULT_THEME, (v) => v === "violet" || v === "sky");
/** Demo login only. It hides nothing private and is not real authentication. */
export const sessionStore = createPersistentStore<boolean>("shopvella.session.v1", false, (v) => typeof v === "boolean");
/** Status changes made to the stored tickets. The visitor's own tickets are updated in ticketStore. */
export const ticketStatusStore = createPersistentStore<Record<string, TicketStatus>>("shopvella.ticket-status.v1", {}, isObject);

export function resetDemo() {
  chatStore.set({ messages: [], mode: null });
  cartStore.set([]);
  ticketStore.set([]);
  leadStore.set([]);
  returnStore.set([]);
  settingsStore.set(storeJson.bot as BotSettings);
  knowledgeStore.set(null);
  ticketStatusStore.set({});
}
