"use client";
import { useEffect, useState } from "react";
import { useLang, type Lang } from "@/lib/i18n";

// Batched, cached client-side translator for long reading texts.
const mem = new Map<string, string>();
const listeners = new Map<string, Set<() => void>>();
let queue: { lang: Lang; text: string }[] = [];
let timer: ReturnType<typeof setTimeout> | null = null;
const inflight = new Set<string>();

const k = (lang: Lang, text: string) => `${lang}|${text}`;

function loadLocal(lang: Lang, text: string) {
  try {
    return localStorage.getItem("tx:" + k(lang, text));
  } catch {
    return null;
  }
}

async function flush() {
  timer = null;
  const batch = queue;
  queue = [];
  const byLang = new Map<Lang, string[]>();
  for (const q of batch) {
    const arr = byLang.get(q.lang) ?? [];
    if (!arr.includes(q.text)) arr.push(q.text);
    byLang.set(q.lang, arr);
  }
  for (const [lang, texts] of byLang) {
    for (let i = 0; i < texts.length; i += 40) {
      const chunk = texts.slice(i, i + 40);
      try {
        const r = await fetch("/api/translate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lang, texts: chunk }) });
        const d = (await r.json()) as { translations?: (string | null)[] };
        chunk.forEach((t, j) => {
          const v = d.translations?.[j];
          const key = k(lang, t);
          inflight.delete(key);
          if (v) {
            mem.set(key, v);
            try {
              localStorage.setItem("tx:" + key, v);
            } catch {}
            listeners.get(key)?.forEach((fn) => fn());
          }
        });
      } catch {
        chunk.forEach((t) => inflight.delete(k(lang, t)));
      }
    }
  }
}

function request(lang: Lang, text: string) {
  const key = k(lang, text);
  if (mem.has(key) || inflight.has(key)) return;
  const local = loadLocal(lang, text);
  if (local) {
    mem.set(key, local);
    return;
  }
  inflight.add(key);
  queue.push({ lang, text });
  if (!timer) timer = setTimeout(flush, 60);
}

export function useTx(text: string): string {
  const { lang } = useLang();
  const [, force] = useState(0);
  useEffect(() => {
    if (lang === "en" || !text) return;
    const key = k(lang, text);
    const fn = () => force((x) => x + 1);
    if (!listeners.has(key)) listeners.set(key, new Set());
    listeners.get(key)!.add(fn);
    request(lang, text);
    if (mem.has(key)) fn();
    return () => {
      listeners.get(key)?.delete(fn);
    };
  }, [lang, text]);
  if (lang === "en") return text;
  return mem.get(k(lang, text)) ?? text;
}

/** Renders text in the selected language (auto-translated + cached); falls back to English. */
export default function Tx({ children }: { children: string }) {
  return <>{useTx(children)}</>;
}
