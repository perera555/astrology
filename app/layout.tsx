import type { Metadata, Viewport } from "next";
import { Cinzel, Inter, Noto_Sans_Malayalam, Noto_Sans_Sinhala, Noto_Sans_Tamil } from "next/font/google";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import OfflineBadge from "@/components/OfflineBadge";
import ServiceWorker from "@/components/ServiceWorker";
import { LangProvider } from "@/lib/i18n";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const cinzel = Cinzel({ variable: "--font-cinzel", subsets: ["latin"], weight: ["400", "600", "700"] });
const sinhala = Noto_Sans_Sinhala({ variable: "--font-sinhala", subsets: ["sinhala"], weight: ["400", "600"] });
const tamil = Noto_Sans_Tamil({ variable: "--font-tamil", subsets: ["tamil"], weight: ["400", "600"] });
const malayalam = Noto_Sans_Malayalam({ variable: "--font-malayalam", subsets: ["malayalam"], weight: ["400", "600"] });

export const metadata: Metadata = {
  title: { default: "Jyotisha — Horoscope, Nadi, Palm & Tarot", template: "%s · Jyotisha" },
  description:
    "Create your Sri Lankan horoscope (හඳහන / ஜாதகம்) from date, time and place of birth. Full Vedic reading, Nadi reading, palm reading and tarot — in English, Sinhala and Tamil.",
  applicationName: "Jyotisha",
  appleWebApp: { capable: true, title: "Jyotisha", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = { themeColor: "#07051a" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="si" className={`${inter.variable} ${cinzel.variable} ${sinhala.variable} ${tamil.variable} ${malayalam.variable} antialiased`}>
      <body className="min-h-screen flex flex-col">
        <LangProvider>
          <OfflineBadge />
          <Nav />
          <main className="flex-1">{children}</main>
          <Footer />
          <ServiceWorker />
        </LangProvider>
      </body>
    </html>
  );
}
