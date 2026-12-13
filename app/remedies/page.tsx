import type { Metadata } from "next";
import RemediesClient from "@/components/remedies/RemediesClient";

export const metadata: Metadata = {
  title: "Remedies (පිළියම්) — Sri Lankan, Kerala & Universal",
  description: "Remedies chosen from your birth chart: Sri Lankan, Kerala parihara and universal life changes, with current dasha timing.",
};

export default function Page() {
  return <RemediesClient />;
}
