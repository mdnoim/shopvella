import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Inter_Tight } from "next/font/google";
import { ChatBubble } from "@/components/chat/ChatBubble";
import { ChatProvider } from "@/components/chat/ChatProvider";
import { DEFAULT_THEME, themeScript } from "@/lib/theme";
import "./globals.css";

const interTight = Inter_Tight({ subsets: ["latin"], variable: "--font-inter-tight" });
const instrument = Instrument_Serif({ subsets: ["latin"], weight: "400", style: "italic", variable: "--font-instrument" });

export const metadata: Metadata = {
  title: "Shopvella: AI customer support for online stores",
  description: "A chatbot that tracks orders, finds products, starts returns and hands over to your team.",
};
export const viewport: Viewport = { themeColor: "#1F93DC", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme={DEFAULT_THEME} suppressHydrationWarning className={`${interTight.variable} ${instrument.variable} antialiased`}>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body>
        <ChatProvider>
          {children}
          <ChatBubble />
        </ChatProvider>
      </body>
    </html>
  );
}
