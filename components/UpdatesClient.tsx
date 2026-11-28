"use client";
import Tx from "@/components/Tx";
import { useUpdates } from "@/components/LatestUpdates";
import { useLang } from "@/lib/i18n";

const CAT_ICON: Record<string, string> = { News: "📰", Feature: "✨", Astrology: "🪐", Offer: "🎁", Notice: "📌" };

export default function UpdatesClient() {
  const { t } = useLang();
  const updates = useUpdates();
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-8 text-center">
        <p className="text-5xl float">📣</p>
        <h1 className="mt-3 font-display text-4xl gold-text md:text-5xl">{t("u.title")}</h1>
      </div>
      {updates === null && <p className="text-center text-muted">…</p>}
      {updates?.length === 0 && <p className="glass p-8 text-center text-muted">{t("u.empty")}</p>}
      <div className="space-y-5">
        {updates?.map((u) => (
          <article key={u.id} className={`glass fade-up p-6 ${u.pinned ? "ring-1 ring-amber-300/60" : ""}`}>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="rounded-full bg-amber-300/15 px-3 py-1 text-amber-200">{CAT_ICON[u.category] ?? "•"} {u.category}</span>
              {u.pinned && <span className="text-amber-200">📌 Pinned</span>}
              <span className="text-muted">{new Date(u.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}</span>
            </div>
            <h2 className="mt-3 font-display text-2xl text-amber-100"><Tx>{u.title}</Tx></h2>
            <p className="mt-2 whitespace-pre-line leading-relaxed text-ink/90"><Tx>{u.body}</Tx></p>
          </article>
        ))}
      </div>
    </div>
  );
}
