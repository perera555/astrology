"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { trackEvent } from "@/lib/track";

export interface PublicUpdate {
  id: string;
  title: string;
  body: string;
  category: string;
  pinned: boolean;
  createdAt: string;
}

export function useUpdates() {
  const [updates, setUpdates] = useState<PublicUpdate[] | null>(null);
  useEffect(() => {
    fetch("/api/updates")
      .then((r) => r.json())
      .then((d) => setUpdates(d.updates ?? []))
      .catch(() => setUpdates([]));
  }, []);
  return updates;
}

/** Shows the newest published update on the home page. */
export default function LatestUpdates() {
  const updates = useUpdates();
  useEffect(() => trackEvent("visit"), []);
  const u = updates?.[0];
  if (!u) return null;
  return (
    <Link href="/updates" className="glass fade-up mt-4 flex items-center gap-4 p-4 hover:border-amber-300/50">
      <span className="rounded-full bg-amber-300/20 px-3 py-1 text-xs text-amber-200">{u.pinned ? "📌 " : ""}{u.category}</span>
      <span className="flex-1 truncate">
        <b className="text-amber-100">{u.title}</b> <span className="text-muted">— {u.body.slice(0, 120)}</span>
      </span>
      <span className="text-sm text-amber-200">All updates →</span>
    </Link>
  );
}
