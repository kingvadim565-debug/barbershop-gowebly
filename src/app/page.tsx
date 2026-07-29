import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Hero } from "@/components/home/hero";
import { Marquee } from "@/components/home/marquee";
import { About } from "@/components/home/about";
import { Services } from "@/components/home/services";
import { Barbers } from "@/components/home/barbers";
import { Gallery } from "@/components/home/gallery";
import { Process } from "@/components/home/process";
import { Testimonials } from "@/components/home/testimonials";
import { CtaBooking } from "@/components/home/cta";
import { readDB } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const db = await readDB();

  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Hero />
        <Marquee />
        <About />
        <Services services={db.services} />
        <Barbers barbers={db.barbers.filter((b) => b.active)} />
        <Gallery />
        <Process />
        <Testimonials />
        <CtaBooking />
      </main>
      <Footer />
    </>
  );
}
