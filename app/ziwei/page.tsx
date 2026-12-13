import type { Metadata } from "next";
import ZiweiClient from "@/components/ziwei/ZiweiClient";

export const metadata: Metadata = {
  title: "Zi Wei Dou Shu — Purple Star Astrology (紫微斗數)",
  description: "Chinese Purple Star chart: 12 palaces, 14 major stars, Four Transformations, 10-year decades and annual palace from an astronomical lunar calendar.",
};

export default function Page() {
  return <ZiweiClient variant="cn" />;
}
