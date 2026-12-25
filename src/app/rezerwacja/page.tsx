import type { Metadata } from "next";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { BookingWizard, type BookingPreset } from "@/components/booking/booking-wizard";
import { getCurrentUser } from "@/lib/auth";
import { salonNow } from "@/lib/bookings";
import { readDB } from "@/lib/db";

export const metadata: Metadata = {
  title: "Rezerwacja online",
  description: "Wybierz usługę, barbera i wolny termin.",
};

export const dynamic = "force-dynamic";

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [query, db, user] = await Promise.all([
    searchParams,
    readDB(),
    getCurrentUser(),
  ]);

  const barbers = db.barbers.filter((b) => b.active);
  const today = salonNow().date;

  const read = (key: string, valid: (value: string) => boolean) => {
    const value = query[key];
    return typeof value === "string" && valid(value) ? value : "";
  };
  const barber = read("barber", (id) => barbers.some((b) => b.id === id));
  const date = barber && read("date", (d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && d >= today);
  const preset: BookingPreset = {
    service: read("service", (id) => db.services.some((s) => s.id === id)),
    barber,
    date,
    time: date && read("time", (t) => /^\d{2}:\d{2}$/.test(t)),
  };

  return (
    <>
      <Navbar />
      <main className="flex-1 pt-28 pb-24 lg:pt-36">
        <div className="container-x">
          <h1 className="section-title mb-10 lg:mb-14">Rezerwacja</h1>

          <BookingWizard
            services={db.services}
            barbers={barbers}
            user={user}
            today={today}
            preset={preset}
          />
        </div>
      </main>
      <Footer booking={false} />
    </>
  );
}
