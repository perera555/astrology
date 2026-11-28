import "server-only";
import { promises as fs } from "fs";
import path from "path";

/**
 * Tiny key-value store.
 * - Production (Vercel): Upstash Redis via REST — set KV_REST_API_URL + KV_REST_API_TOKEN
 *   (added automatically when you connect "Upstash for Redis" in the Vercel Marketplace)
 *   or UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN.
 * - Local development: a JSON file in .data/store.json.
 */
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const PREFIX = "astro:";

export const storeMode: "redis" | "file" = URL_ && TOKEN ? "redis" : "file";

async function redis<T = unknown>(command: (string | number)[]): Promise<T> {
  const res = await fetch(URL_!, {
    method: "POST",
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(command),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Redis error ${res.status}`);
  const json = (await res.json()) as { result: T; error?: string };
  if (json.error) throw new Error(json.error);
  return json.result;
}

const FILE = path.join(process.cwd(), ".data", "store.json");
let memory: Record<string, unknown> | null = null;

async function readFile(): Promise<Record<string, unknown>> {
  if (memory) return memory;
  try {
    memory = JSON.parse(await fs.readFile(FILE, "utf8"));
  } catch {
    memory = {};
  }
  return memory!;
}
async function writeFile() {
  try {
    await fs.mkdir(path.dirname(FILE), { recursive: true });
    await fs.writeFile(FILE, JSON.stringify(memory, null, 2));
  } catch {
    // read-only filesystem (e.g. serverless without Redis) — keep in memory only
  }
}

export async function getJSON<T>(key: string, fallback: T): Promise<T> {
  if (storeMode === "redis") {
    const v = await redis<string | null>(["GET", PREFIX + key]);
    return v ? (JSON.parse(v) as T) : fallback;
  }
  const db = await readFile();
  return (db[key] as T) ?? fallback;
}

export async function setJSON<T>(key: string, value: T): Promise<void> {
  if (storeMode === "redis") {
    await redis(["SET", PREFIX + key, JSON.stringify(value)]);
    return;
  }
  const db = await readFile();
  db[key] = value;
  await writeFile();
}

export async function hincr(key: string, field: string, by = 1): Promise<void> {
  if (storeMode === "redis") {
    await redis(["HINCRBY", PREFIX + key, field, by]);
    return;
  }
  const db = await readFile();
  const h = ((db[key] as Record<string, number>) ??= {});
  h[field] = (h[field] ?? 0) + by;
  await writeFile();
}

export async function hgetall(key: string): Promise<Record<string, number>> {
  if (storeMode === "redis") {
    const arr = await redis<string[]>(["HGETALL", PREFIX + key]);
    const out: Record<string, number> = {};
    for (let i = 0; i < (arr?.length ?? 0); i += 2) out[arr[i]] = Number(arr[i + 1]);
    return out;
  }
  const db = await readFile();
  return { ...((db[key] as Record<string, number>) ?? {}) };
}

export async function expire(key: string, seconds: number) {
  if (storeMode === "redis") await redis(["EXPIRE", PREFIX + key, seconds]);
}
