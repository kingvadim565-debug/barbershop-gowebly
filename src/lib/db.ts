import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";
import bcrypt from "bcryptjs";
import { buildSeed, DEMO_PASSWORD } from "./seed";
import type { DB } from "./types";

/**
 * Katalog na dane. Lokalnie `./data`, ale na hostingu serverless (Vercel)
 * katalog aplikacji jest tylko do odczytu — tam jedynym zapisywalnym miejscem
 * jest katalog tymczasowy. Można też wskazać własny przez BARBER_DATA_DIR.
 */
const DATA_DIR =
  process.env.BARBER_DATA_DIR ??
  (process.env.VERCEL
    ? path.join(os.tmpdir(), "gowebly-barber")
    : path.join(process.cwd(), "data"));

const DB_FILE = path.join(DATA_DIR, "db.json");

/**
 * Prosty magazyn JSON. Wystarcza do dema i lokalnego uruchomienia —
 * w produkcji podmienia się tylko ten plik na klienta Postgresa/Mongo,
 * reszta aplikacji korzysta wyłącznie z `readDB` / `writeDB` / `mutate`.
 *
 * Stan trzymamy w pamięci procesu; plik jest tylko utrwaleniem. Dzięki temu
 * aplikacja działa poprawnie także wtedy, gdy dysk jest niezapisywalny —
 * traci wtedy trwałość między zimnymi startami, ale nie przestaje działać.
 */
let cache: DB | null = null;
let queue: Promise<unknown> = Promise.resolve();
let persistenceWarned = false;

async function seedFresh(): Promise<DB> {
  const hash = await bcrypt.hash(DEMO_PASSWORD, 10);
  return buildSeed(hash);
}

async function load(): Promise<DB> {
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    return JSON.parse(raw) as DB;
  } catch {
    const seeded = await seedFresh();
    await persist(seeded);
    return seeded;
  }
}

async function persist(db: DB): Promise<void> {
  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DB_FILE, JSON.stringify(db, null, 2), "utf8");
  } catch (error) {
    // Dysk tylko do odczytu — pracujemy dalej na stanie w pamięci.
    if (!persistenceWarned) {
      persistenceWarned = true;
      console.warn(
        `[db] Nie mogę zapisać ${DB_FILE} — dane zostają tylko w pamięci procesu.`,
        error,
      );
    }
  }
}

export async function readDB(): Promise<DB> {
  if (!cache) cache = await load();
  return cache;
}

export async function writeDB(db: DB): Promise<void> {
  cache = db;
  await persist(db);
}

/** Serializuje zapisy, żeby równoległe żądania nie nadpisywały się nawzajem. */
export function mutate<T>(fn: (db: DB) => T | Promise<T>): Promise<T> {
  const next = queue.then(async () => {
    const db = await readDB();
    const result = await fn(db);
    await writeDB(db);
    return result;
  });
  queue = next.catch(() => undefined);
  return next;
}

export const newId = (prefix: string) =>
  `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
