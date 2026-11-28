import { randomUUID } from "crypto";
import { currentAdmin, getUpdates, saveUpdates, unauthorized, type AppUpdate } from "@/lib/server/admin";

const CATEGORIES: AppUpdate["category"][] = ["News", "Feature", "Astrology", "Offer", "Notice"];

function clean(body: Partial<AppUpdate>) {
  return {
    title: String(body.title ?? "").trim().slice(0, 140),
    body: String(body.body ?? "").trim().slice(0, 5000),
    category: CATEGORIES.includes(body.category as AppUpdate["category"]) ? (body.category as AppUpdate["category"]) : "News",
    published: Boolean(body.published),
    pinned: Boolean(body.pinned),
  };
}

export async function GET() {
  if (!(await currentAdmin())) return unauthorized();
  return Response.json({ updates: await getUpdates() });
}

export async function POST(request: Request) {
  const admin = await currentAdmin();
  if (!admin) return unauthorized();
  const data = clean(await request.json().catch(() => ({})));
  if (!data.title) return Response.json({ error: "Title is required" }, { status: 400 });
  const now = new Date().toISOString();
  const update: AppUpdate = { id: randomUUID(), ...data, createdAt: now, updatedAt: now, author: admin.name };
  await saveUpdates([update, ...(await getUpdates())]);
  return Response.json({ update });
}

export async function PUT(request: Request) {
  if (!(await currentAdmin())) return unauthorized();
  const body = await request.json().catch(() => ({}));
  const data = clean(body);
  if (!data.title) return Response.json({ error: "Title is required" }, { status: 400 });
  const list = await getUpdates();
  if (!list.some((u) => u.id === body.id)) return Response.json({ error: "Not found" }, { status: 404 });
  await saveUpdates(list.map((u) => (u.id === body.id ? { ...u, ...data, updatedAt: new Date().toISOString() } : u)));
  return Response.json({ ok: true });
}

export async function DELETE(request: Request) {
  if (!(await currentAdmin())) return unauthorized();
  const { id } = await request.json().catch(() => ({}));
  await saveUpdates((await getUpdates()).filter((u) => u.id !== id));
  return Response.json({ ok: true });
}
