"use client";

import { ChatPanel } from "@/components/chat/ChatPanel";
import { useChat } from "@/components/chat/ChatProvider";
import { ArrowRight } from "@/components/ui/Icons";

const prompts = ["Where is order #4821?", "Show running shoes under $100", "I want to return my jacket", "Do you have a discount?", "How much is shipping?"];

export function Demo() {
  const chat = useChat();
  return (
    <section id="demo" className="relative overflow-hidden">
      <div aria-hidden="true" className="absolute left-1/2 top-1/2 size-[900px] -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,var(--glow),transparent)]" />
      <div className="relative mx-auto grid grid-cols-1 max-w-[1320px] gap-10 px-5 py-20 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,520px)] lg:gap-20 lg:py-32">
        <div>
          <h2 className="text-[clamp(2.75rem,7vw,6rem)] font-bold leading-[1.02] tracking-[-.04em]">Go on, ask it <span className="accent">something</span></h2>
          <p className="mt-6 max-w-[32rem] text-lg leading-relaxed text-fg/75">
            You&rsquo;re chatting as Ines, a shopper at Fable &amp; Lace, the fashion store in this demo. Pick a question or write your own.
          </p>
          <ul className="mt-12 hidden divide-y divide-line border-y border-line lg:block">
            {prompts.map((p) => (
              <li key={p}>
                <button
                  type="button" disabled={chat.busy} onClick={() => { chat.setSurface("demo"); chat.send(p); }}
                  className="group flex w-full items-center justify-between gap-4 py-4.5 text-left text-2xl font-bold tracking-tight transition-colors hover:text-pop-text disabled:opacity-60"
                >
                  {p}<ArrowRight className="size-6 shrink-0 transition-transform group-hover:translate-x-1.5" />
                </button>
              </li>
            ))}
          </ul>
        </div>
        <ChatPanel surface="demo" className="h-[min(720px,85dvh)] min-h-[540px] rounded-3xl border border-fg/15" />
      </div>
    </section>
  );
}
