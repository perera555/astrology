import type { Metadata } from "next";
import TajikaClient from "@/components/tajika/TajikaClient";

export const metadata: Metadata = {
  title: "Tajika Varshaphal — Annual Horoscope (තාජික වර්ෂඵල)",
  description: "Indo-Persian annual chart: sidereal solar return, Muntha, office-bearers, Tajika aspects, Sahams and Mudda Dasha.",
};

export default function Page() {
  return <TajikaClient />;
}
