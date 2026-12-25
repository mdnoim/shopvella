# Shopvella

An AI customer support chatbot for online stores. It comes with a demo fashion store, Fable & Lace.

## Run it

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. You need Node 20.9 or later.

## Live replies or demo mode

| `ANTHROPIC_API_KEY` in `.env.local` | What happens |
|---|---|
| Set | Claude Sonnet writes the replies and calls the store tools |
| Empty | Scripted replies call the same tools and show the same cards |

If a Claude request fails, the chat falls back to scripted replies. The line under the message box says which mode you're in.

The key is read only on the server. Never give it a name that starts with `NEXT_PUBLIC_`. To use another model, set `ANTHROPIC_MODEL`.

## Two colour versions

Visitors see blue and yellow first. The round swatch in the header switches to black and violet, and the choice is saved in the browser. To link straight to one, add `?theme=sky` or `?theme=violet` to the address. The colours are at the top of `src/app/globals.css`, and the default is `DEFAULT_THEME` in `src/lib/theme.ts`.

## Dashboard login

Open `/dashboard` and log in with `demo@shopvella.app` / `demo123`. This is a demo login that runs in the browser, not real authentication. Don't put real customer data behind it.

| Page | What you can do |
|---|---|
| Overview | See today's numbers and charts for the last 7, 14 or 30 days |
| Conversations | Read the transcripts, filter by status or tag, and search |
| Tickets | Move tickets between open, in progress and resolved |
| Knowledge | Add, edit and delete the answers the bot uses, and test a question |
| Leads | Search, filter and export to CSV |
| Bot settings | Change the name, tone, colour and greeting with a live preview, or reset the demo |

The starting numbers come from the JSON files in `src/data`. Your own chat, tickets and leads from this browser are added to them.

## Things to try

- `Where is order #4821?` (on its way). Also 4818 (arrives today), 4815 (delayed) and 4766 (refunded).
- `Show running shoes under $100`
- `I want to return my jacket`, or `Return order 4739` to see a closed return window
- `Do you have a discount?`
- `Talk to a human`
- `¿Dónde está mi pedido?` Scripted replies cover English, Spanish, French and German. Policy text stays in English.

## How it's organised

```
src/
  app/
    page.tsx              Landing page
    dashboard/            Login and the six dashboard pages
    api/chat/route.ts     The only server route. Validates, streams, picks live or demo mode
  components/
    chat/                 Provider, panel, floating bubble, cart, and the cards shown in chat
    landing/              One component per section
    dashboard/            One component per page, plus the shell, login and charts
    ui/                   Buttons, pills, icons, product photos
  data/                   Products, orders, policies, FAQs, store settings, conversations,
                          tickets, leads and daily numbers (JSON)
  lib/
    tools.ts              The six tools: lookupOrder, searchProducts, getPolicy,
                          createReturn, createTicket, captureLead
    claude.ts             System prompt and streaming tool loop
    demo-engine.ts        Scripted replies
    orders.ts             Order lookups. Server only, because orders hold emails
    stores.ts             Everything saved in localStorage
    dashboard.ts          Joins the stored data with the visitor's own chat, tickets and leads
```

- `/api/chat` streams one JSON event per line. The types are in `src/lib/types.ts`.
- Order dates are stored as "days ago", so they never look out of date.
- There is no database. Chats, carts, tickets, leads and returns are saved in the visitor's own browser.
- The return, discount and "Talk to a human" buttons run their tool directly, without calling the model.

## Deploy to Vercel

1. Push this folder to a Git repository and import it in Vercel.
2. Add `ANTHROPIC_API_KEY` under Environment Variables, or leave it out for demo mode.
3. Set a monthly spend limit on the key in the Claude Console. The chat is public, and the built-in limit of 20 messages a minute per visitor is counted separately on each server instance.
