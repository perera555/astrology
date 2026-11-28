import type { Metadata } from "next";
import UpdatesClient from "@/components/UpdatesClient";

export const metadata: Metadata = { title: "App Updates", description: "News, new features and announcements." };

export default function Page() {
  return <UpdatesClient />;
}
