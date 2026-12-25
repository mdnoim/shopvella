import type { Metadata } from "next";
import { Settings } from "@/components/dashboard/Settings";

export const metadata: Metadata = { title: "Bot settings" };

export default function Page() {
  return <Settings />;
}
