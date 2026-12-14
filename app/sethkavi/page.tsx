import type { Metadata } from "next";
import SethKaviClient from "@/components/sethkavi/SethKaviClient";

export const metadata: Metadata = {
  title: "Seth Kavi — සෙත් කවි",
  description: "Compose traditional Sinhala seth kavi blessing verses for a newborn, birthday, wedding, recovery, exams, new home or journey.",
};

export default function Page() {
  return <SethKaviClient />;
}
