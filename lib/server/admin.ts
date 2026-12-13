import "server-only";
import { createHmac, randomBytes, randomUUID, scryptSync, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { getJSON, hgetall, hincr, setJSON, expire } from "./store";

export interface Admin {
  id: string;
  name: string;
  role: "owner" | "admin";
  salt: string;
  pinHash: string;
  createdAt: string;
  createdBy: string;
  lastLogin?: string;
}
export type PublicAdmin = Omit<Admin, "salt" | "pinHash">;

export interface AppUpdate {
  id: string;
  title: string;
  body: string;
  category: "News" | "Feature" | "Astrology" | "Offer" | "Notice";
  published: boolean;
  pinned: boolean;
  createdAt: string;
  updatedAt: string;
  author: string;
}

const COOKIE = "astro_admin";
let cachedSecret: string | null = process.env.ADMIN_SESSION_SECRET || null;
/** Session-signing secret: env var, or a random secret generated once and kept in the store. */
async function secret() {
  if (cachedSecret) return cachedSecret;
  let s = await getJSON<string | null>("session-secret", null);
  if (!s) {
    s = randomBytes(32).toString("hex");
    await setJSON("session-secret", s);
  }
  cachedSecret = s;
  return s;
}
// The first (owner) PIN must come from the ADMIN_PIN environment variable in production.
// Only local development falls back to a temporary development PIN.
const DEFAULT_PIN = process.env.ADMIN_PIN || (process.env.NODE_ENV === "production" ? null : "4582");
export const ownerPinConfigured = () => DEFAULT_PIN !== null;

const hashPin = (pin: string, salt: string) => scryptSync(pin, salt, 32).toString("hex");
export const toPublic = ({ salt: _s, pinHash: _h, ...rest }: Admin): PublicAdmin => rest;

export async function getAdmins(): Promise<Admin[]> {
  let admins = await getJSON<Admin[]>("admins", []);
  if (admins.length === 0) {
    if (!DEFAULT_PIN) return []; // production without ADMIN_PIN: nobody can log in until it is set
    const salt = randomBytes(16).toString("hex");
    admins = [
      { id: randomUUID(), name: "Main Admin", role: "owner", salt, pinHash: hashPin(DEFAULT_PIN, salt), createdAt: new Date().toISOString(), createdBy: "system" },
    ];
    await setJSON("admins", admins);
  }
  return admins;
}

function pinMatches(a: Admin, pin: string) {
  const h = Buffer.from(hashPin(pin, a.salt), "hex");
  const s = Buffer.from(a.pinHash, "hex");
  return h.length === s.length && timingSafeEqual(h, s);
}

/** PIN accepted at login (existing PINs may be 4 digits). */
export function validPin(pin: unknown): pin is string {
  return typeof pin === "string" && /^\d{4,12}$/.test(pin);
}
/** PIN required when creating or changing a PIN: at least 6 digits, not trivial. */
export function strongPin(pin: unknown): pin is string {
  if (typeof pin !== "string" || !/^\d{6,12}$/.test(pin)) return false;
  if (/^(\d)\1+$/.test(pin)) return false; // 111111
  const asc = "0123456789012", desc = "9876543210987";
  return !asc.includes(pin) && !desc.includes(pin); // 123456, 987654
}

export async function createAdmin(name: string, pin: string, createdBy: string) {
  const admins = await getAdmins();
  if (admins.some((a) => pinMatches(a, pin))) throw new Error("That PIN is already used by another admin. Choose a different PIN.");
  const salt = randomBytes(16).toString("hex");
  const admin: Admin = { id: randomUUID(), name: name.trim().slice(0, 60), role: "admin", salt, pinHash: hashPin(pin, salt), createdAt: new Date().toISOString(), createdBy };
  await setJSON("admins", [...admins, admin]);
  return admin;
}

export async function changePin(id: string, pin: string) {
  const admins = await getAdmins();
  if (admins.some((a) => a.id !== id && pinMatches(a, pin))) throw new Error("That PIN is already used by another admin.");
  const salt = randomBytes(16).toString("hex");
  await setJSON("admins", admins.map((a) => (a.id === id ? { ...a, salt, pinHash: hashPin(pin, salt) } : a)));
}

export async function deleteAdmin(id: string, actor: Admin) {
  const admins = await getAdmins();
  const target = admins.find((a) => a.id === id);
  if (!target) throw new Error("Admin not found");
  if (target.id === actor.id) throw new Error("You cannot remove yourself.");
  if (target.role === "owner") throw new Error("The main (owner) admin cannot be removed.");
  await setJSON("admins", admins.filter((a) => a.id !== id));
}

// ---- Login rate limiting ----
async function tooManyAttempts(ip: string) {
  const key = `login-fail:${ip}:${Math.floor(Date.now() / 900000)}`;
  const h = await hgetall(key);
  return (h.count ?? 0) >= 8;
}
async function recordFail(ip: string) {
  const key = `login-fail:${ip}:${Math.floor(Date.now() / 900000)}`;
  await hincr(key, "count");
  await expire(key, 1800);
}

export async function login(pin: string, ip: string): Promise<Admin | "locked" | null> {
  if (await tooManyAttempts(ip)) return "locked";
  const admins = await getAdmins();
  const admin = admins.find((a) => pinMatches(a, pin));
  if (!admin) {
    await recordFail(ip);
    return null;
  }
  await setJSON("admins", admins.map((a) => (a.id === admin.id ? { ...a, lastLogin: new Date().toISOString() } : a)));
  const exp = Date.now() + 1000 * 60 * 60 * 12; // 12 hours
  const payload = Buffer.from(JSON.stringify({ id: admin.id, exp })).toString("base64url");
  const sig = createHmac("sha256", await secret()).update(payload).digest("base64url");
  (await cookies()).set(COOKIE, `${payload}.${sig}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return admin;
}

export async function logout() {
  (await cookies()).delete(COOKIE);
}

export async function currentAdmin(): Promise<Admin | null> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  const [payload, sig] = raw.split(".");
  if (!payload || !sig) return null;
  const expected = createHmac("sha256", await secret()).update(payload).digest("base64url");
  if (sig.length !== expected.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  try {
    const { id, exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
    if (Date.now() > exp) return null;
    return (await getAdmins()).find((a) => a.id === id) ?? null;
  } catch {
    return null;
  }
}

export const unauthorized = () => Response.json({ error: "Not logged in" }, { status: 401 });

// ---- App updates ----
export const getUpdates = () => getJSON<AppUpdate[]>("updates", []);
export const saveUpdates = (u: AppUpdate[]) => setJSON("updates", u);

// ---- Stats ----
export const EVENTS = ["visit", "horoscope", "nadi", "palm", "tarot"] as const;
export type StatEvent = (typeof EVENTS)[number];
const day = (d = new Date()) => d.toISOString().slice(0, 10);

export async function track(event: StatEvent) {
  await Promise.all([hincr(`stats:${day()}`, event), hincr("stats:total", event)]);
}

export async function getStats(days = 30) {
  const list: { date: string; counts: Record<string, number> }[] = [];
  const now = Date.now();
  const dates = Array.from({ length: days }, (_, i) => day(new Date(now - (days - 1 - i) * 86400000)));
  const results = await Promise.all(dates.map((d) => hgetall(`stats:${d}`)));
  dates.forEach((d, i) => list.push({ date: d, counts: results[i] }));
  const total = await hgetall("stats:total");
  return { daily: list, total };
}
