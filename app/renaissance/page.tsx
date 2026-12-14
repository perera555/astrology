import type { Metadata } from "next";
import RenaissanceClient from "@/components/renaissance/RenaissanceClient";

export const metadata: Metadata = {
  title: "Renaissance Astrology (පුනරුද ජ්‍යොතිෂය)",
  description: "William Lilly and J.-B. Morin: Regiomontanus houses, Lilly's fortitudes and debilities, temperament, primary directions and solar revolutions.",
};

export default function Page() {
  return <RenaissanceClient />;
}
