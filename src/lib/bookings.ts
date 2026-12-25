import { readDB } from "./db";
import type { Booking, BookingWithRelations, FreeSlot } from "./types";
import { shiftDate, weekdayOf } from "./utils";

const SLOT_STEP = 30; // minuty

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

const toLabel = (minutes: number) =>
  `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;

/** Zegar salonu. Serwer bywa w innej strefie, a „dziś" liczy się w Warszawie. */
export function salonNow(): { date: string; minutes: number } {
  const [date, time] = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Europe/Warsaw",
    dateStyle: "short",
    timeStyle: "short",
  })
    .format(new Date())
    .split(" ");
  return { date, minutes: toMinutes(time) };
}

const BLOCKING: Booking["status"][] = ["pending", "confirmed", "completed"];

/**
 * Wolne godziny danego barbera w danym dniu dla usługi o zadanym czasie trwania.
 * Uwzględnia grafik pracy, kolizje z istniejącymi wizytami i godziny, które minęły.
 */
export async function getAvailability(
  barberId: string,
  date: string,
  duration: number,
): Promise<{ time: string; available: boolean }[]> {
  const db = await readDB();
  const barber = db.barbers.find((b) => b.id === barberId);
  if (!barber || !barber.active) return [];
  if (!barber.workdays.includes(weekdayOf(date))) return [];

  const open = toMinutes(barber.hours.start);
  const close = toMinutes(barber.hours.end);

  const taken = db.bookings
    .filter(
      (b) => b.barberId === barberId && b.date === date && BLOCKING.includes(b.status),
    )
    .map((b) => ({ start: toMinutes(b.time), end: toMinutes(b.time) + b.duration }));

  const now = salonNow();
  const isToday = date === now.date;

  const slots: { time: string; available: boolean }[] = [];
  for (let start = open; start + duration <= close; start += SLOT_STEP) {
    const end = start + duration;
    const collides = taken.some((t) => start < t.end && end > t.start);
    const tooLate = isToday && start < now.minutes + 60;
    slots.push({ time: toLabel(start), available: !collides && !tooLate });
  }
  return slots;
}

const DAYS_AHEAD = 21;
const TYPICAL_VISIT = 45;

/** Najbliższy dzień z wolnymi godzinami barbera, do trzech tygodni naprzód. */
export async function freeSlots(barberId: string, count: number): Promise<FreeSlot[]> {
  const today = salonNow().date;
  for (let daysAway = 0; daysAway < DAYS_AHEAD; daysAway++) {
    const date = shiftDate(today, daysAway);
    const free = (await getAvailability(barberId, date, TYPICAL_VISIT)).filter((s) => s.available);
    if (free.length > 0)
      return free.slice(0, count).map(({ time }) => ({ barberId, date, time, daysAway }));
  }
  return [];
}

export async function isSlotFree(
  barberId: string,
  date: string,
  time: string,
  duration: number,
  ignoreBookingId?: string,
): Promise<boolean> {
  const db = await readDB();
  const start = toMinutes(time);
  const end = start + duration;
  return !db.bookings.some(
    (b) =>
      b.id !== ignoreBookingId &&
      b.barberId === barberId &&
      b.date === date &&
      BLOCKING.includes(b.status) &&
      start < toMinutes(b.time) + b.duration &&
      end > toMinutes(b.time),
  );
}

export async function withRelations(bookings: Booking[]): Promise<BookingWithRelations[]> {
  const db = await readDB();
  return bookings.map((b) => ({
    ...b,
    barber: db.barbers.find((x) => x.id === b.barberId) ?? null,
    service: db.services.find((x) => x.id === b.serviceId) ?? null,
  }));
}

export const sortByDateTime = (a: Booking, b: Booking, dir: 1 | -1 = 1) =>
  (`${a.date}T${a.time}` < `${b.date}T${b.time}` ? -1 : 1) * dir;
