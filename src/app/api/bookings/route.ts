import { body, fail, handleError, ok } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { isSlotFree, sortByDateTime, withRelations } from "@/lib/bookings";
import { mutate, newId, readDB } from "@/lib/db";
import type { Booking } from "@/lib/types";
import { todayISO, weekdayOf } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await requireUser();
    const db = await readDB();
    const mine = db.bookings
      .filter((b) => b.userId === user.id)
      .sort((a, b) => sortByDateTime(a, b, -1));
    return ok({ bookings: await withRelations(mine) });
  } catch (error) {
    return handleError(error);
  }
}

interface CreatePayload {
  barberId?: string;
  serviceId?: string;
  date?: string;
  time?: string;
  notes?: string;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const payload = await body<CreatePayload>(req);
    const { barberId, serviceId, date, time } = payload;

    if (!barberId || !serviceId || !date || !time)
      return fail("Uzupełnij usługę, barbera, datę i godzinę.");

    const db = await readDB();
    const service = db.services.find((s) => s.id === serviceId);
    const barber = db.barbers.find((b) => b.id === barberId);
    if (!service) return fail("Nie znaleziono usługi.", 404);
    if (!barber || !barber.active) return fail("Nie znaleziono barbera.", 404);

    if (date < todayISO()) return fail("Nie można rezerwować terminu w przeszłości.");
    if (!barber.workdays.includes(weekdayOf(date)))
      return fail(`${barber.name} nie pracuje tego dnia.`);
    if (!(await isSlotFree(barberId, date, time, service.duration)))
      return fail("Ten termin został właśnie zajęty. Wybierz inny.", 409);

    const booking = await mutate((d) => {
      const created: Booking = {
        id: newId("bkg"),
        code: `GW-${String(1000 + d.bookings.length + 1)}`,
        userId: user.id,
        barberId,
        serviceId,
        date,
        time,
        status: "pending",
        price: service.price,
        duration: service.duration,
        notes: payload.notes?.slice(0, 500) ?? "",
        customerName: payload.customerName?.trim() || user.name,
        customerPhone: payload.customerPhone?.trim() || user.phone || "",
        customerEmail: payload.customerEmail?.trim() || user.email || "",
        rating: null,
        createdAt: new Date().toISOString(),
      };
      d.bookings.push(created);
      return created;
    });

    const [withRel] = await withRelations([booking]);
    return ok({ booking: withRel }, 201);
  } catch (error) {
    return handleError(error);
  }
}
