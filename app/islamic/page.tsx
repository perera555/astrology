import type { Metadata } from "next";
import IslamicClient from "@/components/islamic/IslamicClient";

export const metadata: Metadata = {
  title: "Islamic-era Astrology (ඉස්ලාමීය යුගයේ ජ්‍යොතිෂය)",
  description: "Hijri birth date, planetary day and hour from true sunrise and sunset, the 28 lunar mansions and yearly solar revolutions.",
};

export default function Page() {
  return <IslamicClient />;
}
