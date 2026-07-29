import { body, fail, handleError, ok } from "@/lib/api";
import { createUser, normalizePhone, setSessionCookie, toPublic } from "@/lib/auth";
import { mutate, readDB } from "@/lib/db";

interface Payload {
  phone?: string;
  code?: string;
  name?: string;
}

export async function POST(req: Request) {
  try {
    const { phone, code, name } = await body<Payload>(req);
    const normalized = normalizePhone(phone ?? "");
    if (!normalized || !code) return fail("Podaj numer i kod weryfikacyjny.");

    const valid = await mutate((db) => {
      const now = Date.now();
      const idx = db.otps.findIndex(
        (o) => o.phone === normalized && o.code === code.trim() && o.expiresAt > now,
      );
      if (idx === -1) return false;
      db.otps.splice(idx, 1);
      return true;
    });

    if (!valid) return fail("Kod jest nieprawidłowy lub wygasł.", 401);

    const db = await readDB();
    const existing = db.users.find((u) => u.phone && normalizePhone(u.phone) === normalized);

    const user =
      existing ??
      (await createUser({
        name: name?.trim() || `Klient ${normalized.slice(-4)}`,
        phone: normalized,
        provider: "phone",
      }));

    await setSessionCookie(user);
    return ok({ user: toPublic(user) });
  } catch (error) {
    return handleError(error);
  }
}
