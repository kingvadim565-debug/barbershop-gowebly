import { readDB } from "./db";
import { toISODate, todayISO } from "./utils";

export async function computeStats() {
  const db = await readDB();
  const today = todayISO();
  const monthPrefix = today.slice(0, 7);

  const completed = db.bookings.filter((b) => b.status === "completed");
  const revenueTotal = completed.reduce((s, b) => s + b.price, 0);
  const revenueMonth = completed
    .filter((b) => b.date.startsWith(monthPrefix))
    .reduce((s, b) => s + b.price, 0);

  const upcoming = db.bookings.filter(
    (b) => b.date >= today && (b.status === "pending" || b.status === "confirmed"),
  );
  const todays = db.bookings.filter((b) => b.date === today && b.status !== "cancelled");
  const cancelled = db.bookings.filter((b) => b.status === "cancelled").length;
  const pending = db.bookings.filter((b) => b.status === "pending").length;

  // Przychód dnia po dniu – ostatnie 14 dni (wykres w panelu)
  const daily = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    const date = toISODate(d);
    return {
      date,
      value: db.bookings
        .filter((b) => b.date === date && b.status !== "cancelled")
        .reduce((s, b) => s + b.price, 0),
    };
  });

  const byService = db.services
    .map((s) => {
      const items = db.bookings.filter(
        (b) => b.serviceId === s.id && b.status !== "cancelled",
      );
      return {
        id: s.id,
        name: s.name,
        count: items.length,
        revenue: items.reduce((sum, b) => sum + b.price, 0),
      };
    })
    .sort((a, b) => b.count - a.count);

  const byBarber = db.barbers
    .map((b) => {
      const items = db.bookings.filter(
        (x) => x.barberId === b.id && x.status !== "cancelled",
      );
      return {
        id: b.id,
        name: b.name,
        image: b.image,
        rating: b.rating,
        count: items.length,
        revenue: items.reduce((sum, x) => sum + x.price, 0),
      };
    })
    .sort((a, b) => b.revenue - a.revenue);

  const rated = db.bookings.filter((b) => b.rating !== null);
  const avgRating = rated.length
    ? rated.reduce((s, b) => s + (b.rating ?? 0), 0) / rated.length
    : 0;

  return {
    stats: {
      revenueTotal,
      revenueMonth,
      bookingsTotal: db.bookings.length,
      upcoming: upcoming.length,
      today: todays.length,
      pending,
      clients: db.users.length,
      cancelled,
      cancelRate: db.bookings.length
        ? Math.round((cancelled / db.bookings.length) * 100)
        : 0,
      avgRating: Math.round(avgRating * 10) / 10,
      avgTicket: completed.length ? Math.round(revenueTotal / completed.length) : 0,
    },
    daily,
    byService,
    byBarber,
  };
}

export type AdminStats = Awaited<ReturnType<typeof computeStats>>;
