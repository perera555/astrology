import type { Metadata } from "next";
import MuhurthamClient from "@/components/muhurtham/MuhurthamClient";

export const metadata: Metadata = {
  title: "Muhurtham — Auspicious Days (මුහුර්තය)",
  description: "Good days for marriage, house-warming and new work from the sunrise panchanga, Tara bala, Chandra bala and Guru/Shukra moudhyam.",
};

export default function Page() {
  return <MuhurthamClient />;
}
