import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Hero } from "@/components/home/hero";
import { Services } from "@/components/home/services";
import { Barbers } from "@/components/home/barbers";
import { Gallery } from "@/components/home/gallery";
import { BookingBar } from "@/components/home/booking-bar";
import { freeSlots } from "@/lib/bookings";
import { readDB } from "@/lib/db";
import { inPhotoOrder } from "@/lib/team-photo";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const db = await readDB();
  const barbers = inPhotoOrder(db.barbers.filter((barber) => barber.active));
  const team = await Promise.all(
    barbers.map(async (barber) => ({ barber, slots: await freeSlots(barber.id, 3) })),
  );

  const soonest = team
    .flatMap(({ barber, slots }) =>
      slots.slice(0, 1).map((slot) => ({ ...slot, barber: barber.name })),
    )
    .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`))
    .slice(0, 3);

  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Hero slots={soonest} />
        <Services services={db.services} />
        <Barbers team={team} />
        <Gallery />
      </main>
      <Footer />
      <BookingBar slot={soonest[0] ?? null} />
    </>
  );
}
