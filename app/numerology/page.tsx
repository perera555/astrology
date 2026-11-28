import type { Metadata } from "next";
import NumerologyClient from "@/components/numerology/NumerologyClient";

export const metadata: Metadata = {
  title: "Numerology (අංක විද්‍යාව)",
  description: "Full numerology: Moolanka, Bhagyanka, life path, name number, Lo Shu grid, karmic debts and lessons, pinnacles, 10-year and 12-month forecast, merit by number.",
};

export default function Page() {
  return <NumerologyClient />;
}
