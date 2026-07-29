import { body, fail, handleError, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { mutate, newId, readDB } from "@/lib/db";
import type { Barber } from "@/lib/types";

export const dynamic = "force-dynamic";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1503104834685-7205e8607eb9?w=900&q=80&auto=format&fit=crop";

export async function GET() {
  try {
    await requireAdmin();
    const db = await readDB();
    return ok({ barbers: db.barbers });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const input = await body<Partial<Barber>>(req);
    if (!input.name?.trim()) return fail("Imię i nazwisko jest wymagane.");

    const barber = await mutate((db) => {
      const created: Barber = {
        id: newId("brb"),
        name: input.name!.trim(),
        role: input.role?.trim() || "Barber",
        bio: input.bio?.trim() ?? "",
        image: input.image?.trim() || FALLBACK_IMAGE,
        specialties: input.specialties?.length ? input.specialties : ["Strzyżenie"],
        rating: 5,
        reviews: 0,
        experience: Math.max(0, Number(input.experience ?? 1)),
        instagram: input.instagram?.trim() ?? "",
        workdays: input.workdays?.length ? input.workdays : [1, 2, 3, 4, 5],
        hours: input.hours ?? { start: "10:00", end: "18:00" },
        active: input.active ?? true,
      };
      db.barbers.push(created);
      return created;
    });

    return ok({ barber }, 201);
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(req: Request) {
  try {
    await requireAdmin();
    const input = await body<Partial<Barber> & { id?: string }>(req);
    if (!input.id) return fail("Brak identyfikatora barbera.");

    const db = await readDB();
    if (!db.barbers.some((b) => b.id === input.id))
      return fail("Nie znaleziono barbera.", 404);

    const barber = await mutate((d) => {
      const target = d.barbers.find((b) => b.id === input.id)!;
      if (input.name !== undefined) target.name = input.name.trim();
      if (input.role !== undefined) target.role = input.role.trim();
      if (input.bio !== undefined) target.bio = input.bio.trim();
      if (input.image !== undefined) target.image = input.image.trim() || FALLBACK_IMAGE;
      if (input.specialties !== undefined) target.specialties = input.specialties;
      if (input.experience !== undefined) target.experience = Number(input.experience);
      if (input.instagram !== undefined) target.instagram = input.instagram.trim();
      if (input.workdays !== undefined) target.workdays = input.workdays;
      if (input.hours !== undefined) target.hours = input.hours;
      if (input.active !== undefined) target.active = Boolean(input.active);
      return target;
    });

    return ok({ barber });
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: Request) {
  try {
    await requireAdmin();
    const id = new URL(req.url).searchParams.get("id");
    if (!id) return fail("Brak identyfikatora barbera.");

    const db = await readDB();
    const active = db.bookings.some(
      (b) => b.barberId === id && (b.status === "pending" || b.status === "confirmed"),
    );
    if (active) return fail("Barber ma zaplanowane wizyty – najpierw je przenieś.", 409);

    const removed = await mutate((d) => {
      const idx = d.barbers.findIndex((b) => b.id === id);
      if (idx === -1) return false;
      d.barbers.splice(idx, 1);
      return true;
    });

    if (!removed) return fail("Nie znaleziono barbera.", 404);
    return ok({ ok: true });
  } catch (error) {
    return handleError(error);
  }
}
