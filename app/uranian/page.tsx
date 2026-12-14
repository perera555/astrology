import type { Metadata } from "next";
import UranianClient from "@/components/uranian/UranianClient";

export const metadata: Metadata = {
  title: "Uranian Astrology (යුරේනියන් ජ්‍යොතිෂය)",
  description: "Hamburg School: 90° dial, midpoints, planetary pictures, solar-arc directions and the Trans-Neptunian Points.",
};

export default function Page() {
  return <UranianClient />;
}
