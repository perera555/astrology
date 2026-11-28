import type { Metadata } from "next";
import KarmaClient from "@/components/karma/KarmaClient";

export const metadata: Metadata = {
  title: "Past-Life Karma & Remedies (පෙර සසර කර්ම)",
  description: "Past-life karma from your birth chart: Ketu, Rahu, Atmakaraka, Purva Punya, karmic debts (Rina), timing and Buddhist remedies.",
};

export default function Page() {
  return <KarmaClient />;
}
