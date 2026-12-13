import { createAdmin, currentAdmin, deleteAdmin, getAdmins, toPublic, unauthorized, strongPin } from "@/lib/server/admin";

export async function GET() {
  const admin = await currentAdmin();
  if (!admin) return unauthorized();
  return Response.json({ admins: (await getAdmins()).map(toPublic) });
}

export async function POST(request: Request) {
  const admin = await currentAdmin();
  if (!admin) return unauthorized();
  const { name, pin } = await request.json().catch(() => ({}));
  if (typeof name !== "string" || !name.trim()) return Response.json({ error: "Name is required" }, { status: 400 });
  if (!strongPin(pin)) return Response.json({ error: "PIN must be 6–12 digits and not simple (like 111111 or 123456)" }, { status: 400 });
  try {
    const created = await createAdmin(name, pin, admin.name);
    return Response.json({ admin: toPublic(created) });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const admin = await currentAdmin();
  if (!admin) return unauthorized();
  const { id } = await request.json().catch(() => ({}));
  try {
    await deleteAdmin(String(id), admin);
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 400 });
  }
}
