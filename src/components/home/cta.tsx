import Image from "next/image";
import { ButtonLink } from "@/components/ui/button";
import { BarberPole, BrushEdge, Chevron } from "@/components/ui/ornaments";
import { Reveal } from "@/components/ui/reveal";
import { IMAGES } from "@/lib/seed";

export function CtaBooking() {
  return (
    <section className="relative overflow-hidden bg-ink pt-28 pb-24 lg:pt-36 lg:pb-32">
      <BrushEdge edge="top" tone="paper" />

      <Image
        src={IMAGES.cta}
        alt="Fotel barberski gotowy na kolejnego klienta"
        fill
        sizes="100vw"
        className="object-cover"
        unoptimized
      />
      <div className="absolute inset-0 bg-ink/82" />

      <div className="container-x relative flex flex-col items-center text-center">
        <Reveal>
          <BarberPole className="mx-auto h-14 text-gold" />
        </Reveal>

        <Reveal delay={0.08}>
          <p className="script mt-5 text-3xl text-gold sm:text-4xl">Następny fotel</p>
          <h2 className="display mt-1 text-[2.6rem] leading-[0.92] text-balance text-paper sm:text-6xl lg:text-7xl">
            czeka na Ciebie
          </h2>
        </Reveal>

        <Reveal delay={0.16}>
          <div className="mt-7 flex items-center justify-center gap-4 text-gold">
            <Chevron direction="left" className="hidden sm:block" />
            <p className="display text-[0.7rem] tracking-[0.34em] text-cream/70">
              Wolne terminy w tym tygodniu
            </p>
            <Chevron direction="right" className="hidden sm:block" />
          </div>
        </Reveal>

        <Reveal delay={0.24}>
          <p className="mx-auto mt-6 max-w-lg text-sm leading-relaxed text-cream/70">
            Rezerwacja zajmuje pół minuty. Potwierdzenie dostaniesz od razu, a
            przypomnienie dzień przed wizytą.
          </p>
        </Reveal>

        <Reveal delay={0.32}>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/rezerwacja" size="lg">
              Zarezerwuj online
            </ButtonLink>
            <ButtonLink href="tel:+48221234567" variant="outlineLight" size="lg">
              +48 22 123 45 67
            </ButtonLink>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
