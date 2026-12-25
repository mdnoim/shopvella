import { Check, Mark } from "@/components/ui/Icons";

const steps = [
  {
    title: "Connect your store",
    text: "Link your catalogue and orders, so answers come from your real stock and tracking.",
    visual: (
      <ul className="space-y-2.5">
        {["Products", "Orders", "Customers"].map((s) => (
          <li key={s} className="flex items-center justify-between rounded-xl bg-raised px-4 py-3">{s}<span className="flex items-center gap-1.5 text-sm text-muted"><Check className="size-4 text-pop-text" />Synced</span></li>
        ))}
      </ul>
    ),
  },
  {
    title: "Train it on your FAQ",
    text: "Add your shipping, returns and sizing policies in plain words. Edit one, and the next reply uses it.",
    visual: (
      <div className="rounded-xl bg-raised p-4">
        <p className="font-semibold">How long do I have to return something?</p>
        <p className="mt-2 leading-relaxed text-fg/75">You can return unworn items within <mark className="rounded bg-pop px-1 text-on-pop">30 days</mark> of delivery.</p>
      </div>
    ),
  },
  {
    title: "Go live",
    text: "Pick a name, a tone and a colour, then add the chat bubble to your store.",
    visual: (
      <div className="flex items-end justify-end gap-3">
        <p className="rounded-2xl rounded-br-md bg-raised px-4 py-3">Hi! Need a hand with anything?</p>
        <span className="grid size-14 shrink-0 place-items-center rounded-[20px] rounded-br-md bg-pop text-on-pop-mark"><Mark className="size-7" /></span>
      </div>
    ),
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="border-y border-line bg-band">
      <div className="mx-auto grid grid-cols-1 max-w-[1320px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[5fr_8fr] lg:gap-20 lg:py-32">
        <h2 className="self-start text-[clamp(2.75rem,6vw,5rem)] font-bold leading-[1.02] tracking-[-.04em] lg:sticky lg:top-32">
          Set up in <span className="accent block">three steps</span>
        </h2>
        <ol className="divide-y divide-line">
          {steps.map((s, i) => (
            <li key={s.title} className="grid gap-6 py-10 first:pt-0 last:pb-0 sm:grid-cols-[4rem_1fr] lg:py-14">
              <span aria-hidden="true" className="font-serif text-6xl italic leading-[.8] text-pop-text">{i + 1}</span>
              <div className="grid items-start gap-6 md:grid-cols-2 md:gap-10">
                <div>
                  <h3 className="text-3xl font-bold leading-tight tracking-[-.03em]">{s.title}</h3>
                  <p className="mt-3 text-lg leading-relaxed text-fg/75">{s.text}</p>
                </div>
                {s.visual}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
