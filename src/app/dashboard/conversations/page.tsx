import type { Metadata } from "next";
import { Suspense } from "react";
import { Conversations } from "@/components/dashboard/Conversations";
import { orders, toOrderView } from "@/lib/orders";

export const metadata: Metadata = { title: "Conversations" };

const summaries = Object.fromEntries(orders.map((o) => {
  const { number, statusLabel, items } = toOrderView(o);
  return [number, { number, statusLabel, names: items.map((i) => i.name).join(", "), image: items[0].image }];
}));

export default function Page() {
  return <Suspense><Conversations orders={summaries} /></Suspense>;
}
