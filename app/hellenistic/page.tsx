import type { Metadata } from "next";
import HellenisticClient from "@/components/hellenistic/HellenisticClient";

export const metadata: Metadata = {
  title: "Hellenistic Astrology (හෙලනිස්ටික් ජ්‍යොතිෂය)",
  description: "Reconstructed Hellenistic astrology: sect, whole-sign houses, Egyptian bounds, the seven Hermetic Lots, annual profections and Zodiacal Releasing.",
};

export default function Page() {
  return <HellenisticClient />;
}
