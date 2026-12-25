import type { BookingStatus, FreeSlot } from "./types";

export function cn(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
}

export const PLN = new Intl.NumberFormat("pl-PL", {
  style: "currency",
  currency: "PLN",
  maximumFractionDigits: 0,
});

export const WEEKDAYS = ["Nd", "Pon", "Wt", "Śr", "Czw", "Pt", "Sob"];
export const WEEKDAYS_LONG = [
  "Niedziela",
  "Poniedziałek",
  "Wtorek",
  "Środa",
  "Czwartek",
  "Piątek",
  "Sobota",
];
export const MONTHS = [
  "stycznia",
  "lutego",
  "marca",
  "kwietnia",
  "maja",
  "czerwca",
  "lipca",
  "sierpnia",
  "września",
  "października",
  "listopada",
  "grudnia",
];

/** "2026-07-29" -> "29 lipca 2026" */
export function formatDate(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  if (!y || !m || !d) return date;
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export function formatDateShort(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  if (!y || !m || !d) return date;
  return `${String(d).padStart(2, "0")}.${String(m).padStart(2, "0")}.${y}`;
}

export function weekdayOf(date: string): number {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function todayISO(): string {
  return toISODate(new Date());
}

export function addDays(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

/** Przesuwa datę ISO o dni, niezależnie od strefy czasowej. */
export function shiftDate(date: string, days: number): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + days)).toISOString().slice(0, 10);
}

/** „dziś", „jutro", „sob. 27.12" */
export function slotDay(slot: FreeSlot): string {
  return (
    ["dziś", "jutro"][slot.daysAway] ??
    `${WEEKDAYS[weekdayOf(slot.date)].toLowerCase()}. ${formatDateShort(slot.date).slice(0, 5)}`
  );
}

/** „dziś, 16:30" */
export function slotLabel(slot: FreeSlot): string {
  return `${slotDay(slot)}, ${slot.time}`;
}

export function slotHref(slot: FreeSlot): string {
  return `/rezerwacja?barber=${slot.barberId}&date=${slot.date}&time=${slot.time}`;
}

/** Adres powrotu po zalogowaniu. Przyjmuje tylko strony tego serwisu. */
export function localPath(path: string | null, fallback: string): string {
  return path && /^\/(?![/\\])/.test(path) ? path : fallback;
}

/** Czy termin (data + godzina) jest już za nami. */
export function isPast(date: string, time: string): boolean {
  return new Date(`${date}T${time}:00`).getTime() < Date.now();
}

export const minutesToLabel = (minutes: number) => `${minutes} min`;

export const STATUS_META: Record<
  BookingStatus,
  { label: string; className: string; dot: string }
> = {
  pending: {
    label: "Oczekuje",
    className: "bg-amber-700/8 text-amber-800 border-amber-700/30",
    dot: "bg-amber-600",
  },
  confirmed: {
    label: "Potwierdzona",
    className: "bg-emerald-800/8 text-emerald-800 border-emerald-800/30",
    dot: "bg-emerald-700",
  },
  completed: {
    label: "Zrealizowana",
    className: "bg-ink/6 text-ink/75 border-ink/25",
    dot: "bg-ink/60",
  },
  cancelled: {
    label: "Odwołana",
    className: "bg-red-800/8 text-red-800 border-red-800/30",
    dot: "bg-red-700",
  },
};

/**
 * Odmiana rzeczownika po liczbie wg reguł polskich.
 * plural(2, "wizyta", "wizyty", "wizyt") -> "wizyty"
 */
export function plural(count: number, one: string, few: string, many: string): string {
  const n = Math.abs(count);
  if (n === 1) return one;
  const last = n % 10;
  const lastTwo = n % 100;
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return few;
  return many;
}

export function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}
