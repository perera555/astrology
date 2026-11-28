import { appIcon } from "@/lib/appIcon";

export async function GET(_req: Request, ctx: { params: Promise<{ size: string }> }) {
  const { size } = await ctx.params;
  const n = Math.min(1024, Math.max(32, Number(size) || 192));
  return appIcon(n);
}
