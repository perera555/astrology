import type { Metadata } from "next";
import TarotClient from "@/components/tarot/TarotClient";

export const metadata: Metadata = {
  title: "Tarot Reading",
  description: "Shuffle the 78-card tarot deck and draw random cards — marriage, career, money, health, whole-life and Celtic Cross spreads.",
};

export default function Page() {
  return <TarotClient />;
}
