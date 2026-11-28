import type { Metadata } from "next";
import PakistanClient from "@/components/pakistan/PakistanClient";

export const metadata: Metadata = {
  title: "Pakistani Horoscope (Ilm-e-Nujoom)",
  description: "Burj sign with Urdu names, ruling planet, lucky stone, day and number, Manzil al-Qamar and Abjad numerology.",
};

export default function Page() {
  return <PakistanClient />;
}
