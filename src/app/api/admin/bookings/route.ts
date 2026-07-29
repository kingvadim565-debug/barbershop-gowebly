import { body, fail, handleError, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { sortByDateTime, withRelations } from "@/lib/bookings";
import { mutate, readDB } from "@/lib/db";
import type { BookingStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

const STATUSES: BookingStatus[] = ["pending", "confirmed", "completed", "cancelled"];

export async function GET() {
  try {
    await requireAdmin();
    const db = await readDB();
    const sorted = [...db.bookings].sort((a, b) => sortByDateTime(a, b, -1));
    return ok({ bookings: await withRelations(sorted) });
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(req: Request) {
  try {
    await requireAdmin();
    const { id, status } = await body<{ id?: string; status?: BookingStatus }>(req);
    if (!id || !status || !STATUSES.includes(status)) return fail("Nieprawidłowe dane.");

    const db = await readDB();
    if (!db.bookings.some((b) => b.id === id)) return fail("Nie znaleziono wizyty.", 404);

    const updated = await mutate((d) => {
      const booking = d.bookings.find((b) => b.id === id)!;
      booking.status = status;
      return booking;
    });

    const [rel] = await withRelations([updated]);
    return ok({ booking: rel });
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: Request) {
  try {
    await requireAdmin();
    const id = new URL(req.url).searchParams.get("id");
    if (!id) return fail("Brak identyfikatora wizyty.");

    const removed = await mutate((d) => {
      const idx = d.bookings.findIndex((b) => b.id === id);
      if (idx === -1) return false;
      d.bookings.splice(idx, 1);
      return true;
    });

    if (!removed) return fail("Nie znaleziono wizyty.", 404);
    return ok({ ok: true });
  } catch (error) {
    return handleError(error);
  }
}
