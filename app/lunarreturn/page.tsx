import type { Metadata } from "next";
import LunarReturnClient from "@/components/lunarreturn/LunarReturnClient";

export const metadata: Metadata = {
  title: "Lunar Return (ලූනර් රිටර්න්)",
  description: "Your monthly lunar return charts: the exact moment the Moon returns to its birth position, the month ahead and the best months to begin things.",
};

export default function Page() {
  return <LunarReturnClient />;
}
