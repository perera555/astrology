import type { Metadata } from "next";
import HoroscopeClient from "@/components/horoscope/HoroscopeClient";

export const metadata: Metadata = {
  title: "Create Horoscope (හඳහන)",
  description: "Create a Sri Lankan / Vedic horoscope from date, time and place of birth with a complete reading.",
};

export default function Page() {
  return <HoroscopeClient />;
}
