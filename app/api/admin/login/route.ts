import { login, toPublic, validPin } from "@/lib/server/admin";

export async function POST(request: Request) {
  const { pin } = await request.json().catch(() => ({}));
  if (!validPin(pin)) return Response.json({ error: "Enter your 4–12 digit PIN" }, { status: 400 });
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const result = await login(pin, ip);
  if (result === "locked") return Response.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
  if (!result) return Response.json({ error: "Incorrect PIN" }, { status: 401 });
  return Response.json({ admin: toPublic(result) });
}
