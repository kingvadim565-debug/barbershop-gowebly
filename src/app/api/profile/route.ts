import { body, fail, handleError, ok } from "@/lib/api";
import { isEmail, normalizePhone, requireUser, toPublic } from "@/lib/auth";
import { mutate } from "@/lib/db";

interface Payload {
  name?: string;
  email?: string;
  phone?: string;
}

export async function PATCH(req: Request) {
  try {
    const current = await requireUser();
    const { name, email, phone } = await body<Payload>(req);

    if (name !== undefined && name.trim().length < 2)
      return fail("Imię i nazwisko musi mieć min. 2 znaki.");
    if (email && !isEmail(email)) return fail("Podaj poprawny adres e-mail.");

    const updated = await mutate((db) => {
      const user = db.users.find((u) => u.id === current.id)!;
      if (name !== undefined) user.name = name.trim();
      if (email !== undefined) user.email = email ? email.trim().toLowerCase() : null;
      if (phone !== undefined) user.phone = phone ? normalizePhone(phone) : null;
      return user;
    });

    return ok({ user: toPublic(updated) });
  } catch (error) {
    return handleError(error);
  }
}
