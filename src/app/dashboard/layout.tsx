import type { Metadata } from "next";
import { Shell } from "@/components/dashboard/Shell";

export const metadata: Metadata = {
  title: { default: "Overview | Shopvella dashboard", template: "%s | Shopvella dashboard" },
  robots: { index: false },
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>;
}
