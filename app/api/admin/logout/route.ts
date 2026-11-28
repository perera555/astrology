import { logout } from "@/lib/server/admin";

export async function POST() {
  await logout();
  return Response.json({ ok: true });
}
