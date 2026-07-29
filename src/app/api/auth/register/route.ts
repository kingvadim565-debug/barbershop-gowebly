import { body, fail, handleError, ok } from "@/lib/api";
import {
  createUser,
  findUserByIdentifier,
  isEmail,
  normalizePhone,
  setSessionCookie,
  toPublic,
} from "@/lib/auth";

interface Payload {
  name?: string;
  identifier?: string;
  password?: string;
}

export async function POST(req: Request) {
  try {
    const { name, identifier, password } = await body<Payload>(req);

    if (!name || name.trim().length < 2) return fail("Podaj imię i nazwisko.");
    if (!identifier) return fail("Podaj e-mail lub numer telefonu.");
    if (!password || password.length < 8) return fail("Hasło musi mieć min. 8 znaków.");

    const email = isEmail(identifier) ? identifier.trim().toLowerCase() : null;
    const phone = email ? null : normalizePhone(identifier);

    if (!email && (!phone || phone.length < 9))
      return fail("Podaj poprawny e-mail lub numer telefonu.");

    if (await findUserByIdentifier(identifier))
      return fail("Konto z tymi danymi już istnieje. Zaloguj się.", 409);

    const user = await createUser({
      name: name.trim(),
      email,
      phone,
      password,
      provider: email ? "credentials" : "phone",
    });

    await setSessionCookie(user);
    return ok({ user: toPublic(user) }, 201);
  } catch (error) {
    return handleError(error);
  }
}
