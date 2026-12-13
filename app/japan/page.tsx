import type { Metadata } from "next";
import JapanClient from "@/components/japan/JapanClient";

export const metadata: Metadata = {
  title: "Japanese Onmyōdō & Kyūsei — Nine Star Ki (九星気学)",
  description: "Nine Star Ki natal and month stars, year board with lucky and unlucky directions, ehō, rokuyō and jūni-choku day notes from the Japanese old calendar.",
};

export default function Page() {
  return <JapanClient />;
}
