"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { LANGS, useLang, type DictKey } from "@/lib/i18n";
import InstallApp from "@/components/InstallApp";

type NavLink = { href: string; key: DictKey; icon: string };
// Menu grouped by tradition, so each system has its own clear place.
export const GROUPS: { key: DictKey; icon: string; links: NavLink[] }[] = [
  {
    key: "grp.lanka", icon: "🇱🇰", links: [
      { href: "/combined", key: "nav.combined", icon: "🔱" },
      { href: "/horoscope", key: "nav.horoscope", icon: "🪐" },
      { href: "/nadi", key: "nav.nadi", icon: "📜" },
      { href: "/nimiththa", key: "nav.nimitta", icon: "🔮" },
      { href: "/future", key: "nav.future", icon: "❓" },
      { href: "/yogi", key: "nav.yogi", icon: "🧘" },
      { href: "/karma", key: "nav.karma", icon: "☸️" },
      { href: "/numerology", key: "nav.numerology", icon: "🔢" },
      { href: "/remedies", key: "nav.remedies", icon: "🪔" },
      { href: "/aura", key: "nav.aura", icon: "🌈" },
      { href: "/palm", key: "nav.palm", icon: "✋" },
      { href: "/face", key: "nav.face", icon: "👤" },
      { href: "/sethkavi", key: "nav.sethkavi", icon: "🪷" },
    ],
  },
  {
    key: "grp.india", icon: "🇮🇳", links: [
      { href: "/kerala", key: "nav.kerala", icon: "🌴" },
      { href: "/jaimini", key: "nav.jaimini", icon: "🔱" },
      { href: "/tajika", key: "nav.tajika", icon: "📅" },
      { href: "/kp", key: "nav.kp", icon: "⭐" },
      { href: "/porutham", key: "nav.porutham", icon: "💞" },
      { href: "/muhurtham", key: "nav.muhurtham", icon: "🗓️" },
    ],
  },
  {
    key: "grp.eastasia", icon: "🏮", links: [
      { href: "/eastern", key: "nav.eastern", icon: "🐉" },
      { href: "/ziwei", key: "nav.ziwei", icon: "🟣" },
      { href: "/tuvi", key: "nav.tuvi", icon: "🇻🇳" },
      { href: "/saju", key: "nav.saju", icon: "🇰🇷" },
      { href: "/japan", key: "nav.japan", icon: "⛩️" },
      { href: "/tibetan", key: "nav.tibetan", icon: "🏔️" },
    ],
  },
  {
    key: "grp.europe", icon: "🏺", links: [
      { href: "/hellenistic", key: "nav.hellenistic", icon: "🏺" },
      { href: "/medieval", key: "nav.medieval", icon: "🏰" },
      { href: "/renaissance", key: "nav.renaissance", icon: "📜" },
      { href: "/uranian", key: "nav.uranian", icon: "🎯" },
      { href: "/evolutionary", key: "nav.evolutionary", icon: "🦋" },
    ],
  },
  {
    key: "grp.mideast", icon: "🌙", links: [
      { href: "/persian", key: "nav.persian", icon: "🕌" },
      { href: "/arabic", key: "nav.arabic", icon: "✨" },
      { href: "/islamic", key: "nav.islamic", icon: "🌙" },
    ],
  },
  {
    key: "grp.ancient", icon: "🏺", links: [
      { href: "/babylonian", key: "nav.babylonian", icon: "🏛️" },
      { href: "/egyptian", key: "nav.egyptian", icon: "𓂀" },
    ],
  },
  {
    key: "grp.tools", icon: "🧰", links: [
      { href: "/lunarreturn", key: "nav.lunarreturn", icon: "🌕" },
      { href: "/astrocarto", key: "nav.astrocarto", icon: "🗺️" },
    ],
  },
  {
    key: "grp.world", icon: "🌍", links: [
      { href: "/tarot", key: "nav.tarot", icon: "🃏" },
      { href: "/western", key: "nav.western", icon: "🏛" },
      { href: "/ptolemy", key: "nav.ptolemy", icon: "📖" },
      { href: "/american", key: "nav.american", icon: "🇺🇸" },
      { href: "/pakistan", key: "nav.pakistan", icon: "☪️" },
      { href: "/mayan", key: "nav.mayan", icon: "🗿" },
    ],
  },
];
const UPDATES: NavLink = { href: "/updates", key: "nav.updates", icon: "📣" };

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
  const [drop, setDrop] = useState<string | null>(null);
  useEffect(() => { setOpen(false); setDrop(null); }, [path]);
  return (
    <nav className="sticky top-0 z-50 border-b border-white/5 bg-[#07051a]/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-amber-200 to-amber-600 text-lg text-[#1b1236] shadow-lg shadow-amber-500/30">✶</span>
          <span className="font-display text-xl gold-text">Jyotisha</span>
        </Link>
        <div className="hidden items-center gap-1 lg:flex">
          {GROUPS.map((g) => {
            const active = g.links.some((l) => path.startsWith(l.href));
            return (
              <div key={g.key} className="relative" onMouseLeave={() => setDrop(null)}>
                <button type="button" onClick={() => setDrop(drop === g.key ? null : g.key)} onMouseEnter={() => setDrop(g.key)} aria-expanded={drop === g.key}
                  className={`rounded-full px-3 py-2 text-sm transition ${active ? "bg-amber-300/15 text-amber-200" : "text-muted hover:bg-white/5 hover:text-ink"}`}>
                  {g.icon} {t(g.key)} ▾
                </button>
                {drop === g.key && (
                  <div className="absolute left-0 top-full z-50 min-w-56 rounded-2xl border border-white/10 bg-[#0d0a2a]/95 p-2 shadow-2xl backdrop-blur-xl">
                    {g.links.map((l) => (
                      <Link key={l.href} href={l.href} className={`block rounded-lg px-3 py-2 text-sm ${path.startsWith(l.href) ? "bg-amber-300/15 text-amber-200" : "text-ink hover:bg-white/5"}`}>
                        {l.icon} {t(l.key)}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
          <Link href={UPDATES.href} className={`rounded-full px-3 py-2 text-sm ${path.startsWith(UPDATES.href) ? "bg-amber-300/15 text-amber-200" : "text-muted hover:bg-white/5 hover:text-ink"}`}>{UPDATES.icon} {t(UPDATES.key)}</Link>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden md:inline"><InstallApp compact /></span>
          <LangSwitch />
          <Link href="/admin" className={`hidden rounded-full border px-3 py-1.5 text-xs sm:inline-block ${path.startsWith("/admin") ? "border-amber-300 bg-amber-300/15 text-amber-200" : "border-white/15 text-muted hover:text-ink"}`}>
            🔐 Admin
          </Link>
          <button className="rounded-lg p-2 text-2xl text-amber-200 lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
            {open ? "✕" : "☰"}
          </button>
        </div>
      </div>
      {open && (
        <div className="max-h-[80vh] overflow-y-auto border-t border-white/5 px-4 pb-4 lg:hidden">
          {GROUPS.map((g) => (
            <div key={g.key} className="mt-3">
              <p className="px-3 text-xs font-semibold uppercase tracking-wider text-amber-200">{g.icon} {t(g.key)}</p>
              <div className="grid grid-cols-2">
                {g.links.map((l) => (
                  <Link key={l.href} href={l.href} className="block rounded-lg px-3 py-2.5 text-ink hover:bg-white/5">
                    {l.icon} {t(l.key)}
                  </Link>
                ))}
              </div>
            </div>
          ))}
          <Link href={UPDATES.href} className="mt-2 block rounded-lg px-3 py-3 text-ink hover:bg-white/5">{UPDATES.icon} {t(UPDATES.key)}</Link>
          <Link href="/admin" className="block rounded-lg px-3 py-3 text-ink hover:bg-white/5">🔐 Admin</Link>
          <div className="px-3 py-2"><InstallApp compact /></div>
        </div>
      )}
    </nav>
  );
}
