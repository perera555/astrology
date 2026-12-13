"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LANGS, useLang, type DictKey } from "@/lib/i18n";
import InstallApp from "@/components/InstallApp";

const LINKS: { href: string; key: DictKey; icon: string }[] = [
  { href: "/combined", key: "nav.combined", icon: "🔱" },
  { href: "/horoscope", key: "nav.horoscope", icon: "🪐" },
  { href: "/kerala", key: "nav.kerala", icon: "🌴" },
  { href: "/jaimini", key: "nav.jaimini", icon: "🔱" },
  { href: "/nadi", key: "nav.nadi", icon: "📜" },
  { href: "/nimiththa", key: "nav.nimitta", icon: "🔮" },
  { href: "/karma", key: "nav.karma", icon: "☸️" },
  { href: "/remedies", key: "nav.remedies", icon: "🪔" },
  { href: "/porutham", key: "nav.porutham", icon: "💞" },
  { href: "/muhurtham", key: "nav.muhurtham", icon: "🗓️" },
  { href: "/numerology", key: "nav.numerology", icon: "🔢" },
  { href: "/aura", key: "nav.aura", icon: "🌈" },
  { href: "/future", key: "nav.future", icon: "❓" },
  { href: "/yogi", key: "nav.yogi", icon: "🧘" },
  { href: "/palm", key: "nav.palm", icon: "✋" },
  { href: "/face", key: "nav.face", icon: "👤" },
  { href: "/tarot", key: "nav.tarot", icon: "🃏" },
  { href: "/western", key: "nav.western", icon: "🏛" },
  { href: "/ptolemy", key: "nav.ptolemy", icon: "📖" },
  { href: "/american", key: "nav.american", icon: "🇺🇸" },
  { href: "/eastern", key: "nav.eastern", icon: "🐉" },
  { href: "/pakistan", key: "nav.pakistan", icon: "☪️" },
  { href: "/mayan", key: "nav.mayan", icon: "🗿" },
  { href: "/updates", key: "nav.updates", icon: "📣" },
];

function LangSwitch() {
  const { lang, setLang } = useLang();
  return (
    <div className="flex rounded-full border border-white/10 bg-white/5 p-0.5 text-xs">
      {LANGS.map((l) => (
        <button key={l.id} onClick={() => setLang(l.id)} className={`rounded-full px-2.5 py-1 transition ${lang === l.id ? "bg-amber-300 text-[#1b1236] font-semibold" : "text-muted hover:text-ink"}`}>
          {l.label}
        </button>
      ))}
    </div>
  );
}

export default function Nav() {
  const path = usePathname();
  const { t } = useLang();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);
  return (
    <nav className="sticky top-0 z-50 border-b border-white/5 bg-[#07051a]/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-amber-200 to-amber-600 text-lg text-[#1b1236] shadow-lg shadow-amber-500/30">✶</span>
          <span className="font-display text-xl gold-text">Jyotisha</span>
        </Link>
        <div className="hidden items-center gap-0.5 2xl:flex">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={`rounded-full px-3 py-2 text-sm transition ${path.startsWith(l.href) ? "bg-amber-300/15 text-amber-200" : "text-muted hover:bg-white/5 hover:text-ink"}`}>
              {t(l.key)}
            </Link>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden md:inline"><InstallApp compact /></span>
          <LangSwitch />
          <Link href="/admin" className={`hidden rounded-full border px-3 py-1.5 text-xs sm:inline-block ${path.startsWith("/admin") ? "border-amber-300 bg-amber-300/15 text-amber-200" : "border-white/15 text-muted hover:text-ink"}`}>
            🔐 Admin
          </Link>
          <button className="rounded-lg p-2 text-2xl text-amber-200 2xl:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? "✕" : "☰"}
          </button>
        </div>
      </div>
      {open && (
        <div className="border-t border-white/5 px-4 pb-4 2xl:hidden">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="block rounded-lg px-3 py-3 text-ink hover:bg-white/5">
              {l.icon} {t(l.key)}
            </Link>
          ))}
          <Link href="/admin" className="block rounded-lg px-3 py-3 text-ink hover:bg-white/5">🔐 Admin</Link>
          <div className="px-3 py-2"><InstallApp compact /></div>
        </div>
      )}
    </nav>
  );
}
