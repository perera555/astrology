import type { Metadata } from "next";
import JaiminiClient from "@/components/jaimini/JaiminiClient";

export const metadata: Metadata = {
  title: "Jaimini Astrology (ජෛමිනි ජ්‍යොතිෂය)",
  description: "Jaimini system: chara karakas, Karakamsa, Arudha padas, rashi drishti and K. N. Rao's Chara Dasha.",
};

export default function Page() {
  return <JaiminiClient />;
}
