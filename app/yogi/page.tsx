import type { Metadata } from "next";
import YogiClient from "@/components/yogi/YogiClient";

export const metadata: Metadata = {
  title: "Yogi Meditation Reading (යෝගී භාවනා අනාවැකි)",
  description: "How meditating yogis see the future, with a guided meditation and a reading of your moment.",
};

export default function Page() {
  return <YogiClient />;
}
