import type { Metadata } from "next";
import WesternClient from "@/components/western/WesternClient";

export const metadata: Metadata = {
  title: "Western (Greek) Horoscope",
  description: "Hellenistic / Western astrology chart — Sun, Moon and Rising signs, ten planets, houses and aspects.",
};

export default function Page() {
  return <WesternClient />;
}
