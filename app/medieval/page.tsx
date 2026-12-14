import type { Metadata } from "next";
import MedievalClient from "@/components/medieval/MedievalClient";

export const metadata: Metadata = {
  title: "Medieval Astrology (මධ්‍යකාලීන ජ්‍යොතිෂය)",
  description: "Perso-Arabic and Latin medieval astrology: Alcabitius houses, essential and accidental dignities, Almuten Figuris and Firdaria.",
};

export default function Page() {
  return <MedievalClient />;
}
