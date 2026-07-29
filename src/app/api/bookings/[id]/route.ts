import { body, fail, handleError, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { isSlotFree, withRelations } from "@/lib/bookings";
import { mutate, readDB } from "@/lib/db";
import { isPast, todayISO } from "@/lib/utils";

interface PatchPayload {
  action?: "cancel" | "reschedule" | "rate";
  date?: string;
  time?: string;
  rating?: number;
  notes?: string;
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const user = await requireUser();
    const { id } = await ctx.params;
    const payload = await body<PatchPayload>(req);

    const db = await readDB();
    const booking = db.bookings.find((b) => b.id === id);
    if (!booking) return fail("Nie znaleziono wizyty.", 404);
    if (booking.userId !== user.id && user.role !== "admin")
      return fail("Brak uprawnień.", 403);

    if (payload.action === "cancel") {
      if (booking.status === "completed") return fail("Wizyta została już zrealizowana.");
      if (booking.status === "cancelled") return fail("Wizyta jest już odwołana.");
      const updated = await mutate((d) => {
        const b = d.bookings.find((x) => x.id === id)!;
        b.status = "cancelled";
        return b;
      });
      const [rel] = await withRelations([updated]);
      return ok({ booking: rel });
    }

    if (payload.action === "reschedule") {
      const { date, time } = payload;
      if (!date || !time) return fail("Podaj nową datę i godzinę.");
      if (date < todayISO()) return fail("Nie można przenieść wizyty w przeszłość.");
      if (!(await isSlotFree(booking.barberId, date, time, booking.duration, booking.id)))
        return fail("Ten termin jest zajęty.", 409);

      const updated = await mutate((d) => {
        const b = d.bookings.find((x) => x.id === id)!;
        b.date = date;
        b.time = time;
        b.status = "pending";
        return b;
      });
      const [rel] = await withRelations([updated]);
      return ok({ booking: rel });
    }

    if (payload.action === "rate") {
      const rating = Number(payload.rating);
      if (!Number.isInteger(rating) || rating < 1 || rating > 5)
        return fail("Ocena musi być liczbą od 1 do 5.");
      if (!isPast(booking.date, booking.time))
        return fail("Ocenisz wizytę dopiero po jej zakończeniu.");

      const updated = await mutate((d) => {
        const b = d.bookings.find((x) => x.id === id)!;
        b.rating = rating;
        if (b.status !== "cancelled") b.status = "completed";
        return b;
      });
      const [rel] = await withRelations([updated]);
      return ok({ booking: rel });
    }

    return fail("Nieznana operacja.");
  } catch (error) {
    return handleError(error);
  }
}
