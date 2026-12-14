import type { Metadata } from "next";
import EvolutionaryClient from "@/components/evolutionary/EvolutionaryClient";

export const metadata: Metadata = {
  title: "Evolutionary Astrology (පරිණාමීය ජ්‍යොතිෂය)",
  description: "Jeffrey Wolf Green's evolutionary astrology: Pluto, the Pluto Polarity Point, the lunar nodes, skipped steps and outer-planet transits.",
};

export default function Page() {
  return <EvolutionaryClient />;
}
