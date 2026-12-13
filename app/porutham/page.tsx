import type { Metadata } from "next";
import PoruthamClient from "@/components/porutham/PoruthamClient";

export const metadata: Metadata = {
  title: "Marriage Matching — Porutham (විවාහ ගැළපීම)",
  description: "Kerala Dasa Porutham: Dinam, Ganam, Mahendram, Stree Deergham, Yoni, Rasi, Rasi Adhipathi, Vasyam, Rajju, Vedha, plus Chovva Dosham and Papasamyam.",
};

export default function Page() {
  return <PoruthamClient />;
}
