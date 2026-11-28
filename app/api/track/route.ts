import { EVENTS, track, type StatEvent } from "@/lib/server/admin";

export async function POST(request: Request) {
  const { event } = await request.json().catch(() => ({}));
  if (!EVENTS.includes(event)) return Response.json({ error: "bad event" }, { status: 400 });
  try {
    await track(event as StatEvent);
  } catch {
    // stats are best-effort
  }
  return Response.json({ ok: true });
}
