import { fail, handleError, ok } from "@/lib/api";
import { getAvailability } from "@/lib/bookings";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const params = new URL(req.url).searchParams;
    const barberId = params.get("barberId");
    const date = params.get("date");
    const duration = Number(params.get("duration") ?? 45);

    if (!barberId || !date) return fail("Wybierz barbera i datę.");

    return ok({ slots: await getAvailability(barberId, date, duration) });
  } catch (error) {
    return handleError(error);
  }
}
