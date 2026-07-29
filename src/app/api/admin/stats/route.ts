import { handleError, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { computeStats } from "@/lib/stats";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdmin();
    return ok(await computeStats());
  } catch (error) {
    return handleError(error);
  }
}
