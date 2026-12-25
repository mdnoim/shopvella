import { OrderCard } from "@/components/chat/cards/OrderCard";
import { ProductCard } from "@/components/chat/cards/ProductCards";
import { ReturnForm } from "@/components/chat/cards/ReturnForm";
import { TicketCard } from "@/components/chat/cards/ContactCards";
import { ProductPhoto } from "@/components/ui/ProductPhoto";
import { Reveal } from "@/components/ui/Reveal";
import { formatPrice } from "@/lib/format";
import type { OrderView, Product, ReturnableOrder } from "@/lib/types";
import { Languages } from "./Languages";

interface Props {
  delayed: OrderView;
  shoes: Product[];
  returnable: ReturnableOrder;
  cartItem: Product;
}

const h3 = "text-[clamp(2rem,4vw,3.5rem)] font-bold leading-[1.02] tracking-[-.035em]";
const copy = "mt-5 max-w-[30rem] text-lg leading-relaxed text-fg/75";
const tile = "rounded-3xl border border-line";

const Said = ({ children }: { children: React.ReactNode }) => (
  <p className="ml-auto w-fit max-w-[88%] rounded-2xl rounded-br-md bg-pop px-3.5 py-2.5 text-[15px] leading-snug text-on-pop">{children}</p>
);
const Replied = ({ children }: { children: React.ReactNode }) => (
  <p className="w-fit max-w-[88%] rounded-2xl rounded-bl-md bg-raised px-3.5 py-2.5 text-[15px] leading-snug">{children}</p>
);

export function Features({ delayed, shoes, returnable, cartItem }: Props) {
  return (
    <section id="features" className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:py-32">
      <h2 className="max-w-[17ch] text-[clamp(2.75rem,7vw,6rem)] font-bold leading-[1.02] tracking-[-.04em]">
        One chat for the questions you answer <span className="accent">every day</span>
      </h2>

      <div className="mt-14 grid grid-cols-1 gap-5 lg:mt-20 lg:gap-6">
        <article className={`${tile} bg-tile-a grid grid-cols-1 items-center gap-10 overflow-hidden p-6 sm:p-10 lg:grid-cols-[1fr_440px] lg:p-16`}>
          <div>
            <h3 className={h3}>Order tracking that says what happened</h3>
            <p className={copy}>Shoppers type an order number, or just ask. They get the delivery day and every step so far. If a parcel is late, the reply says so and explains why.</p>
          </div>
          <Reveal className="space-y-3">
            <Said>My puffer still isn&rsquo;t here. Order 4815.</Said>
            <Replied>I&rsquo;m sorry, it&rsquo;s delayed. It should now arrive in 3 days.</Replied>
            <OrderCard order={delayed} />
          </Reveal>
        </article>

        <article className="py-10 lg:py-20">
          <div className="grid gap-x-14 lg:grid-cols-2 lg:items-end">
            <h3 className={h3}>A product finder that starts with a sentence</h3>
            <p className={copy}>&ldquo;Running shoes under $100&rdquo; is enough. Shoppers pick a size and add to the cart without leaving the chat. These cards are live, so try one.</p>
          </div>
          <Reveal className="mt-10">
            <ul className="scroll-row -mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-3 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4">
              {shoes.map((p) => <ProductCard key={p.sku} product={p} className="w-60 shrink-0 snap-center sm:w-auto" />)}
            </ul>
          </Reveal>
        </article>

        <article className={`${tile} bg-tile-b grid grid-cols-1 items-center gap-10 p-6 sm:p-10 lg:grid-cols-[440px_1fr] lg:gap-20 lg:p-16`}>
          <Reveal className="max-lg:order-2">
            <div inert>
              <ReturnForm orders={[returnable]} preselect={{ orderNumber: returnable.number }} initialReason="Too small" />
            </div>
          </Reveal>
          <div>
            <h3 className={h3}>Returns and refunds without the email thread</h3>
            <p className={copy}>Shopvella checks the return window first. If the order qualifies, the shopper sees a short form with the right item already picked. If it doesn&rsquo;t, they learn why straight away.</p>
          </div>
        </article>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
          <article className={`${tile} flex flex-col justify-between gap-10 bg-tile-b p-6 sm:p-10 lg:col-span-7`}>
            <div>
              <h3 className={h3}>Knows when to fetch a person</h3>
              <p className={copy}>A shopper can ask for a human at any point. Your team gets a ticket with a summary, so nobody has to explain the problem twice.</p>
            </div>
            <Reveal className="w-full max-w-md space-y-3 self-end">
              <Said>Can I speak to someone about a damaged zip?</Said>
              <TicketCard
                interactive={false}
                ticket={{ id: "T-2043", subject: "Damaged zip on Track Zip Hoodie", summary: "", priority: "normal", status: "open", createdAt: "", email: "ines@example.com" }}
              />
            </Reveal>
          </article>

          <article className={`${tile} flex flex-col justify-between gap-10 bg-tile-a p-6 sm:p-10 lg:col-span-5`}>
            <div>
              <h3 className={h3}>Rescues abandoned carts</h3>
              <p className={copy}>When a cart sits idle, Shopvella offers help with sizing, shipping or a first-order code.</p>
            </div>
            <Reveal className="space-y-3">
              <div className="flex items-center device gap-4 rounded-2xl border border-line bg-page p-3 pr-5 text-fg">
                <ProductPhoto src={cartItem.image} label={cartItem.name} className="size-20 rounded-xl" />
                <p className="flex-1 leading-snug"><span className="font-semibold">{cartItem.name}</span><br /><span className="text-sm text-muted">Still in the cart</span></p>
                <p className="font-semibold">{formatPrice(cartItem.price)}</p>
              </div>
              <Replied>Between two sizes? This one runs boxy, so size down for a closer fit.</Replied>
            </Reveal>
          </article>
        </div>

        <Languages />
      </div>
    </section>
  );
}
