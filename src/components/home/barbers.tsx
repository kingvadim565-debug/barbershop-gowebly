import Image from "next/image";
import Link from "next/link";
import { InstagramIcon } from "@/components/ui/brand-icons";
import { SectionHeading, Stars } from "@/components/ui/misc";
import { BrushEdge, PaintedBottom } from "@/components/ui/ornaments";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/reveal";
import type { Barber } from "@/lib/types";
import { WEEKDAYS, cn, plural } from "@/lib/utils";

export function Barbers({ barbers }: { barbers: Barber[] }) {
  return (
    <section
      id="barberzy"
      className="paper-grain relative bg-ink pt-28 pb-32 lg:pt-36 lg:pb-40"
    >
      <BrushEdge edge="top" tone="cream" />

      <div className="container-x relative">
        <Reveal>
          <SectionHeading
            eyebrow="Zespół"
            script="Mistrzowie"
            title="brzytwy"
            tone="light"
            align="center"
            description="Wybierz barbera przy rezerwacji albo zdaj się na nas — każdy z zespołu zna klasykę i to, co dzieje się teraz."
          />
        </Reveal>

        <RevealGroup className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {barbers.map((barber) => (
            <RevealItem key={barber.id}>
              <BarberCard barber={barber} />
            </RevealItem>
          ))}
        </RevealGroup>
      </div>

      <PaintedBottom tone="paper" />
    </section>
  );
}

function BarberCard({ barber }: { barber: Barber }) {
  return (
    <article className="group relative flex h-full flex-col border border-line-dark bg-ink-2 transition-colors duration-500 hover:border-gold/60">
      <div className="relative aspect-3/4 overflow-hidden">
        <Image
          src={barber.image}
          alt={barber.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover grayscale-[0.75] transition-all duration-700 group-hover:scale-105 group-hover:grayscale-0"
          unoptimized
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink-2 via-ink/25 to-transparent" />

        <div className="absolute inset-x-4 bottom-4">
          <p className="script text-lg text-gold">{barber.role}</p>
          <h3 className="display text-2xl leading-tight text-paper">{barber.name}</h3>
        </div>

        <a
          href={`https://instagram.com/${barber.instagram.replace("@", "")}`}
          target="_blank"
          rel="noreferrer noopener"
          aria-label={`Instagram ${barber.name}`}
          className="absolute top-4 right-4 flex size-9 translate-y-2 items-center justify-center border border-gold/50 bg-ink/70 text-gold opacity-0 backdrop-blur transition-all duration-400 group-hover:translate-y-0 group-hover:opacity-100 hover:bg-gold hover:text-ink"
        >
          <InstagramIcon />
        </a>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between">
          <Stars value={barber.rating} />
          <span className="text-xs text-muted-dark">
            {barber.rating.toFixed(1)} · {barber.reviews}{" "}
            {plural(barber.reviews, "opinia", "opinie", "opinii")}
          </span>
        </div>

        <p className="mt-4 flex-1 text-sm leading-relaxed text-cream/70">{barber.bio}</p>

        <div className="mt-5 flex flex-wrap gap-1.5">
          {barber.specialties.map((s) => (
            <span
              key={s}
              className="display border border-line-dark px-2.5 py-1 text-[0.6rem] tracking-[0.14em] text-cream/70"
            >
              {s}
            </span>
          ))}
        </div>

        <div className="mt-5 border-t border-line-dark pt-4">
          <p className="display mb-2 text-[0.6rem] tracking-[0.2em] text-muted-dark">
            Grafik
          </p>
          <div className="flex gap-1">
            {WEEKDAYS.map((day, index) => (
              <span
                key={day}
                title={day}
                className={cn(
                  "display flex size-6 items-center justify-center text-[0.6rem]",
                  barber.workdays.includes(index)
                    ? "bg-gold/20 text-gold"
                    : "bg-ink-3 text-muted-dark/45",
                )}
              >
                {day[0]}
              </span>
            ))}
          </div>
          <p className="mt-2.5 text-xs text-muted-dark">
            {barber.hours.start} – {barber.hours.end}
          </p>
        </div>

        <Link
          href={`/rezerwacja?barber=${barber.id}`}
          className="display mt-5 inline-flex h-10 items-center justify-center border border-gold/45 text-[0.65rem] tracking-[0.2em] text-gold transition-all duration-300 hover:bg-gold hover:text-ink"
        >
          Umów do {barber.name.split(" ")[0]}
        </Link>
      </div>
    </article>
  );
}
