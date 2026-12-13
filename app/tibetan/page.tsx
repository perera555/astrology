import type { Metadata } from "next";
import TibetanClient from "@/components/tibetan/TibetanClient";

export const metadata: Metadata = {
  title: "Tibetan Astrology — Elements, Mewa & Phugpa Calendar",
  description: "Tibetan elemental astrology: year animal and element, la, sog, lu and wangthang, birth Mewa, obstacle years and the Phugpa calendar date.",
};

export default function Page() {
  return <TibetanClient />;
}
