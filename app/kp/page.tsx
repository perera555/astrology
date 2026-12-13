import type { Metadata } from "next";
import KpClient from "@/components/kp/KpClient";

export const metadata: Metadata = {
  title: "KP Astrology — Krishnamurti Paddhati (කේ.පී. ජ්‍යොතිෂය)",
  description: "Placidus cusps, KP ayanamsa, star and sub lords, four-level significators, ruling planets and cuspal sub-lord promise.",
};

export default function Page() {
  return <KpClient />;
}
