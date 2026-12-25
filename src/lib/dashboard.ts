"use client";

import { useSyncExternalStore } from "react";
import analyticsJson from "@/data/analytics.json";
import conversationsJson from "@/data/conversations.json";
import leadsJson from "@/data/leads.json";
import ticketsJson from "@/data/tickets.json";
import { chatStore, leadStore, ticketStatusStore, ticketStore } from "./stores";
import type { Card, ChatMessage, Lead, Ticket, TicketStatus } from "./types";

export type ConversationStatus = "resolved" | "handed_off" | "open";

export type Attachment =
  | { type: "order"; number: string }
  | { type: "products"; skus: string[] }
  | { type: "note"; label: string; text: string };

export interface Conversation {
  id: string;
  /** Times are stored as "minutes ago", so they never look out of date. */
  minutesAgo: number;
  shopper: string;
  status: ConversationStatus;
  tags: string[];
  language: string;
  ticketId?: string;
  messages: { role: "shopper" | "bot"; text: string; attachments?: Attachment[] }[];
  /** True for the chat held in this browser. */
  yours?: boolean;
}
export interface TicketRow extends Omit<Ticket, "createdAt"> { minutesAgo: number; conversationId?: string; yours?: boolean }
export interface LeadRow extends Omit<Lead, "createdAt"> { minutesAgo: number; yours?: boolean }
export interface Day {
  daysAgo: number;
  resolved: number;
  handedOff: number;
  open: number;
  firstReplySeconds: number;
  topics: Record<string, number>;
}

export const analytics = analyticsJson as { yesterdaySameTime: { conversations: number; resolutionRate: number; firstReplySeconds: number; handoffs: number; leads: number }; days: Day[] };
export const CONVERSATION_LABEL: Record<ConversationStatus, string> = { open: "Open", handed_off: "Handed off", resolved: "Resolved" };
export const TICKET_LABEL: Record<TicketStatus, string> = { open: "Open", in_progress: "In progress", resolved: "Resolved" };
export const YOUR_CHAT_ID = "your-chat";

const noop = () => () => {};
/** False while the page is still server-rendered HTML. */
export const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

const everyMinute = (tick: () => void) => {
  const timer = setInterval(tick, 60_000);
  return () => clearInterval(timer);
};
/** The current time in whole minutes. */
export const useNow = () => useSyncExternalStore(everyMinute, () => Math.floor(Date.now() / 60_000), () => 0);

const minutesSince = (iso: string, now: number) => Math.max(0, now - Math.floor(Date.parse(iso) / 60_000));

export function timeAgo(minutes: number): string {
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  const days = Math.floor(hours / 24);
  return `${days} ${days === 1 ? "day" : "days"} ago`;
}

function toAttachment(card: Card): Attachment | null {
  switch (card.kind) {
    case "order": return { type: "order", number: card.order.number };
    case "products": return { type: "products", skus: card.products.map((p) => p.sku) };
    case "return_form": return { type: "note", label: "Return form", text: "Shown to the shopper" };
    case "return_confirmed": return { type: "note", label: `Return ${card.request.id}`, text: `${card.request.itemName}, ${card.request.reason.toLowerCase()}, ${card.request.resolution.toLowerCase()}` };
    case "ticket": return { type: "note", label: `Ticket ${card.ticket.id}`, text: card.ticket.subject };
    case "email_capture": return { type: "note", label: "Email form", text: card.offer };
    case "lead": return { type: "note", label: "Lead saved", text: card.lead.email };
  }
}

const TAGS: Partial<Record<Card["kind"], string>> = {
  order: "Order tracking", products: "Product search", return_form: "Return", return_confirmed: "Return", email_capture: "Discount", lead: "Discount",
};

function yourConversation(messages: ChatMessage[], now: number): Conversation | null {
  if (!messages.length) return null;
  const cards = messages.flatMap((m) => m.cards ?? []);
  const ticket = cards.findLast((c) => c.kind === "ticket");
  const tags = [...new Set(cards.flatMap((c) => TAGS[c.kind] ?? []))];
  return {
    id: YOUR_CHAT_ID,
    yours: true,
    minutesAgo: minutesSince(messages[0].createdAt, now),
    shopper: "You",
    status: ticket ? "handed_off" : "open",
    tags: tags.length ? tags : ["General"],
    language: "",
    ticketId: ticket?.kind === "ticket" ? ticket.ticket.id : undefined,
    messages: messages.filter((m) => !m.error).map((m) => ({
      role: m.role === "user" ? "shopper" : "bot", text: m.text, attachments: m.cards?.flatMap((c) => toAttachment(c) ?? []),
    })),
  };
}

/** The stored conversations, with the visitor's own chat on top. */
export function useConversations(): Conversation[] {
  const now = useNow();
  const yours = yourConversation(chatStore.useStore().messages, now);
  const stored = conversationsJson as Conversation[];
  return yours ? [yours, ...stored] : stored;
}

export function useTickets(): TicketRow[] {
  const now = useNow();
  const statuses = ticketStatusStore.useStore();
  const { messages } = chatStore.useStore();
  const inChat = new Set(messages.flatMap((m) => m.cards ?? []).flatMap((c) => (c.kind === "ticket" ? c.ticket.id : [])));
  const yours = ticketStore.useStore().map((t): TicketRow => ({
    ...t, minutesAgo: minutesSince(t.createdAt, now), yours: true, conversationId: inChat.has(t.id) ? YOUR_CHAT_ID : undefined,
  }));
  const stored = (ticketsJson as TicketRow[]).map((t) => ({ ...t, status: statuses[t.id] ?? t.status }));
  return [...yours, ...stored].sort((a, b) => a.minutesAgo - b.minutesAgo);
}

export function setTicketStatus(ticket: TicketRow, status: TicketStatus) {
  if (ticket.yours) ticketStore.set((all) => all.map((t) => (t.id === ticket.id ? { ...t, status } : t)));
  else ticketStatusStore.set((all) => ({ ...all, [ticket.id]: status }));
}

export function useLeads(): LeadRow[] {
  const now = useNow();
  const yours = leadStore.useStore().map((l): LeadRow => ({ ...l, minutesAgo: minutesSince(l.createdAt, now), yours: true }));
  return [...yours, ...(leadsJson as LeadRow[])].sort((a, b) => a.minutesAgo - b.minutesAgo);
}

/** Cells that start with a formula character are quoted, so a spreadsheet never runs them. */
const csvCell = (value: string) => `"${(/^[=+\-@\t\r]/.test(value) ? `'${value}` : value).replace(/"/g, '""')}"`;

export function toCsv(head: string[], rows: string[][]): string {
  return [head, ...rows].map((r) => r.map(csvCell).join(",")).join("\r\n");
}

export function downloadCsv(name: string, csv: string) {
  // The byte order mark tells Excel the file is UTF-8.
  const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
  const link = Object.assign(document.createElement("a"), { href: url, download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
