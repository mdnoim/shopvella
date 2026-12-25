import { z } from "zod";
import { chipsFor, EMAIL_SHARED } from "@/lib/chips";
import { liveReply } from "@/lib/claude";
import { demoReply } from "@/lib/demo-engine";
import { isRateLimited } from "@/lib/rate-limit";
import { defaultBot, defaultKnowledge } from "@/lib/store-data";
import { runTool } from "@/lib/tools";
import { RESOLUTIONS, RETURN_REASONS } from "@/lib/types";
import type { Card, ChatAction, ChatEvent, KnowledgeEntry } from "@/lib/types";

export const maxDuration = 60;

/** Room for 20 messages and a full, edited knowledge base. */
const MAX_BODY = 250_000;

const bodySchema = z.object({
  messages: z.array(z.object({
    role: z.enum(["user", "assistant"]),
    text: z.string().max(4000),
    /** Short notes on the cards that were shown, so the model can refer to them. */
    shown: z.string().max(600).optional(),
  })).min(1).max(24),
  action: z.discriminatedUnion("type", [
    z.object({
      type: z.literal("submit_return"),
      orderNumber: z.string().max(10),
      sku: z.string().max(20),
      reason: z.enum(RETURN_REASONS),
      resolution: z.enum(RESOLUTIONS),
    }),
    z.object({ type: z.literal("submit_lead"), email: z.email().max(200) }),
    z.object({ type: z.literal("talk_to_human") }),
  ]).optional(),
  cart: z.array(z.object({
    sku: z.string().regex(/^FL-\d{3}$/),
    size: z.string().max(10),
    quantity: z.number().int().min(1).max(20),
  })).max(20).default([]),
  settings: z.object({
    name: z.string().trim().min(1).max(30),
    tone: z.enum(["friendly", "formal"]),
    brandColor: z.string().max(9),
    greeting: z.string().max(400),
  }).default(defaultBot),
  knowledge: z.array(z.object({
    id: z.string().max(60),
    type: z.enum(["policy", "faq"]),
    title: z.string().max(200),
    category: z.string().max(40),
    content: z.string().max(2000),
    keywords: z.array(z.string().max(40)).max(30).optional(),
  })).max(60).optional(),
});

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const problem = (status: number, message: string) => Response.json({ error: message }, { status });

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (isRateLimited(ip)) return problem(429, "That's a lot of messages. Please wait a minute and try again.");

  const raw = await request.text();
  if (raw.length > MAX_BODY) return problem(413, "This conversation is too long. Please start a new one.");
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return problem(400, "The request wasn't valid JSON.");
  }
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) return problem(400, "The request was missing something. Please try again.");

  const { messages, action, cart, settings } = parsed.data;
  const last = messages.at(-1)!;
  if (last.role !== "user" || !last.text.trim()) return problem(400, "Please write a message first.");
  const tools = { knowledge: (parsed.data.knowledge ?? defaultKnowledge) as KnowledgeEntry[] };

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: ChatEvent) => {
        if (!request.signal.aborted) controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      };
      const type = async (text: string) => {
        await sleep(450);
        for (const word of text.match(/\S+\s*/g) ?? []) {
          if (request.signal.aborted) return;
          send({ type: "text", delta: word });
          await sleep(22);
        }
      };
      const finish = (cards: Card[], chips = chipsFor(cards)) => {
        if (cards.length) send({ type: "cards", cards });
        if (chips.length) send({ type: "chips", chips });
      };

      try {
        if (action) {
          const { text, cards, chips } = runAction(action, last.text, messages, tools);
          await type(text);
          finish(cards, chips);
        } else {
          let wrote = false;
          let live = Boolean(process.env.ANTHROPIC_API_KEY);
          if (live) {
            try {
              const cards = await liveReply({
                history: toHistory(messages), bot: settings, cart, tools, signal: request.signal,
                onText: (delta) => {
                  if (!wrote) send({ type: "mode", mode: "live" });
                  wrote = true;
                  send({ type: "text", delta });
                },
              });
              if (!wrote) send({ type: "mode", mode: "live" });
              finish(cards);
            } catch (error) {
              if (request.signal.aborted) return;
              console.error("[chat] Claude request failed:", error instanceof Error ? error.message : error);
              if (wrote) throw error;
              live = false;
            }
          }
          if (!live) {
            send({ type: "mode", mode: "demo" });
            const previous = messages.findLast((m) => m.role === "assistant")?.text;
            const { text, cards, chips } = demoReply({ text: last.text, previous, cart, bot: settings, tools });
            await type(text);
            finish(cards, chips);
          }
        }
        send({ type: "done" });
      } catch (error) {
        console.error("[chat]", error instanceof Error ? error.message : error);
        send({ type: "error", message: "The reply was cut off. Please try again." });
      } finally {
        try { controller.close(); } catch { /* the client already left */ }
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store, no-transform" },
  });
}

type Incoming = z.output<typeof bodySchema>["messages"];

/** Merge turns so roles alternate, start with the shopper, and carry card notes forward. */
function toHistory(messages: Incoming) {
  const history: { role: "user" | "assistant"; text: string }[] = [];
  let note = "";
  for (const m of messages) {
    if (m.role === "assistant") {
      if (m.shown) note = m.shown;
      if (!m.text.trim() || !history.length) continue;
    }
    const text = m.role === "user" && note ? `<shown_in_chat>${note}</shown_in_chat>\n${m.text}` : m.text;
    if (m.role === "user") note = "";
    const previous = history.at(-1);
    if (previous?.role === m.role) previous.text += `\n${text}`;
    else history.push({ role: m.role, text });
  }
  return history;
}

function runAction(action: ChatAction, label: string, messages: Incoming, tools: { knowledge: KnowledgeEntry[] }) {
  if (action.type === "submit_return") {
    const { cards, data, isError } = runTool("createReturn", action, tools);
    if (isError) return { text: `I couldn't create that return. ${data.reason ?? data.error}`, cards: [], chips: ["Talk to a human"] };
    const next = action.resolution === "Exchange" ? "We'll send the replacement once the carrier scans your parcel." : "We'll refund you 3 to 5 working days after it reaches us.";
    return { text: `Your return is booked. Pack the item with its tags and use the prepaid label. ${action.resolution === "Store credit" ? "We'll add your store credit when the parcel arrives." : next}`, cards };
  }
  if (action.type === "submit_lead") {
    const { cards } = runTool("captureLead", { email: action.email }, tools);
    return { text: "Thanks! Here's your code. Use it on your first order.", cards };
  }
  const asked = messages.filter((m) => m.role === "user" && m.text !== label && m.text !== EMAIL_SHARED).slice(-3).map((m) => m.text);
  const { cards } = runTool("createTicket", {
    subject: (asked.at(-1) ?? "Shopper asked for a person").slice(0, 120),
    summary: (asked.length ? `Recent messages: ${asked.join(" / ")}` : "The shopper asked for a person before asking a question.").slice(0, 800),
  }, tools);
  return { text: "I've passed this to our support team with a summary of our chat. Add your email below so they can reply.", cards };
}
