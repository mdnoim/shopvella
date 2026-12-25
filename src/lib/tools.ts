import { z } from "zod";
import { searchKnowledge, searchProducts } from "./search";
import { demoCustomerOrders, findOrder, orderLines, returnDaysLeft, toOrderView, toReturnable } from "./orders";
import { store } from "./store-data";
import { RESOLUTIONS, RETURN_REASONS } from "./types";
import type { Card, KnowledgeEntry, ReturnableOrder } from "./types";

const orderNumber = z.string().transform((s) => s.replace(/\D/g, "")).pipe(z.string().min(1).max(10));

const schemas = {
  lookupOrder: z.object({
    orderNumber: orderNumber.optional().describe("Order number such as 4821. Leave out to list the shopper's own recent orders."),
  }),
  searchProducts: z.object({
    query: z.string().max(200).optional().describe("Words to match, such as 'waterproof' or 'gift'"),
    category: z.enum(["running", "sneakers", "outerwear", "tops", "bottoms", "dresses", "accessories"]).optional(),
    color: z.string().max(40).optional(),
    size: z.string().max(10).optional().describe("Shoe size 6 to 12, waist 28 to 36, or XS to XL"),
    minPrice: z.number().min(0).optional(),
    maxPrice: z.number().min(0).optional().describe("Highest price in US dollars"),
    limit: z.number().int().min(1).max(6).optional(),
  }),
  getPolicy: z.object({
    topic: z.string().min(1).max(200).describe("The question or topic, such as 'return window' or 'shipping cost'"),
  }),
  createReturn: z.object({
    orderNumber: orderNumber.optional(),
    sku: z.string().max(20).optional().describe("SKU of the item to return, if known"),
    reason: z.enum(RETURN_REASONS).optional(),
    resolution: z.enum(RESOLUTIONS).optional(),
  }),
  createTicket: z.object({
    subject: z.string().min(1).max(120).describe("Short subject line for the support team"),
    summary: z.string().min(1).max(800).describe("What the shopper needs and what has been tried"),
    priority: z.enum(["normal", "high"]).optional(),
  }),
  captureLead: z.object({
    email: z.email().max(200).optional().describe("Only an address the shopper typed. Leave out to show the email form."),
  }),
};

export type ToolName = keyof typeof schemas;

const descriptions: Record<ToolName, string> = {
  lookupOrder: "Look up an order's status and tracking. The shopper sees an order timeline card.",
  searchProducts: "Search the catalogue. The shopper sees product cards with prices and an add-to-cart button.",
  getPolicy: "Search the store's policies and FAQs. Use it before answering any question about shipping, returns, sizing, payment or how the store works.",
  createReturn: "Start a return. With any detail missing, the shopper sees a return form to complete. With all four details, the return is created.",
  createTicket: "Hand the conversation to a human by creating a support ticket. Use it when the shopper asks for a person or you can't solve the problem.",
  captureLead: "Offer the first-order discount code. Without an email, the shopper sees an email form. With one, the code is issued.",
};

export const toolDefinitions = (Object.keys(schemas) as ToolName[]).map((name) => {
  const schema = z.toJSONSchema(schemas[name], { io: "input" }) as Record<string, unknown>;
  delete schema.$schema;
  return { name, description: descriptions[name], input_schema: { ...schema, type: "object" as const } };
});

export interface ToolContext {
  knowledge: KnowledgeEntry[];
}

export interface ToolResult {
  /** Sent back to the model. */
  data: Record<string, unknown>;
  /** Rendered in the chat. */
  cards: Card[];
  isError?: boolean;
}

const newId = (prefix: string) => `${prefix}-${Math.floor(1000 + Math.random() * 9000)}`;
const fail = (error: string, extra: Record<string, unknown> = {}): ToolResult => ({ data: { error, ...extra }, cards: [], isError: true });

const isToolName = (name: string): name is ToolName => Object.hasOwn(schemas, name);

export function runTool(name: string, rawInput: unknown, ctx: ToolContext): ToolResult {
  if (!isToolName(name)) return fail(`Unknown tool: ${name}`);
  const parsed = schemas[name].safeParse(rawInput ?? {});
  if (!parsed.success) return fail("Invalid input", { issues: z.prettifyError(parsed.error) });

  switch (name) {
    case "lookupOrder": return lookupOrder(schemas.lookupOrder.parse(rawInput ?? {}));
    case "searchProducts": return findProducts(schemas.searchProducts.parse(rawInput ?? {}));
    case "getPolicy": return getPolicy(schemas.getPolicy.parse(rawInput ?? {}), ctx);
    case "createReturn": return createReturn(schemas.createReturn.parse(rawInput ?? {}));
    case "createTicket": return createTicket(schemas.createTicket.parse(rawInput ?? {}));
    case "captureLead": return captureLead(schemas.captureLead.parse(rawInput ?? {}));
  }
}

function lookupOrder(input: z.output<typeof schemas.lookupOrder>): ToolResult {
  if (!input.orderNumber) {
    const views = demoCustomerOrders().map(toOrderView);
    return {
      data: { recentOrders: views.map((v) => ({ number: v.number, status: v.statusLabel, headline: v.headline, items: v.items.map((i) => i.name) })) },
      cards: views.length ? [{ kind: "order", order: views[0] }] : [],
    };
  }
  const order = findOrder(input.orderNumber);
  if (!order) return fail(`No order found with number ${input.orderNumber}. Ask the shopper to check it.`);
  const view = toOrderView(order);
  return {
    data: {
      number: view.number, status: view.statusLabel, headline: view.headline, note: view.note,
      carrier: view.carrier, tracking: view.tracking,
      items: view.items.map(({ sku, name, size, quantity }) => ({ sku, name, size, quantity })),
      timeline: view.timeline.map((s) => `${s.label}: ${s.when} (${s.state})`),
      returnDaysLeft: returnDaysLeft(order),
    },
    cards: [{ kind: "order", order: view }],
  };
}

function findProducts(input: z.output<typeof schemas.searchProducts>): ToolResult {
  const hits = searchProducts(input);
  return {
    data: {
      count: hits.length,
      products: hits.map(({ sku, name, price, compareAt, color, sizes, stock, description }) => ({ sku, name, price, compareAt, color, sizes, inStock: stock > 0, description })),
    },
    cards: hits.length ? [{ kind: "products", products: hits }] : [],
  };
}

function getPolicy(input: z.output<typeof schemas.getPolicy>, ctx: ToolContext): ToolResult {
  const hits = searchKnowledge(input.topic, ctx.knowledge);
  if (!hits.length) return { data: { entries: [], hint: "Nothing found. Say so and offer a human." }, cards: [] };
  return { data: { entries: hits.map(({ entry }) => ({ title: entry.title, content: entry.content })) }, cards: [] };
}

function createReturn(input: z.output<typeof schemas.createReturn>): ToolResult {
  let candidates: ReturnableOrder[];
  if (input.orderNumber) {
    const order = findOrder(input.orderNumber);
    if (!order) return fail(`No order found with number ${input.orderNumber}.`);
    const returnable = toReturnable(order);
    if (!returnable) {
      const why = order.status === "delivered"
        ? `It was delivered ${order.deliveredDaysAgo} days ago, outside the ${store.returnWindowDays}-day window.`
        : `Its status is "${toOrderView(order).statusLabel}", so it can't be returned right now.`;
      return fail(`Order ${order.number} can't be returned. ${why}`, { reason: why });
    }
    candidates = [returnable];
  } else {
    candidates = demoCustomerOrders().map(toReturnable).filter((o) => o !== null);
    if (!candidates.length) return fail("The shopper has no orders inside the return window.");
  }

  const { sku, reason, resolution } = input;
  const holder = sku ? candidates.find((o) => o.items.some((i) => i.sku === sku)) : undefined;
  if (sku && !holder) return fail(`Item ${sku} isn't in a returnable order.`);

  if (input.orderNumber && holder && sku && reason && resolution) {
    const item = holder.items.find((i) => i.sku === sku)!;
    const request = {
      id: newId("R"), orderNumber: holder.number, sku, itemName: item.name, reason, resolution,
      createdAt: new Date().toISOString(),
    };
    return { data: { status: "created", ...request }, cards: [{ kind: "return_confirmed", request }] };
  }
  return {
    data: {
      status: "form_shown",
      message: "A return form is now on screen. Ask the shopper to complete it. The return is not created yet.",
      orders: candidates.map((o) => ({ number: o.number, daysLeft: o.daysLeft, items: o.items.map((i) => `${i.name} (${i.sku})`) })),
    },
    cards: [{
      kind: "return_form",
      orders: candidates,
      preselect: { orderNumber: (holder ?? candidates[0]).number, sku },
    }],
  };
}

function createTicket(input: z.output<typeof schemas.createTicket>): ToolResult {
  const ticket = {
    id: newId("T"), subject: input.subject, summary: input.summary,
    priority: input.priority ?? ("normal" as const), status: "open" as const, createdAt: new Date().toISOString(),
  };
  return {
    data: { status: "created", ticketId: ticket.id, next: "The ticket card has a field for the shopper's email." },
    cards: [{ kind: "ticket", ticket }],
  };
}

function captureLead(input: z.output<typeof schemas.captureLead>): ToolResult {
  const { code, label } = store.welcomeOffer;
  if (!input.email) return { data: { status: "form_shown", offer: label }, cards: [{ kind: "email_capture", offer: label }] };
  const lead = { id: newId("L"), email: input.email, source: "Chat discount", offerCode: code, createdAt: new Date().toISOString() };
  return { data: { status: "saved", code, offer: label }, cards: [{ kind: "lead", lead }] };
}

/** Find a SKU in the demo shopper's returnable orders from words like "my jacket". */
export function guessReturnItem(text: string): { orderNumber: string; sku: string } | null {
  const t = text.toLowerCase();
  const nouns: [RegExp, RegExp][] = [
    [/jacket|coat|denim|chaqueta|veste|jacke/, /jacket|bomber|shell|puffer/i],
    [/\btee|t-?shirt|shirt|camiseta/, /tee/i],
    [/hoodie|sweat/, /hoodie/i],
    [/shoe|sneaker|trainer|runner|zapat|chaussure|schuh/, /runner|classic|low|high|trail|daily|lite|platform|carbon/i],
  ];
  for (const order of demoCustomerOrders()) {
    if (returnDaysLeft(order) === null) continue;
    for (const [said, name] of nouns) {
      const item = said.test(t) && orderLines(order).find((i) => name.test(i.name));
      if (item) return { orderNumber: order.number, sku: item.sku };
    }
  }
  return null;
}
