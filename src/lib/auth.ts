import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import bcrypt from "bcryptjs";
import { mutate, newId, readDB } from "./db";
import type { AuthProvider, PublicUser, SessionPayload, User } from "./types";

export const SESSION_COOKIE = "gw_session";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 dni

function secret(): Uint8Array {
  const value =
    process.env.AUTH_SECRET ?? "gowebly-dev-secret-change-me-in-production-32b";
  return new TextEncoder().encode(value.padEnd(32, "0"));
}

export function toPublic(user: User): PublicUser {
  const { passwordHash: _passwordHash, ...rest } = user;
  return rest;
}

export async function createSession(user: User): Promise<string> {
  const payload: SessionPayload = {
    sub: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    image: user.image,
  };
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());
}

export async function setSessionCookie(user: User): Promise<void> {
  const token = await createSession(user);
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
}

export async function getSession(): Promise<SessionPayload | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

/** Aktualny użytkownik prosto z bazy (sesja może mieć nieświeże dane). */
export async function getCurrentUser(): Promise<PublicUser | null> {
  const session = await getSession();
  if (!session) return null;
  const db = await readDB();
  const user = db.users.find((x) => x.id === session.sub);
  return user ? toPublic(user) : null;
}

export async function requireUser(): Promise<PublicUser> {
  const user = await getCurrentUser();
  if (!user) throw new Error("UNAUTHORIZED");
  return user;
}

export async function requireAdmin(): Promise<PublicUser> {
  const user = await requireUser();
  if (user.role !== "admin") throw new Error("FORBIDDEN");
  return user;
}

/* -------------------------------------------------------------------------- */
/*                              Konta użytkowników                             */
/* -------------------------------------------------------------------------- */

export const normalizePhone = (raw: string) => raw.replace(/[^\d+]/g, "");

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);

/** Ostatnie 9 cyfr numeru – dzięki temu "600300400" i "+48 600 300 400" to ten sam klient. */
const phoneKey = (raw: string) => raw.replace(/\D/g, "").slice(-9);

export async function findUserByIdentifier(identifier: string): Promise<User | undefined> {
  const db = await readDB();
  const value = identifier.trim().toLowerCase();
  const key = phoneKey(identifier);
  return db.users.find(
    (u) =>
      (u.email && u.email.toLowerCase() === value) ||
      (u.phone && key.length === 9 && phoneKey(u.phone) === key),
  );
}

export async function verifyPassword(user: User, password: string): Promise<boolean> {
  if (!user.passwordHash) return false;
  return bcrypt.compare(password, user.passwordHash);
}

interface UpsertInput {
  name: string;
  email?: string | null;
  phone?: string | null;
  image?: string | null;
  password?: string;
  provider: AuthProvider;
}

export async function createUser(input: UpsertInput): Promise<User> {
  const passwordHash = input.password ? await bcrypt.hash(input.password, 10) : null;
  return mutate((db) => {
    const user: User = {
      id: newId("usr"),
      name: input.name,
      email: input.email?.toLowerCase() ?? null,
      phone: input.phone ? normalizePhone(input.phone) : null,
      image: input.image ?? null,
      passwordHash,
      provider: input.provider,
      role: "user",
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    return user;
  });
}

/**
 * Widok konta w panelu. Hasło do panelu jest na stronie pokazowej jawne, więc
 * e-mail i telefon widać tylko przy kontach przykładowych, nigdy przy gościach.
 */
export function toAdminView(user: User): PublicUser {
  const example = /^usr-(admin|demo|\d+)$/.test(user.id);
  return example
    ? toPublic(user)
    : { ...toPublic(user), email: "ukryty w pokazie", phone: null };
}

/** Loguje przez dostawcę zewnętrznego: łączy po e-mailu albo tworzy konto. */
export async function upsertOAuthUser(input: {
  provider: AuthProvider;
  name: string;
  email: string | null;
  image: string | null;
}): Promise<User> {
  const db = await readDB();
  const existing = input.email
    ? db.users.find((u) => u.email?.toLowerCase() === input.email!.toLowerCase())
    : undefined;

  if (existing) {
    return mutate((d) => {
      const user = d.users.find((u) => u.id === existing.id)!;
      user.image = input.image ?? user.image;
      if (!user.name) user.name = input.name;
      return user;
    });
  }

  return createUser({
    name: input.name,
    email: input.email,
    image: input.image,
    provider: input.provider,
  });
}
