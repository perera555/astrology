import { changePin, currentAdmin, toPublic, unauthorized, strongPin } from "@/lib/server/admin";
import { storeMode } from "@/lib/server/store";

export async function GET() {
  const admin = await currentAdmin();
  if (!admin) return unauthorized();
  return Response.json({ admin: toPublic(admin), storeMode });
}

/** Change own PIN */
export async function PATCH(request: Request) {
  const admin = await currentAdmin();
  if (!admin) return unauthorized();
  const { pin } = await request.json().catch(() => ({}));
  if (!strongPin(pin)) return Response.json({ error: "PIN must be 6–12 digits and not simple (like 111111 or 123456)" }, { status: 400 });
  try {
    await changePin(admin.id, pin);
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 400 });
  }
}
