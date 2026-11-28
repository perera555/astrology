import { connection } from "next/server";
import { getUpdates } from "@/lib/server/admin";

/** Public: published app updates for the users' Updates page. */
export async function GET() {
  await connection();
  const updates = (await getUpdates())
    .filter((u) => u.published)
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.createdAt.localeCompare(a.createdAt))
    .map(({ id, title, body, category, pinned, createdAt }) => ({ id, title, body, category, pinned, createdAt }));
  return Response.json({ updates });
}
