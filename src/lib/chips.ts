import type { Card } from "./types";

/** Shown as the shopper's message after they submit the discount form. */
export const EMAIL_SHARED = "I've added my email for the discount.";

export const STARTER_CHIPS = [
  "Where is order #4821?",
  "Show running shoes under $100",
  "I want to return my jacket",
  "Do you have a discount?",
];

/** Follow-up suggestions based on what was just shown. */
export function chipsFor(cards: Card[]): string[] {
  const last = cards.at(-1);
  switch (last?.kind) {
    case "order": return ["What if it arrives late?", "Can I change my order?", "Talk to a human"];
    case "products": return ["How do your shoes fit?", "How much is shipping?", "Do you have a discount?"];
    case "return_confirmed": return ["When will I get my refund?", "Show me jackets"];
    case "lead": return ["Show running shoes under $100", "Show me hoodies"];
    case "return_form":
    case "email_capture":
    case "ticket": return [];
    default: return ["Where is my order?", "Help me find something", "Talk to a human"];
  }
}
