import { Demo } from "@/components/landing/Demo";
import { Faq } from "@/components/landing/Faq";
import { Features } from "@/components/landing/Features";
import { Footer } from "@/components/landing/Footer";
import { Header } from "@/components/landing/Header";
import { Hero } from "@/components/landing/Hero";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { Pricing } from "@/components/landing/Pricing";
import { searchProducts } from "@/lib/search";
import { findOrder, toOrderView, toReturnable } from "@/lib/orders";
import { findProduct } from "@/lib/store-data";

export default function Home() {
  return (
    <>
      <a href="#main" className="sr-only z-50 rounded-lg bg-white px-4 py-3 text-black focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to content</a>
      <Header />
      <main id="main" className="overflow-x-clip">
        <Hero order={toOrderView(findOrder("4821")!)} />
        <Features
          delayed={toOrderView(findOrder("4815")!)}
          shoes={searchProducts({ category: "running", maxPrice: 100 })}
          returnable={toReturnable(findOrder("4790")!)!}
          cartItem={findProduct("FL-301")!}
        />
        <HowItWorks />
        <Demo />
        <Pricing />
        <Faq />
      </main>
      <Footer />
    </>
  );
}
