import type { Metadata } from "next";
import PersianClient from "@/components/persian/PersianClient";

export const metadata: Metadata = {
  title: "Persian Astrology (පර්සියානු ජ්‍යොතිෂය)",
  description: "Persian solar calendar with Zoroastrian day names, the great Jupiter–Saturn conjunctions and yearly Nowruz charts.",
};

export default function Page() {
  return <PersianClient />;
}
