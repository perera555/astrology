import type { Metadata } from "next";
import PalmClient from "@/components/palm/PalmClient";

export const metadata: Metadata = {
  title: "Palm Reading (අත්ල කියවීම)",
  description: "Complete guided palm reading — heart, head, life, fate and sun lines, mounts, marriage lines and hand shape.",
};

export default function Page() {
  return <PalmClient />;
}
