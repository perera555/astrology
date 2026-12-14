import type { Metadata } from "next";
import EgyptianClient from "@/components/egyptian/EgyptianClient";

export const metadata: Metadata = {
  title: "Egyptian Decans (ඊජිප්තු දශාංශ)",
  description: "The 36 Egyptian decans with their Egyptian and Greek names: your rising hour-star and the decan of every planet.",
};

export default function Page() {
  return <EgyptianClient />;
}
