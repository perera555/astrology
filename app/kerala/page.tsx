import type { Metadata } from "next";
import KeralaClient from "@/components/kerala/KeralaClient";

export const metadata: Metadata = {
  title: "Kerala Jyothisham (කේරළ ජ්‍යොතිෂය · കേരള ജ്യോതിഷം)",
  description: "Kerala astrology: Malayalam chart, Kollavarsham, Shadbala, Ashtakavarga, Dasha Sandhi, Kerala parihara, Porutham and Muhurtham.",
};

export default function Page() {
  return <KeralaClient />;
}
