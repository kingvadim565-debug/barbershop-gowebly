import { handleError, ok } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return ok({ user: await getCurrentUser() });
  } catch (error) {
    return handleError(error);
  }
}
