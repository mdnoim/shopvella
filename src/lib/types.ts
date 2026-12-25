export type Category =
  | "running" | "sneakers" | "outerwear" | "tops" | "bottoms" | "dresses" | "accessories";

export interface Product {
  sku: string;
  name: string;
  category: Category;
  price: number;
  compareAt?: number;
  color: string;
  sizes: string[];
  stock: number;
  description: string;
  tags: string[];
  /** Photo in /public/products. */
  image: string;
}

export type OrderStatus =
  | "processing" | "packed" | "in_transit" | "out_for_delivery" | "delivered"
  | "delayed" | "cancelled" | "return_in_progress" | "refunded";

/** Orders are stored in "days ago" so the dates never look out of date. */
export interface Order {
  number: string;
  customer: { name: string; email: string };
  placedDaysAgo: number;
  shippedDaysAgo?: number;
  deliveredDaysAgo?: number;
  closedDaysAgo?: number;
  etaInDays?: number;
  status: OrderStatus;
  carrier?: string;
  tracking?: string;
  note?: string;
  items: { sku: string; size: string; quantity: number }[];
}

export interface OrderLine {
  sku: string;
  name: string;
  size: string;
  quantity: number;
  price: number;
  image: string;
}

export interface TimelineStep {
  label: string;
  when: string;
  state: "done" | "current" | "upcoming" | "problem";
}

/** What the browser is allowed to see: no email address or full name. */
export interface OrderView {
  number: string;
  firstName: string;
  status: OrderStatus;
  statusLabel: string;
  headline: string;
  note?: string;
  carrier?: string;
  tracking?: string;
  total: number;
  items: OrderLine[];
  timeline: TimelineStep[];
}

export interface ReturnableOrder {
  number: string;
  deliveredLabel: string;
  daysLeft: number;
  items: OrderLine[];
}

export const RETURN_REASONS = [
  "Too small",
  "Too big",
  "Not as described",
  "Arrived damaged",
  "Changed my mind",
] as const;
export type ReturnReason = (typeof RETURN_REASONS)[number];

export const RESOLUTIONS = ["Refund", "Exchange", "Store credit"] as const;
export type Resolution = (typeof RESOLUTIONS)[number];

export interface ReturnRequest {
  id: string;
  orderNumber: string;
  sku: string;
  itemName: string;
  reason: ReturnReason;
  resolution: Resolution;
  createdAt: string;
}

export type TicketStatus = "open" | "in_progress" | "resolved";

export interface Ticket {
  id: string;
  subject: string;
  summary: string;
  priority: "normal" | "high";
  status: TicketStatus;
  createdAt: string;
  email?: string;
}

export interface Lead {
  id: string;
  email: string;
  source: string;
  offerCode: string;
  createdAt: string;
}

export interface KnowledgeEntry {
  id: string;
  type: "policy" | "faq";
  title: string;
  category: string;
  content: string;
  keywords?: string[];
}

export interface BotSettings {
  name: string;
  tone: "friendly" | "formal";
  brandColor: string;
  greeting: string;
}

export type Card =
  | { kind: "products"; products: Product[] }
  | { kind: "order"; order: OrderView }
  | { kind: "return_form"; orders: ReturnableOrder[]; preselect?: { orderNumber: string; sku?: string } }
  | { kind: "return_confirmed"; request: ReturnRequest }
  | { kind: "ticket"; ticket: Ticket }
  | { kind: "email_capture"; offer: string }
  | { kind: "lead"; lead: Lead };

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  cards?: Card[];
  chips?: string[];
  /** Set once a form inside this message has been submitted. */
  submitted?: boolean;
  error?: boolean;
  createdAt: string;
}

export interface CartLine {
  sku: string;
  size: string;
  quantity: number;
}

/** Structured submissions from forms in the chat. They skip the model. */
export type ChatAction =
  | { type: "submit_return"; orderNumber: string; sku: string; reason: ReturnReason; resolution: Resolution }
  | { type: "submit_lead"; email: string }
  | { type: "talk_to_human" };

export type ChatMode = "live" | "demo";

/** One JSON object per line in the /api/chat response. */
export type ChatEvent =
  | { type: "mode"; mode: ChatMode }
  | { type: "text"; delta: string }
  | { type: "cards"; cards: Card[] }
  | { type: "chips"; chips: string[] }
  | { type: "error"; message: string }
  | { type: "done" };
