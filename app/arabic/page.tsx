import type { Metadata } from "next";
import ArabicClient from "@/components/arabic/ArabicClient";

export const metadata: Metadata = {
  title: "Arabic Astrology (අරාබි ජ්‍යොතිෂය)",
  description: "Al-Bīrūnī's Lot of Fortune and Lot of the Absent, and the fifteen Behenian fixed stars with their Arabic names.",
};

export default function Page() {
  return <ArabicClient />;
}
