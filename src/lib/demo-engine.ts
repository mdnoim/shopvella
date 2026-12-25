import { chipsFor } from "./chips";
import { searchKnowledge } from "./search";
import { formatPrice } from "./format";
import { findProduct } from "./store-data";
import { guessReturnItem, runTool, type ToolContext } from "./tools";
import type { BotSettings, Card, CartLine, Category, OrderView } from "./types";

/**
 * Scripted replies used when no API key is set or Claude can't be reached.
 * They call the same tools as the live model, so the cards are identical.
 */
export interface DemoInput {
  text: string;
  /** Previous assistant text, used to understand replies such as "4821". */
  previous?: string;
  cart: CartLine[];
  bot: BotSettings;
  tools: ToolContext;
}

export interface DemoReply {
  text: string;
  cards: Card[];
  chips: string[];
}

type Lang = "en" | "es" | "fr" | "de";

function detectLang(t: string): Lang {
  const count = (re: RegExp) => (t.match(re) ?? []).length;
  const scores: [Lang, number][] = [
    ["es", count(/[¿¡]|\b(hola|donde|esta|mi|pedido|quiero|devolver|zapatillas|envio|gracias|una|chaqueta|descuento|hablar|cuanto|cuesta|para|con)\b/g)],
    ["fr", count(/\b(bonjour|ou|est|ma|mon|commande|je|veux|voudrais|retourner|chaussures|livraison|merci|une|veste|reduction|parler|combien|coute|la|avec|avez)\b/g)],
    ["de", count(/\b(hallo|wo|ist|meine|bestellung|ich|mochte|zuruckgeben|zurucksenden|schuhe|versand|danke|eine|jacke|rabatt|mit|mensch|kostet|der|haben)\b/g)],
  ];
  const [lang, score] = scores.sort((a, b) => b[1] - a[1])[0];
  return score >= 2 ? lang : "en";
}

const COPY = {
  en: {
    noOrder: (n: string) => `I can't find an order with the number ${n}. Could you check it? It's in your confirmation email.`,
    returnForm: "Of course. I've found your recent order. Check the details below and send the form when you're ready.",
    products: (n: number) => (n === 1 ? "I found one match." : `I found ${n} that fit.`),
    noProducts: "Nothing matches that exactly. Try a higher price limit or a different colour.",
    human: "I've passed this to our support team, along with a summary of our chat. Add your email below so they can reply.",
    discount: "Yes. New customers get 10% off their first order. Add your email and I'll show you the code.",
    policyIntro: "",
    fallback: "I'm not sure about that one. I can track an order, find products, start a return or explain our policies. I can also pass you to a person.",
  },
  es: {
    noOrder: (n: string) => `No encuentro ningún pedido con el número ${n}. ¿Puedes comprobarlo?`,
    returnForm: "Claro. He encontrado tu pedido reciente. Revisa los datos y envía el formulario cuando quieras.",
    products: (n: number) => (n === 1 ? "He encontrado una opción." : `He encontrado ${n} opciones.`),
    noProducts: "No hay nada que coincida exactamente. Prueba con otro precio u otro color.",
    human: "He pasado tu consulta a nuestro equipo con un resumen de la conversación. Deja tu correo para que te respondan.",
    discount: "Sí. Los nuevos clientes tienen un 10 % de descuento en su primer pedido. Escribe tu correo y te doy el código.",
    policyIntro: "Esta es nuestra política, en inglés: ",
    fallback: "No estoy segura. Puedo localizar un pedido, buscar productos, iniciar una devolución o pasarte con una persona.",
  },
  fr: {
    noOrder: (n: string) => `Je ne trouve pas de commande avec le numéro ${n}. Pouvez-vous le vérifier ?`,
    returnForm: "Bien sûr. J'ai retrouvé votre commande récente. Vérifiez les détails, puis envoyez le formulaire.",
    products: (n: number) => (n === 1 ? "J'ai trouvé un article." : `J'ai trouvé ${n} articles.`),
    noProducts: "Rien ne correspond exactement. Essayez un autre prix ou une autre couleur.",
    human: "J'ai transmis votre demande à notre équipe avec un résumé. Ajoutez votre e-mail pour recevoir une réponse.",
    discount: "Oui. Les nouveaux clients ont 10 % de réduction sur leur première commande. Laissez votre e-mail pour voir le code.",
    policyIntro: "Voici notre politique, en anglais : ",
    fallback: "Je ne suis pas sûre. Je peux suivre une commande, trouver un article, lancer un retour ou vous passer un conseiller.",
  },
  de: {
    noOrder: (n: string) => `Ich finde keine Bestellung mit der Nummer ${n}. Kannst du sie noch einmal prüfen?`,
    returnForm: "Gerne. Ich habe deine letzte Bestellung gefunden. Prüfe die Angaben und schick das Formular ab.",
    products: (n: number) => (n === 1 ? "Ich habe einen Artikel gefunden." : `Ich habe ${n} passende Artikel gefunden.`),
    noProducts: "Dazu passt gerade nichts genau. Versuch es mit einem anderen Preis oder einer anderen Farbe.",
    human: "Ich habe dein Anliegen mit einer Zusammenfassung an unser Team gegeben. Trag deine E-Mail ein, damit es antworten kann.",
    discount: "Ja. Neue Kunden bekommen 10 % auf die erste Bestellung. Trag deine E-Mail ein, dann zeige ich dir den Code.",
    policyIntro: "Das ist unsere Richtlinie, auf Englisch: ",
    fallback: "Da bin ich nicht sicher. Ich kann eine Bestellung verfolgen, Artikel finden, eine Rückgabe starten oder dich an einen Menschen weitergeben.",
  },
};

function describeOrder(o: OrderView, lang: Lang): string {
  if (lang === "es") return `Aquí tienes el pedido #${o.number}. El estado más reciente está en la tarjeta.`;
  if (lang === "fr") return `Voici la commande #${o.number}. Son dernier statut est sur la fiche.`;
  if (lang === "de") return `Hier ist Bestellung #${o.number}. Den aktuellen Stand siehst du auf der Karte.`;
  const eta = o.timeline.find((s) => s.label === "Delivered")?.when.toLowerCase();
  switch (o.status) {
    case "in_transit": return `Order #${o.number} is on its way with ${o.carrier} and should arrive ${eta}.`;
    case "out_for_delivery": return `Order #${o.number} is out for delivery with ${o.carrier}. It should arrive today.`;
    case "processing": return `We're getting order #${o.number} ready. It should arrive ${eta}.`;
    case "packed": return `Order #${o.number} is packed and waiting for the courier. It should arrive ${eta}.`;
    case "delayed": return `I'm sorry, order #${o.number} is delayed. ${o.note ?? ""} It should now arrive ${eta}.`;
    case "delivered": return `Order #${o.number} was delivered ${eta}.`;
    default: return `Here's order #${o.number}. ${o.note ?? ""}`.trim();
  }
}

const CATEGORY_WORDS: [Category, RegExp][] = [
  ["running", /\b(running|runners?|jogging|marathon|trail|laufschuhe)\b/],
  ["sneakers", /\b(sneakers?|trainers?|shoes?|high[- ]?tops?|zapatillas|zapatos|chaussures|baskets|schuhe)\b/],
  ["outerwear", /\b(jackets?|coats?|puffers?|bombers?|outerwear|chaquetas?|vestes?|jacken?)\b/],
  ["tops", /\b(tees?|t-?shirts?|shirts?|hoodies?|sweatshirts?|tops)\b/],
  ["bottoms", /\b(pants|trousers?|bottoms|jeans)\b/],
  ["dresses", /\b(dress|dresses|vestidos?|robes?|kleider)\b/],
  ["accessories", /\b(accessor\w+|beanies?|hats?|caps?|totes?)\b/],
];
const COLORS = /\b(white|black|green|blue|red|yellow|pink|purple|navy|olive|tan|coral|sky|lilac|moss|indigo|charcoal|emerald|plum|cobalt|mustard|rust|oat|forest)\b/;
const COLOR_ALIASES: Record<string, string> = { green: "moss", blue: "sky", pink: "blush", purple: "lilac" };

function parseProductQuery(t: string) {
  const category = CATEGORY_WORDS.find(([, re]) => re.test(t))?.[0];
  const under = t.match(/(?:under|below|less than|max|up to|cheaper than|menos de|moins de|unter)\s*[$€]?\s*(\d+)/);
  const over = t.match(/(?:over|above|more than|from)\s*\$\s*(\d+)/);
  const size = t.match(/\bsize\s+(\d{1,2}|xs|s|m|l|xl)\b/);
  const said = t.match(COLORS)?.[1];
  return {
    query: t.slice(0, 200),
    category,
    maxPrice: under ? Number(under[1]) : undefined,
    minPrice: over ? Number(over[1]) : undefined,
    size: size?.[1],
    colors: said ? [said, COLOR_ALIASES[said]].filter(Boolean) : [],
  };
}

export function demoReply({ text, previous = "", cart, bot, tools }: DemoInput): DemoReply {
  // Drop accents, because \b in a regular expression only understands a to z.
  const t = text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").trim();
  const lang = detectLang(t);
  const copy = COPY[lang];
  const formal = bot.tone === "formal";
  const reply = (body: string, cards: Card[] = [], chips = lang === "en" ? chipsFor(cards) : []): DemoReply => ({ text: body, cards, chips });

  const orderNo = t.match(/(?<![$\d.])#?\b(\d{4,6})\b/)?.[1];
  const wantsReturn = /\b(return(?!ed)\w*|refund|exchange|send (it|this|them)? ?back|money back|devolver|devolucion|retourner|remboursement|zuruckgeben|zurucksenden|ruckgabe|umtauschen)\b/.test(t);
  const asksPolicy = /\b(policy|policies|how long|how many days|how does|how do|when will|can i return sale|window|free returns)\b/.test(t);

  if (/^(hi|hey|hello|good (morning|afternoon|evening)|hola|bonjour|hallo)[\s!.,]*$/.test(t))
    return reply(
      formal ? "Good day. How may I help you with your order or with our products?" : "Hi there! Are you after an order update, something new to wear, or help with a return?",
      [], ["Where is my order?", "Show me sneakers", "I want to return my jacket"],
    );

  if (/^(thanks?|thank you|thx|cheers|gracias|merci|danke)\b/.test(t))
    return reply(formal ? "You are most welcome. Is there anything else I can help you with?" : "Any time. Shout if you need anything else.");

  if (/\b(human|real person|person|agent|representative|(speak|talk|chat) (to|with) (someone|somebody)|support team|complain\w*|persona|conseiller|humain|mensch|mitarbeiter)\b/.test(t)) {
    const { cards } = runTool("createTicket", {
      subject: "Shopper asked for a person",
      summary: `Shopper said: "${text.slice(0, 300)}"`,
    }, tools);
    return reply(copy.human, cards);
  }

  const email = t.match(/[\w.+-]+@[\w-]+\.[\w.-]+\w/)?.[0];
  if (email) {
    const { cards, isError } = runTool("captureLead", { email }, tools);
    if (!isError) return reply("Thanks, that's saved. Your code is below.", cards);
  }
  if (/\b(discount|coupon|promo|voucher|code|deal|descuento|reduction|rabatt)\b/.test(t))
    return reply(copy.discount, runTool("captureLead", {}, tools).cards);

  if (wantsReturn && !asksPolicy) {
    const guess = orderNo ? null : guessReturnItem(t);
    const { cards, data, isError } = runTool("createReturn", orderNo ? { orderNumber: orderNo } : { sku: guess?.sku }, tools);
    if (isError)
      return reply(data.reason ? `I'm sorry, I can't start a return for order #${orderNo}. ${data.reason}` : copy.noOrder(orderNo ?? ""), [], lang === "en" ? ["What's your return policy?", "Talk to a human"] : []);
    return reply(copy.returnForm, cards);
  }

  const asksOrder = /\b(where|track\w*|status|arrive\w*|when|donde|ou|wo)\b.*\b(orders?|packages?|parcels?|pedido|commande|bestellung)\b|^(track|my order)/.test(t);
  if (orderNo && (asksOrder || /order|pedido|commande|bestellung|#|number/.test(`${t} ${previous.toLowerCase()}`) || t.length < 12)) {
    const { cards, isError } = runTool("lookupOrder", { orderNumber: orderNo }, tools);
    const card = cards[0];
    if (isError || card?.kind !== "order") return reply(copy.noOrder(orderNo), [], lang === "en" ? ["Where is order #4821?", "Talk to a human"] : []);
    return reply(describeOrder(card.order, lang), cards);
  }
  if (asksOrder) {
    const { cards } = runTool("lookupOrder", {}, tools);
    const card = cards[0];
    if (card?.kind === "order")
      return reply(lang === "en" ? `Your latest one is #${card.order.number}. ${describeOrder(card.order, lang)}` : describeOrder(card.order, lang), cards);
  }

  if (/\b(cart|basket|checkout|check out|my bag)\b/.test(t)) {
    const lines = cart.flatMap((l) => {
      const p = findProduct(l.sku);
      return p ? [{ ...l, name: p.name, total: p.price * l.quantity }] : [];
    });
    if (!lines.length)
      return reply("Your cart is empty right now. Want me to find something? Tell me what you're after and your budget.", [], ["Show running shoes under $100", "Show me jackets"]);
    const total = lines.reduce((s, l) => s + l.total, 0);
    const shipping = total >= 75 ? "Shipping is free on this one." : `Add ${formatPrice(75 - total)} more and shipping is free.`;
    return reply(
      `You still have ${lines.map((l) => `${l.name} (${l.size})`).join(" and ")} saved, ${formatPrice(total)} in total. ${shipping}`,
      [], ["Do you have a discount?", "How do your shoes fit?", "What's your return policy?"],
    );
  }

  const hit = searchKnowledge(t, tools.knowledge, 1)[0];
  const isQuestion = /\b(ship\w*|deliver\w*|sizing|siz\w* (guide|chart)|fit|true to size|wash|clean|care|pay\w*|gift wrap\w*|restock\w*|policy|sustainab\w*|refund|late|lost|cancel|change|how|do you|what)\b/.test(t);
  const q = parseProductQuery(t);
  const asksFit = /\b(siz\w* (guide|chart)|fit|wash|clean|care)\b/.test(t);
  const wantsProduct = !asksFit && (q.category || q.maxPrice !== undefined || q.colors.length > 0);

  if (wantsProduct && !(isQuestion && hit && hit.score >= 3 && !/\b(show|find|want|need|looking|do you (have|sell)|any)\b/.test(t))) {
    const { colors, ...base } = q;
    const find = (input: Record<string, unknown>) => {
      const card = runTool("searchProducts", input, tools).cards[0];
      return card?.kind === "products" ? card : null;
    };
    const exact = (colors.length ? colors : [undefined]).map((color) => find({ ...base, color })).find(Boolean);
    if (exact) {
      const n = exact.products.length;
      const priced = lang === "en" && q.maxPrice !== undefined;
      return reply(priced ? `I found ${n} under ${formatPrice(q.maxPrice!)}.` : copy.products(n), [exact]);
    }
    // Nothing fits exactly: relax the colour first, then the price.
    const close = (colors.length && find(base)) || find({ query: base.query, category: base.category });
    if (close && lang === "en" && q.category) {
      const missing = [colors[0] && `in ${colors[0]}`, q.maxPrice !== undefined && `under ${formatPrice(q.maxPrice)}`].filter(Boolean).join(" ");
      return reply(missing ? `I don't have anything like that ${missing}. These are the closest.` : "I don't have an exact match. These are the closest.", [close]);
    }
    return reply(copy.noProducts, [], lang === "en" ? ["Show me sneakers", "Show me jackets"] : []);
  }

  if (/\b(find|looking for|recommend|suggest|something to wear)\b/.test(t) && !(hit && hit.score >= 5))
    return reply(formal ? "Certainly. What are you looking for, and what is your budget?" : "Happy to. What are you after, and what's your budget?", [], ["Show running shoes under $100", "Show me jackets", "Show me dresses"]);

  const envio = /\b(envio|livraison|versand)\b/.test(t) && searchKnowledge("shipping cost", tools.knowledge, 1)[0];
  const answer = envio || (hit && hit.score >= 2 ? hit : null);
  if (answer) return reply(copy.policyIntro + answer.entry.content);

  return reply(copy.fallback, [], lang === "en" ? undefined : []);
}
