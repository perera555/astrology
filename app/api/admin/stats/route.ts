import { currentAdmin, getAdmins, getStats, getUpdates, unauthorized } from "@/lib/server/admin";

export async function GET() {
  if (!(await currentAdmin())) return unauthorized();
  const [stats, updates, admins] = await Promise.all([getStats(30), getUpdates(), getAdmins()]);
  return Response.json({
    ...stats,
    updatesCount: updates.length,
    publishedCount: updates.filter((u) => u.published).length,
    adminsCount: admins.length,
  });
}
