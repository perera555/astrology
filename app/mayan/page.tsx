import type { Metadata } from "next";
import MayanClient from "@/components/mayan/MayanClient";

export const metadata: Metadata = {
  title: "Mayan Horoscope (Americas)",
  description: "Your Mayan Tzolk'in day sign, galactic tone, Haab' date and Long Count.",
};

export default function Page() {
  return <MayanClient />;
}
