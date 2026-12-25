import { products } from "./store-data";
import type { Category, KnowledgeEntry, Product } from "./types";

const STOP = new Set(
  "a an and any are at be can could do does for from get give have how i if in is it me my need of on or please show some something tell that the there this to want what when where which will with you your looking find buy".split(" "),
);

/** "sizing", "sizes" and "size" all become "siz". */
const stem = (w: string) => w.replace(/(ing|es|s)$/, "").replace(/e$/, "").replace(/y$/, "i");

export const tokens = (text: string) =>
  text.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/)
    .filter((w) => w.length > 1 && !STOP.has(w)).map(stem);

/** Simple keyword scoring over policies and FAQs, including ones added in the dashboard. */
export function searchKnowledge(query: string, entries: KnowledgeEntry[], limit = 3) {
  const q = [...new Set(tokens(query))];
  return entries
    .map((entry) => {
      const title = new Set(tokens(entry.title));
      const keywords = new Set((entry.keywords ?? []).flatMap(tokens));
      const body = new Set(tokens(entry.content));
      const score = q.reduce(
        (sum, w) => sum + (title.has(w) ? 3 : 0) + (keywords.has(w) ? 2 : 0) + (body.has(w) ? 1 : 0),
        0,
      );
      return { entry, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export interface ProductQuery {
  query?: string;
  category?: Category;
  color?: string;
  size?: string;
  minPrice?: number;
  maxPrice?: number;
  limit?: number;
}

export function searchProducts(q: ProductQuery): Product[] {
  const words = [...new Set(tokens(q.query ?? ""))];
  const scored = products
    .filter((p) => !q.category || p.category === q.category)
    .filter((p) => q.maxPrice === undefined || p.price <= q.maxPrice)
    .filter((p) => q.minPrice === undefined || p.price >= q.minPrice)
    .filter((p) => !q.color || p.color.toLowerCase().includes(q.color.toLowerCase()))
    .filter((p) => !q.size || p.sizes.includes(q.size.toUpperCase()) || p.sizes.includes("One size"))
    .map((p) => {
      const strong = new Set(tokens([p.name, p.category, ...p.tags].join(" ")));
      const weak = new Set(tokens(`${p.color} ${p.description}`));
      const score = words.reduce((s, w) => s + (strong.has(w) ? 3 : weak.has(w) ? 1 : 0), 0);
      return { p, score };
    });
  const filtered = q.category || q.color || q.maxPrice !== undefined || q.minPrice !== undefined;
  const matching = scored.filter((s) => s.score > 0);
  // With a filter set, unmatched words are fine: "something warm in outerwear" still shows outerwear.
  const hits = matching.length || (words.length && !filtered) ? matching : scored;
  return hits
    .sort((a, b) => Number(b.p.stock > 0) - Number(a.p.stock > 0) || b.score - a.score || a.p.price - b.p.price)
    .slice(0, q.limit ?? 4)
    .map((s) => s.p);
}
