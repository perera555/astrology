import type { Metadata } from "next";
import CombinedClient from "@/components/combined/CombinedClient";

export const metadata: Metadata = {
  title: "All Systems Together (සියල්ල එක්ව)",
  description: "Sri Lankan, Indian, Nadi, Western, Chinese, Pakistani, numerology, tarot and palm — tallied step by step into one final result.",
};

export default function Page() {
  return <CombinedClient />;
}
