import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-white/5 py-10 text-sm text-muted">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 md:grid-cols-3">
        <div>
          <p className="font-display text-lg gold-text">Jyotisha</p>
          <p className="mt-2 max-w-xs">Sri Lankan & Vedic astrology, Nadi, palmistry and tarot — calculated with the sidereal (Lahiri) zodiac.</p>
        </div>
        <div className="flex flex-col gap-2">
          <Link href="/horoscope" className="hover:text-ink">Create Horoscope (හඳහන)</Link>
          <Link href="/nadi" className="hover:text-ink">Nadi Reading</Link>
          <Link href="/palm" className="hover:text-ink">Palm Reading</Link>
          <Link href="/tarot" className="hover:text-ink">Tarot Reading</Link>
          <Link href="/updates" className="hover:text-ink">App Updates</Link>
        </div>
        <div>
          <p>Readings are for guidance and spiritual reflection. Important life, medical or financial decisions should be made with qualified professionals.</p>
          <Link href="/admin" className="mt-3 inline-block text-xs opacity-50 hover:opacity-100">Admin</Link>
        </div>
      </div>
    </footer>
  );
}
