import type { Metadata } from "next";
import EasternClient from "@/components/eastern/EasternClient";

export const metadata: Metadata = {
  title: "Eastern (Chinese) Horoscope",
  description: "Chinese zodiac animal, five elements and the Four Pillars of Destiny (BaZi) with compatibility and yearly forecast.",
};

export default function Page() {
  return <EasternClient />;
}
