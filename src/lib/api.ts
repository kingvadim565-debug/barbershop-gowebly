import { NextResponse } from "next/server";

export const ok = <T,>(data: T, status = 200) => NextResponse.json(data, { status });

export const fail = (message: string, status = 400) =>
  NextResponse.json({ error: message }, { status });

/** Zamienia wyjątki z `requireUser` / `requireAdmin` na poprawne kody HTTP. */
export function handleError(error: unknown) {
  const message = error instanceof Error ? error.message : "UNKNOWN";
  if (message === "UNAUTHORIZED") return fail("Musisz być zalogowany.", 401);
  if (message === "FORBIDDEN") return fail("Brak uprawnień.", 403);
  console.error(error);
  return fail("Coś poszło nie tak. Spróbuj ponownie.", 500);
}

export async function body<T>(req: Request): Promise<T> {
  try {
    return (await req.json()) as T;
  } catch {
    return {} as T;
  }
}
