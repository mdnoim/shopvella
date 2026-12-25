import { Plus } from "@/components/ui/Icons";

const items = [
  ["What can it do for my shoppers?", "It tracks orders, finds products, answers questions about shipping, returns and payment, starts returns, sends discount codes and hands the chat to your team when a person is needed."],
  ["What writes the replies?", "Claude, an AI model made by Anthropic. It can look up orders, search products, read policies, start returns, create tickets and save emails. When live replies are switched off, the chat uses scripted ones instead. The line under the message box tells you which you’re seeing."],
  ["Which orders can I try?", "Order 4821 is on its way, 4818 arrives today, 4815 is delayed and 4766 has been refunded. Try returning 4739 to see what happens when the return window has closed."],
  ["What if it doesn’t know the answer?", "It says so and offers to pass the chat to a person. That creates a support ticket with a summary of the conversation."],
  ["Where does my chat go?", "Your chat, cart, tickets and email are saved in this browser. Each message is sent to our server to get a reply, and on to Anthropic when live replies are on. Use the restart button at the top of the chat to clear the conversation."],
];

export function Faq() {
  return (
    <section id="faq" className="mx-auto grid grid-cols-1 max-w-[1320px] gap-10 px-5 pb-24 sm:px-8 lg:grid-cols-[5fr_8fr] lg:gap-20 lg:pb-36">
      <h2 className="text-[clamp(2.75rem,6vw,5rem)] font-bold leading-[1.02] tracking-[-.04em]">Fair <span className="accent">questions</span></h2>
      <div className="divide-y divide-line border-y border-line">
        {items.map(([q, a]) => (
          <details key={q} name="faq" className="faq group">
            <summary className="flex list-none items-center justify-between gap-6 py-6 text-xl font-bold tracking-tight sm:text-2xl [&::-webkit-details-marker]:hidden">
              {q}<Plus className="size-6 shrink-0 text-pop-text transition-transform duration-300 group-open:rotate-45" />
            </summary>
            <p className="max-w-[60ch] pb-7 text-lg leading-relaxed text-fg/75">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
