import type { Metadata } from "next";
import AmericanClient from "@/components/american/AmericanClient";

export const metadata: Metadata = {
  title: "American Astrology (ඇමරිකානු ක්‍රමය)",
  description: "Sun-sign forecast, natal chart, transits with exact dates, secondary progressions, synastry and composite charts.",
};

export default function Page() {
  return <AmericanClient />;
}
