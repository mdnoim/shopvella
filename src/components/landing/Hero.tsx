import { ChatPanel } from "@/components/chat/ChatPanel";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { HeroEntrance } from "./HeroEntrance";
import type { OrderView } from "@/lib/types";

export function Hero({ order }: { order: OrderView }) {
  const createdAt = "";
  return (
    <section id="top" className="relative overflow-hidden">
      <div aria-hidden="true" className="hero-split absolute inset-0" />
      <div aria-hidden="true" className="grid-lines absolute inset-0" />
      <div aria-hidden="true" className="absolute -right-40 top-0 size-[760px] rounded-full bg-[radial-gradient(closest-side,var(--glow),transparent)]" />
      <div className="relative mx-auto grid grid-cols-1 max-w-[1320px] items-center gap-12 px-5 pb-20 pt-14 sm:px-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-14 lg:pb-28 lg:pt-16">
        <div>
          <h1 className="text-[clamp(3.5rem,9.2vw,8.25rem)] font-bold leading-[1] tracking-[-.045em]">
            Support that <span className="accent block text-pop-text">feels human</span>
          </h1>
          <p className="mt-8 max-w-[34rem] text-lg leading-relaxed text-fg/80 sm:text-xl">
            Shopvella is an AI chatbot for online stores. It tracks orders, finds products and starts returns, then hands over to your team when a person would do better.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <ButtonLink href="#demo">Try the live demo</ButtonLink>
            <ButtonLink href="#how-it-works" variant="quiet">See how it works</ButtonLink>
          </div>
        </div>
        <HeroEntrance>
          <ChatPanel
            surface="hero"
            className="h-[640px] rounded-3xl border border-fg/15 shadow-[0_40px_120px_-30px_var(--glow-strong)]"
            example={[
              { id: "example-1", role: "user", text: "Where is order #4821?", createdAt },
              { id: "example-2", role: "assistant", text: "It’s on its way with Northline Post and should arrive tomorrow.", cards: [{ kind: "order", order }], createdAt },
            ]}
          />
        </HeroEntrance>
      </div>
    </section>
  );
}
