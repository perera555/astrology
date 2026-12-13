import type { Metadata } from "next";
import SajuClient from "@/components/saju/SajuClient";

export const metadata: Metadata = {
  title: "Korean Saju — Four Pillars (사주팔자)",
  description: "Korean Four Pillars of Destiny: Ten Gods, hidden stems, 12 life stages, 10-year luck pillars (대운) and yearly pillars (세운) from exact solar terms.",
};

export default function Page() {
  return <SajuClient />;
}
