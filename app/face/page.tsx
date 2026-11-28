import type { Metadata } from "next";
import FaceClient from "@/components/face/FaceClient";

export const metadata: Metadata = {
  title: "Face & Body Reading (Lakshana Shastra)",
  description: "Samudrika Lakshana Shastra — upload a face and body photo to receive your character reading and future.",
};

export default function Page() {
  return <FaceClient />;
}
