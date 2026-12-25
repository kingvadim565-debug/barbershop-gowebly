import { body, fail, handleError, ok } from "@/lib/api";
import { requireAdmin, toAdminView } from "@/lib/auth";
import { mutate, readDB } from "@/lib/db";
import type { Role } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await requireAdmin();
    const db = await readDB();
    const users = db.users.map((u) => {
      const bookings = db.bookings.filter((b) => b.userId === u.id);
      const spent = bookings
        .filter((b) => b.status === "completed")
        .reduce((sum, b) => sum + b.price, 0);
      return { ...toAdminView(u), bookingsCount: bookings.length, spent };
    });
    return ok({ users });
  } catch (error) {
    return handleError(error);
  }
}

export async function PATCH(req: Request) {
  try {
    const admin = await requireAdmin();
    const { id, role } = await body<{ id?: string; role?: Role }>(req);
    if (!id || (role !== "admin" && role !== "user")) return fail("Nieprawidłowe dane.");
    if (id === admin.id) return fail("Nie możesz zmienić własnej roli.", 409);

    const db = await readDB();
    if (!db.users.some((u) => u.id === id)) return fail("Nie znaleziono użytkownika.", 404);

    const updated = await mutate((d) => {
      const user = d.users.find((u) => u.id === id)!;
      user.role = role;
      return user;
    });

    return ok({ user: toAdminView(updated) });
  } catch (error) {
    return handleError(error);
  }
}
