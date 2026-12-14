import type { Metadata } from "next";
import AstroCartoClient from "@/components/astrocarto/AstroCartoClient";

export const metadata: Metadata = {
  title: "Astrocartography (ඇස්ට්‍රෝකාටෝග්‍රැෆි)",
  description: "Your planet lines on the world map and the best cities for career, money, love, home and study.",
};

export default function Page() {
  return <AstroCartoClient />;
}
