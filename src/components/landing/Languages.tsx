"use client";

import { useChat } from "@/components/chat/ChatProvider";
import { ArrowRight } from "@/components/ui/Icons";

const questions = [
  ["en", "English", "Where is my order?"],
  ["es", "Español", "¿Dónde está mi pedido?"],
  ["fr", "Français", "Où est ma commande ?"],
  ["de", "Deutsch", "Wo ist meine Bestellung?"],
];

export function Languages() {
  const chat = useChat();
  return (
    <article className="relative overflow-hidden rounded-3xl bg-pop p-6 text-on-pop sm:p-10 lg:p-16">
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <h3 className="text-[clamp(2rem,4vw,3.5rem)] font-bold leading-[1.02] tracking-[-.035em]">Open all night, in your shopper&rsquo;s language</h3>
          <p className="mt-5 max-w-[30rem] text-lg leading-relaxed">Shopvella replies in the language it&rsquo;s asked in, at any hour. Pick a question to see it answer.</p>
        </div>
        <ul className="divide-y divide-on-pop/25 border-y border-on-pop/25">
          {questions.map(([lang, name, q]) => (
            <li key={lang}>
              <button
                type="button" disabled={chat.busy}
                onClick={() => { chat.setSurface("floating"); chat.setOpen(true); chat.send(q); }}
                className="group flex w-full items-center gap-4 py-4 text-left focus-visible:outline-on-pop disabled:opacity-70"
              >
                <span className="flex-1">
                  <span className="block text-sm">{name}</span>
                  <span lang={lang} className="block text-xl font-bold tracking-tight sm:text-2xl">{q}</span>
                </span>
                <ArrowRight className="size-6 shrink-0 transition-transform group-hover:translate-x-1.5" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}
