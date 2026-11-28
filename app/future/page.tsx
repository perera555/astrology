import type { Metadata } from "next";
import FutureClient from "@/components/future/FutureClient";

export const metadata: Metadata = {
  title: "Future Without a Horoscope (Prashna)",
  description: "Prashna (horary) astrology answers your question from the moment you ask, plus date-of-birth numerology — no birth time needed.",
};

export default function Page() {
  return <FutureClient />;
}
