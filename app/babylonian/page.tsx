import type { Metadata } from "next";
import BabylonianClient from "@/components/babylonian/BabylonianClient";

export const metadata: Metadata = {
  title: "Babylonian Astrology (බැබිලෝනියානු ජ්‍යොතිෂය)",
  description: "The world's oldest horoscopes: Babylonian sidereal zodiac, the planets as stars of the gods, visibility, dodecatemoria and eclipses.",
};

export default function Page() {
  return <BabylonianClient />;
}
