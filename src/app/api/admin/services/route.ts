import { body, fail, handleError, ok } from "@/lib/api";
import { requireAdmin } from "@/lib/auth";
import { mutate, newId, readDB } from "@/lib/db";
import type { Service } from "@/lib/types";

export const dynamic = "force-dynamic";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=900&q=80&auto=format&fit=crop";

export async function GET() {
  try {
    await requireAdmin();
    const db = await readDB();
    return ok({ services: db.services });
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const input = await body<Partial<Service>>(req);
    if (!input.name?.trim()) return fail("Nazwa usługi jest wymagana.");
    if (!Number.isFinite(Number(input.price))) return fail("Podaj poprawną cenę.");

    const service = await mutate((db) => {
      const created: Service = {
        id: newId("srv"),
        name: input.name!.trim(),
        description: input.description?.trim() ?? "",
        price: Math.max(0, Math.round(Number(input.price))),
        duration: Math.max(15, Math.round(Number(input.duration ?? 30))),
        category: input.category ?? "wlosy",
        popular: Boolean(input.popular),
        image: input.image?.trim() || FALLBACK_IMAGE,
      };
      db.services.push(created);
      return created;
    });

    return ok({ service }, 201);
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(req: Request) {
  try {
    await requireAdmin();
    const input = await body<Partial<Service> & { id?: string }>(req);
    if (!input.id) return fail("Brak identyfikatora usługi.");

    const db = await readDB();
    if (!db.services.some((s) => s.id === input.id))
      return fail("Nie znaleziono usługi.", 404);

    const service = await mutate((d) => {
      const target = d.services.find((s) => s.id === input.id)!;
      if (input.name !== undefined) target.name = input.name.trim();
      if (input.description !== undefined) target.description = input.description.trim();
      if (input.price !== undefined) target.price = Math.max(0, Math.round(Number(input.price)));
      if (input.duration !== undefined)
        target.duration = Math.max(15, Math.round(Number(input.duration)));
      if (input.category !== undefined) target.category = input.category;
      if (input.popular !== undefined) target.popular = Boolean(input.popular);
      if (input.image !== undefined) target.image = input.image.trim() || FALLBACK_IMAGE;
      return target;
    });

    return ok({ service });
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: Request) {
  try {
    await requireAdmin();
    const id = new URL(req.url).searchParams.get("id");
    if (!id) return fail("Brak identyfikatora usługi.");

    const db = await readDB();
    const active = db.bookings.some(
      (b) => b.serviceId === id && (b.status === "pending" || b.status === "confirmed"),
    );
    if (active) return fail("Usługa ma aktywne rezerwacje – najpierw je rozlicz.", 409);

    const removed = await mutate((d) => {
      const idx = d.services.findIndex((s) => s.id === id);
      if (idx === -1) return false;
      d.services.splice(idx, 1);
      return true;
    });

    if (!removed) return fail("Nie znaleziono usługi.", 404);
    return ok({ ok: true });
  } catch (error) {
    return handleError(error);
  }
}
