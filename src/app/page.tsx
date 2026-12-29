import { Footer } from "@/components/layout/footer";
import { About } from "@/components/home/about";
import { Band } from "@/components/home/band";
import { Barbers } from "@/components/home/barbers";
import { Gallery } from "@/components/home/gallery";
import { HomeHeader } from "@/components/home/header";
import { Hero } from "@/components/home/hero";
import { Perks } from "@/components/home/perks";
import { BookingTab, Reveal } from "@/components/home/reveal";
import { Services } from "@/components/home/services";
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
  const [soonest = null] = team
    .flatMap(({ slots }) => slots.slice(0, 1))
    .sort((a, b) => `${a.date}T${a.time}`.localeCompare(`${b.date}T${b.time}`));

  return (
    <>
      <HomeHeader />
      <main className="home flex-1">
        <Hero slot={soonest} />
        <Perks />
        <About />
        <Services services={db.services} />
        <Gallery />
        <Band />
        <Barbers team={team} />
      </main>
      <Footer />
      <BookingTab />
      <Reveal />
    </>
  );
}
