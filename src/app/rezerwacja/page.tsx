import type { Metadata } from "next";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { BookingWizard } from "@/components/booking/booking-wizard";
import { getCurrentUser } from "@/lib/auth";
import { readDB } from "@/lib/db";

export const metadata: Metadata = {
  title: "Rezerwacja online",
  description:
    "Wybierz usługę, barbera i termin. Rezerwacja w GoWebly Barber Club zajmuje pół minuty.",
};

export const dynamic = "force-dynamic";

export default async function BookingPage({
  searchParams,
}: {
  searchParams: Promise<{ service?: string; barber?: string }>;
}) {
  const [{ service, barber }, db, user] = await Promise.all([
    searchParams,
    readDB(),
    getCurrentUser(),
  ]);

  const barbers = db.barbers.filter((b) => b.active);

  return (
    <>
      <Navbar />
      <main className="flex-1 pt-28 pb-24 lg:pt-36">
        <div className="container-x">
          <header className="mb-12 max-w-2xl">
            <p className="eyebrow mb-4">Rezerwacja online</p>
            <h1 className="display text-4xl leading-tight text-balance sm:text-5xl">
              Cztery kroki i fotel jest Twój
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Bez dzwonienia i bez czekania na oddzwonienie. Dostępność liczymy na żywo z
              grafiku zespołu.
            </p>
          </header>

          <BookingWizard
            services={db.services}
            barbers={barbers}
            user={user}
            preselectedService={
              db.services.some((s) => s.id === service) ? service : undefined
            }
            preselectedBarber={barbers.some((b) => b.id === barber) ? barber : undefined}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
