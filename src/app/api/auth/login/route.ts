import { body, fail, handleError, ok } from "@/lib/api";
import {
  findUserByIdentifier,
  setSessionCookie,
  toPublic,
  verifyPassword,
} from "@/lib/auth";

interface Payload {
  identifier?: string;
  password?: string;
}

export async function POST(req: Request) {
  try {
    const { identifier, password } = await body<Payload>(req);
    if (!identifier || !password) return fail("Uzupełnij oba pola.");

    const user = await findUserByIdentifier(identifier);
    if (!user || !(await verifyPassword(user, password)))
      return fail("Nieprawidłowe dane logowania.", 401);

    await setSessionCookie(user);
    return ok({ user: toPublic(user) });
  } catch (error) {
    return handleError(error);
  }
}
