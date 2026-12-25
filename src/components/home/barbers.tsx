import Link from "next/link";
import { Portrait } from "@/components/ui/portrait";
import { Seen } from "@/components/ui/seen";
import { cutoutOf, isFullTeam } from "@/lib/team-photo";
import type { Barber, FreeSlot } from "@/lib/types";
import { cn, slotDay, slotHref } from "@/lib/utils";

export function Barbers({ team }: { team: { barber: Barber; slots: FreeSlot[] }[] }) {
  const together = isFullTeam(team.map(({ barber }) => barber));

  return (
    <section
      id="barberzy"
      aria-labelledby="barberzy-naglowek"
      className="scroll-mt-4 overflow-x-clip pt-20 lg:scroll-mt-0 lg:pt-32"
    >
      <h2 id="barberzy-naglowek" className="section-title container-x">
        Barberzy
      </h2>

      <Seen className="relative mt-8 lg:mt-16" amount={0.3}>
        {together && (
          <div
            aria-hidden
            className="backdrop absolute inset-x-0 top-0 hidden aspect-[1408/640] lg:block"
          />
        )}
        <ul className={cn("relative grid grid-cols-2 lg:grid-cols-4", together && "is-together")}>
          {team.map(({ barber, slots }, i) => (
            <li key={barber.id} className="team-member">
              <Link href={`/rezerwacja?barber=${barber.id}`} tabIndex={-1} aria-hidden>
                <Portrait
                  barber={barber}
                  order={i}
                  sizes="(min-width: 1024px) 40vw, 70vw"
                  className={cn(
                    "aspect-[352/470] lg:aspect-[352/640]",
                    together && "lg:bg-none",
                    cutoutOf(barber)?.front && "z-10",
                  )}
                />
              </Link>

              <div className="team-text pt-4 pb-9 lg:pt-6 lg:pb-0">
                <h3 className="text-lg leading-tight font-bold sm:text-xl lg:text-2xl">
                  {barber.name}
                </h3>
                <p className="mt-1 text-sm text-muted first-letter:uppercase sm:text-base">
                  {barber.specialties.join(", ")}
                </p>
                {slots.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm text-muted">Wolne {slotDay(slots[0])}</p>
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {slots.map((slot) => (
                        <li key={slot.time} className="max-lg:nth-3:hidden">
                          <Link
                            href={slotHref(slot)}
                            aria-label={`${barber.name}, ${slotDay(slot)}, ${slot.time}`}
                            className="flex h-11 min-w-16 items-center justify-center border border-line px-3 font-medium transition-colors duration-200 hover:border-ink hover:bg-ink hover:text-paper"
                          >
                            {slot.time}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      </Seen>
    </section>
  );
}
