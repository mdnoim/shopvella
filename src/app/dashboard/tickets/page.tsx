import type { Metadata } from "next";
import { Suspense } from "react";
import { Tickets } from "@/components/dashboard/Tickets";

export const metadata: Metadata = { title: "Tickets" };

export default function Page() {
  return <Suspense><Tickets /></Suspense>;
}
