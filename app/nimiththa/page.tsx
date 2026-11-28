import type { Metadata } from "next";
import NimittaClient from "@/components/nimitta/NimittaClient";

export const metadata: Metadata = {
  title: "Nimitta — Omen of the Moment (නිමිති බැලීම)",
  description: "Sri Lankan nimitta reading: the Prashna lagna, star, tithi, weekday and Arudha number of the moment a question is asked.",
};

export default function Page() {
  return <NimittaClient />;
}
