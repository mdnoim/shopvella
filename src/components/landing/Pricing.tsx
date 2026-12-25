import { Check } from "@/components/ui/Icons";
import { Pill } from "@/components/ui/Pill";

const plans = [
  { name: "Corner shop", price: 29, chats: "300 chats a month", points: ["Order tracking and FAQs", "One language", "Handoff by email"] },
  { name: "Main street", price: 89, chats: "2,000 chats a month", points: ["Everything in Corner shop", "Product finder and returns", "All languages", "Cart reminders"], featured: true },
  { name: "Flagship", price: 249, chats: "10,000 chats a month", points: ["Everything in Main street", "Several stores in one account", "Custom tools and workflows"] },
];

export function Pricing() {
  return (
    <section id="pricing" className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:py-32">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 className="text-[clamp(2.75rem,7vw,6rem)] font-bold leading-[1.02] tracking-[-.04em]">Priced by <span className="accent">chats</span></h2>
        <Pill>Billed monthly</Pill>
      </div>
      <ul className="mt-12 grid gap-5 lg:mt-16 lg:grid-cols-3 lg:gap-6">
        {plans.map((p) => (
          <li key={p.name} className={`flex flex-col rounded-3xl p-7 sm:p-9 ${p.featured ? "bg-invert text-on-invert" : "border border-line bg-tile-b"}`}>
            <h3 className="text-2xl font-bold tracking-tight">{p.name}</h3>
            <p className="mt-8 flex items-baseline gap-2">
              <span className="text-7xl font-bold leading-none tracking-[-.05em]">${p.price}</span>
              <span className={p.featured ? "text-on-invert/70" : "text-muted"}>a month</span>
            </p>
            <p className="mt-4 text-lg font-semibold">{p.chats}</p>
            <ul className={`mt-6 space-y-3 border-t pt-6 ${p.featured ? "border-on-invert/15" : "border-line"}`}>
              {p.points.map((x) => (
                <li key={x} className="flex gap-3"><Check className={`mt-0.5 size-5 shrink-0 ${p.featured ? "text-invert-pop" : "text-pop-text"}`} />{x}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </section>
  );
}
