"use client";
import { useCallback, useEffect, useState } from "react";

interface Admin { id: string; name: string; role: "owner" | "admin"; createdAt: string; createdBy: string; lastLogin?: string }
interface Update { id: string; title: string; body: string; category: string; published: boolean; pinned: boolean; createdAt: string; updatedAt: string; author: string }
interface Stats { daily: { date: string; counts: Record<string, number> }[]; total: Record<string, number>; updatesCount: number; publishedCount: number; adminsCount: number }

const api = async <T,>(url: string, method = "GET", body?: unknown): Promise<T> => {
  const r = await fetch(url, { method, headers: body ? { "Content-Type": "application/json" } : undefined, body: body ? JSON.stringify(body) : undefined });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d.error ?? "Request failed"), { status: r.status });
  return d as T;
};

function PinPad({ onLogin }: { onLogin: (a: Admin) => void }) {
  const [pin, setPin] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (p = pin) => {
    if (p.length < 4) return;
    setBusy(true);
    setErr("");
    try {
      const d = await api<{ admin: Admin }>("/api/admin/login", "POST", { pin: p });
      onLogin(d.admin);
    } catch (e) {
      setErr((e as Error).message);
      setPin("");
    } finally {
      setBusy(false);
    }
  };
  const press = (k: string) => {
    if (k === "⌫") return setPin(pin.slice(0, -1));
    if (k === "✓") return submit();
    if (pin.length < 12) setPin(pin + k);
  };
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === "Backspace") press("⌫");
      else if (e.key === "Enter") press("✓");
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  });
  return (
    <div className="mx-auto max-w-sm px-4 py-16">
      <div className="glass p-8 text-center">
        <p className="text-4xl">🔐</p>
        <h1 className="mt-2 font-display text-2xl gold-text">Admin Login</h1>
        <p className="text-sm text-muted">Enter your admin PIN</p>
        <div className="my-6 flex justify-center gap-3">
          {Array.from({ length: Math.max(4, pin.length) }, (_, i) => (
            <span key={i} className={`h-4 w-4 rounded-full border border-amber-300 ${i < pin.length ? "bg-amber-300" : ""}`} />
          ))}
        </div>
        <div className="grid grid-cols-3 gap-3">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "✓"].map((k) => (
            <button key={k} disabled={busy} onClick={() => press(k)} className={`h-14 rounded-2xl text-xl transition active:scale-95 ${k === "✓" ? "btn-gold" : "border border-white/10 bg-white/5 hover:bg-white/10"}`}>
              {k}
            </button>
          ))}
        </div>
        {err && <p className="mt-4 text-sm text-rose-300">{err}</p>}
      </div>
    </div>
  );
}

function Tile({ label, value, icon }: { label: string; value: number | string; icon: string }) {
  return (
    <div className="glass p-5">
      <p className="text-sm text-muted">{icon} {label}</p>
      <p className="mt-1 font-display text-4xl text-amber-100">{value}</p>
    </div>
  );
}

function DailyChart({ daily }: { daily: Stats["daily"] }) {
  const [hover, setHover] = useState<number | null>(null);
  const totals = daily.map((d) => Object.entries(d.counts).filter(([k]) => k !== "visit").reduce((a, [, v]) => a + v, 0));
  const max = Math.max(1, ...totals);
  const W = 720, H = 200, pad = 28, bw = (W - pad) / daily.length;
  return (
    <div className="glass relative p-5">
      <p className="font-display text-lg text-amber-100">Readings per day — last 30 days</p>
      <svg viewBox={`0 0 ${W} ${H + 24}`} className="mt-3 w-full" role="img" aria-label="Readings per day for the last 30 days">
        {[0, 0.5, 1].map((f) => (
          <g key={f}>
            <line x1={pad} x2={W} y1={H - f * (H - 10)} y2={H - f * (H - 10)} stroke="#a59fd0" strokeOpacity="0.15" />
            <text x={pad - 6} y={H - f * (H - 10) + 4} textAnchor="end" fontSize="10" fill="#a59fd0">{Math.round(max * f)}</text>
          </g>
        ))}
        {totals.map((v, i) => {
          const h = (v / max) * (H - 10);
          const x = pad + i * bw + 1;
          const w = Math.max(2, bw - 2);
          return (
            <g key={daily[i].date} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)}>
              <rect x={pad + i * bw} y={0} width={bw} height={H} fill="transparent" />
              {v > 0 && <path d={`M${x},${H} v${-Math.max(0, h - 4)} q0,-4 4,-4 h${w - 8} q4,0 4,4 v${Math.max(0, h - 4)} z`} fill={hover === i ? "#f5dc9b" : "#e9c46a"} />}
              {i % 5 === 0 && <text x={x + w / 2} y={H + 16} textAnchor="middle" fontSize="10" fill="#a59fd0">{daily[i].date.slice(5)}</text>}
            </g>
          );
        })}
      </svg>
      {hover !== null && (
        <div className="pointer-events-none absolute right-5 top-5 rounded-lg border border-white/10 bg-[#120d36] px-3 py-2 text-xs shadow-xl">
          <p className="font-semibold text-amber-100">{daily[hover].date}</p>
          {["horoscope", "nadi", "palm", "tarot", "visit"].map((k) => (
            <p key={k} className="text-ink">{k}: {daily[hover].counts[k] ?? 0}</p>
          ))}
        </div>
      )}
    </div>
  );
}

const EMPTY_UPDATE = { title: "", body: "", category: "News", published: true, pinned: false };

export default function AdminClient() {
  const [me, setMe] = useState<Admin | null>(null);
  const [checking, setChecking] = useState(true);
  const [storeMode, setStoreMode] = useState("");
  const [tab, setTab] = useState<"dash" | "updates" | "admins" | "settings">("dash");
  const [stats, setStats] = useState<Stats | null>(null);
  const [updates, setUpdates] = useState<Update[]>([]);
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [form, setForm] = useState<typeof EMPTY_UPDATE & { id?: string }>(EMPTY_UPDATE);
  const [newAdmin, setNewAdmin] = useState({ name: "", pin: "" });
  const [created, setCreated] = useState<{ name: string; pin: string } | null>(null);
  const [newPin, setNewPin] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const flash = (ok: boolean, text: string) => { setMsg({ ok, text }); setTimeout(() => setMsg(null), 4000); };
  const guard = useCallback(async <T,>(p: Promise<T>) => {
    try { return await p; } catch (e) {
      if ((e as { status?: number }).status === 401) setMe(null);
      flash(false, (e as Error).message);
      return null;
    }
  }, []);

  const load = useCallback(async () => {
    const [s, u, a] = await Promise.all([
      guard(api<Stats>("/api/admin/stats")),
      guard(api<{ updates: Update[] }>("/api/admin/updates")),
      guard(api<{ admins: Admin[] }>("/api/admin/admins")),
    ]);
    if (s) setStats(s);
    if (u) setUpdates(u.updates);
    if (a) setAdmins(a.admins);
  }, [guard]);

  useEffect(() => {
    api<{ admin: Admin; storeMode: string }>("/api/admin/me")
      .then((d) => { setMe(d.admin); setStoreMode(d.storeMode); })
      .catch(() => setMe(null))
      .finally(() => setChecking(false));
  }, []);
  useEffect(() => { if (me) load(); }, [me, load]);

  if (checking) return <p className="py-20 text-center text-muted">Loading…</p>;
  if (!me) return <PinPad onLogin={(a) => { setMe(a); api<{ storeMode: string }>("/api/admin/me").then((d) => setStoreMode(d.storeMode)).catch(() => {}); }} />;

  const saveUpdate = async () => {
    const r = await guard(api(form.id ? "/api/admin/updates" : "/api/admin/updates", form.id ? "PUT" : "POST", form));
    if (r) { flash(true, form.id ? "Update saved" : "Update published"); setForm(EMPTY_UPDATE); load(); }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl gold-text">Admin Dashboard</h1>
          <p className="text-sm text-muted">Signed in as <b className="text-ink">{me.name}</b> ({me.role})</p>
        </div>
        <button className="btn-ghost text-sm" onClick={async () => { await api("/api/admin/logout", "POST"); setMe(null); }}>Log out</button>
      </div>
      {storeMode === "file" && (
        <p className="mt-4 rounded-xl border border-amber-300/40 bg-amber-300/10 p-3 text-sm">
          ⚠️ Storage: local file mode. On Vercel, connect <b>Upstash for Redis</b> (Vercel → Storage → Marketplace) so admins, updates and stats are saved permanently.
        </p>
      )}
      {msg && <p className={`mt-4 rounded-xl p-3 text-sm ${msg.ok ? "bg-emerald-400/15 text-emerald-200" : "bg-rose-400/15 text-rose-200"}`}>{msg.text}</p>}

      <div className="mt-6 flex flex-wrap gap-2">
        {([["dash", "📊 Dashboard"], ["updates", "📣 App Updates"], ["admins", "👥 Admins"], ["settings", "⚙️ Settings"]] as const).map(([id, l]) => (
          <button key={id} onClick={() => setTab(id)} className={`rounded-full px-4 py-2 text-sm ${tab === id ? "bg-amber-300 text-[#1b1236] font-semibold" : "border border-white/15 text-muted hover:text-ink"}`}>{l}</button>
        ))}
      </div>

      {tab === "dash" && stats && (
        <div className="mt-6 space-y-6">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <Tile icon="👀" label="Visitors (total)" value={stats.total.visit ?? 0} />
            <Tile icon="🪐" label="Horoscopes" value={stats.total.horoscope ?? 0} />
            <Tile icon="📜" label="Nadi readings" value={stats.total.nadi ?? 0} />
            <Tile icon="🃏" label="Tarot readings" value={stats.total.tarot ?? 0} />
            <Tile icon="✋" label="Palm readings" value={stats.total.palm ?? 0} />
            <Tile icon="📣" label="Published updates" value={`${stats.publishedCount} / ${stats.updatesCount}`} />
            <Tile icon="👥" label="Admins" value={stats.adminsCount} />
            <Tile icon="📅" label="Readings today" value={Object.entries(stats.daily.at(-1)?.counts ?? {}).filter(([k]) => k !== "visit").reduce((a, [, v]) => a + v, 0)} />
          </div>
          <DailyChart daily={stats.daily} />
          <div className="glass overflow-x-auto p-5">
            <p className="font-display text-lg text-amber-100">Last 7 days</p>
            <table className="mt-3 w-full text-sm">
              <thead className="text-left text-xs uppercase text-muted"><tr>{["Date", "Visitors", "Horoscope", "Nadi", "Palm", "Tarot"].map((h) => <th key={h} className="py-2 pr-4">{h}</th>)}</tr></thead>
              <tbody>
                {stats.daily.slice(-7).reverse().map((d) => (
                  <tr key={d.date} className="border-t border-white/5">
                    <td className="py-2 pr-4">{d.date}</td>
                    {["visit", "horoscope", "nadi", "palm", "tarot"].map((k) => <td key={k} className="pr-4 tabular-nums">{d.counts[k] ?? 0}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "updates" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <div className="glass space-y-4 p-6">
            <p className="font-display text-xl text-amber-100">{form.id ? "Edit update" : "New app update"}</p>
            <div><label className="label">Title</label><input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="e.g. New Tarot spreads added!" /></div>
            <div><label className="label">Message</label><textarea className="input min-h-40" value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} placeholder="Write the announcement for users…" /></div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Category</label>
                <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {["News", "Feature", "Astrology", "Offer", "Notice"].map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="flex flex-col justify-end gap-2 text-sm">
                <label className="flex items-center gap-2"><input type="checkbox" className="accent-amber-300" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} /> Published (visible to users)</label>
                <label className="flex items-center gap-2"><input type="checkbox" className="accent-amber-300" checked={form.pinned} onChange={(e) => setForm({ ...form, pinned: e.target.checked })} /> 📌 Pin to top</label>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="btn-gold" onClick={saveUpdate} disabled={!form.title.trim()}>{form.id ? "Save changes" : "Publish update"}</button>
              {form.id && <button className="btn-ghost" onClick={() => setForm(EMPTY_UPDATE)}>Cancel</button>}
            </div>
          </div>
          <div className="space-y-3">
            {updates.length === 0 && <p className="glass p-6 text-center text-muted">No updates yet.</p>}
            {updates.map((u) => (
              <div key={u.id} className="glass p-5">
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-white/10 px-2 py-0.5">{u.category}</span>
                  <span className={u.published ? "text-emerald-300" : "text-muted"}>{u.published ? "● Published" : "○ Draft"}</span>
                  {u.pinned && <span>📌</span>}
                  <span className="text-muted">by {u.author} · {new Date(u.createdAt).toLocaleDateString()}</span>
                </div>
                <p className="mt-2 font-semibold text-amber-100">{u.title}</p>
                <p className="mt-1 line-clamp-3 text-sm text-muted">{u.body}</p>
                <div className="mt-3 flex gap-2 text-sm">
                  <button className="btn-ghost px-3! py-1!" onClick={() => setForm({ id: u.id, title: u.title, body: u.body, category: u.category, published: u.published, pinned: u.pinned })}>Edit</button>
                  <button className="btn-ghost px-3! py-1!" onClick={async () => { await guard(api("/api/admin/updates", "PUT", { ...u, published: !u.published })); load(); }}>{u.published ? "Unpublish" : "Publish"}</button>
                  <button className="rounded-full px-3 py-1 text-rose-300 hover:bg-rose-400/10" onClick={async () => { if (confirm("Delete this update?")) { await guard(api("/api/admin/updates", "DELETE", { id: u.id })); load(); } }}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "admins" && (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
          <div className="glass space-y-4 p-6">
            <p className="font-display text-xl text-amber-100">Add a new admin</p>
            <div><label className="label">Name</label><input className="input" value={newAdmin.name} onChange={(e) => setNewAdmin({ ...newAdmin, name: e.target.value })} placeholder="e.g. Nimal" /></div>
            <div>
              <label className="label">PIN for the new admin (6–12 digits, not simple like 123456, must be unique)</label>
              <div className="flex gap-2">
                <input className="input font-display text-2xl tracking-[0.5em]" inputMode="numeric" maxLength={12} value={newAdmin.pin} onChange={(e) => setNewAdmin({ ...newAdmin, pin: e.target.value.replace(/\D/g, "") })} placeholder="000000" />
                <button type="button" className="btn-ghost shrink-0 text-sm" onClick={() => {
                  const r = new Uint32Array(1);
                  crypto.getRandomValues(r);
                  setNewAdmin({ ...newAdmin, pin: String(1000 + (r[0] % 9000)) });
                }}>🎲 Generate</button>
              </div>
              <p className="mt-1 text-xs text-muted">The PIN is shown so you can give it to the new admin. Use a different PIN for each admin.</p>
            </div>
            <button className="btn-gold" disabled={!newAdmin.name.trim() || newAdmin.pin.length < 6} onClick={async () => {
              const r = await guard(api("/api/admin/admins", "POST", newAdmin));
              if (r) { setCreated({ ...newAdmin }); flash(true, `Admin ${newAdmin.name} added`); setNewAdmin({ name: "", pin: "" }); load(); }
            }}>Add admin</button>
            {created && (
              <div className="rounded-2xl border border-emerald-400/50 bg-emerald-400/10 p-4">
                <p className="text-sm text-emerald-200">✓ New admin created — give these login details to them:</p>
                <p className="mt-2 text-sm">Name: <b>{created.name}</b></p>
                <p className="text-sm">PIN: <b className="font-display text-2xl tracking-[0.3em] text-amber-200">{created.pin}</b></p>
                <p className="mt-2 text-xs text-muted">Login page: {typeof window !== "undefined" ? `${window.location.origin}/admin` : "/admin"}. For security the PIN is stored encrypted and will not be shown again after you close this.</p>
                <button className="mt-2 text-xs underline" onClick={() => setCreated(null)}>Close</button>
              </div>
            )}
          </div>
          <div className="glass overflow-x-auto p-5">
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase text-muted"><tr>{["Name", "Role", "Added by", "Last login", ""].map((h) => <th key={h} className="py-2 pr-4">{h}</th>)}</tr></thead>
              <tbody>
                {admins.map((a) => (
                  <tr key={a.id} className="border-t border-white/5">
                    <td className="py-3 pr-4 font-semibold">{a.name}{a.id === me.id && " (you)"}</td>
                    <td className="pr-4">{a.role === "owner" ? "👑 Owner" : "Admin"}</td>
                    <td className="pr-4 text-muted">{a.createdBy}</td>
                    <td className="pr-4 text-muted">{a.lastLogin ? new Date(a.lastLogin).toLocaleString() : "—"}</td>
                    <td>{a.role !== "owner" && a.id !== me.id && (
                      <button className="text-rose-300 hover:underline" onClick={async () => { if (confirm(`Remove ${a.name}?`)) { await guard(api("/api/admin/admins", "DELETE", { id: a.id })); load(); } }}>Remove</button>
                    )}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "settings" && (
        <div className="mt-6 max-w-md glass space-y-4 p-6">
          <p className="font-display text-xl text-amber-100">Change my PIN</p>
          <input className="input tracking-[0.5em]" inputMode="numeric" maxLength={12} value={newPin} onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ""))} placeholder="New PIN" />
          <button className="btn-gold" disabled={newPin.length < 4} onClick={async () => {
            const r = await guard(api("/api/admin/me", "PATCH", { pin: newPin }));
            if (r) { flash(true, "PIN changed"); setNewPin(""); }
          }}>Save new PIN</button>
          <p className="text-xs text-muted">Storage mode: <b>{storeMode}</b></p>
        </div>
      )}
    </div>
  );
}
