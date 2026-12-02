import type { Metadata } from "next";
import AuraClient from "@/components/aura/AuraClient";

export const metadata: Metadata = {
  title: "Aura Reading (ඕරා කියවීම)",
  description: "Check your aura without equipment: Japanese Reiki Byosen scan, Indian chakra check, Western aura-colour test, birth-date aura and 10-year aura colours.",
};

export default function Page() {
  return <AuraClient />;
}
