import type { Metadata } from "next";
import NadiClient from "@/components/nadi/NadiClient";

export const metadata: Metadata = {
  title: "Nadi Reading (නාඩි)",
  description: "Full Nadi reading by Kandam chapters, separately for ladies and gents — with or without a thumb impression.",
};

export default function Page() {
  return <NadiClient />;
}
