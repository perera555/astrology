import type { Metadata } from "next";
import PtolemyClient from "@/components/ptolemy/PtolemyClient";

export const metadata: Metadata = {
  title: "Ptolemy — Tetrabiblos (ටොලමි ක්‍රමය)",
  description: "Classical Ptolemaic astrology: dignities, temperament, mind, profession, marriage, Lot of Fortune, Seven Ages of Man and annual profections for 10 years.",
};

export default function Page() {
  return <PtolemyClient />;
}
