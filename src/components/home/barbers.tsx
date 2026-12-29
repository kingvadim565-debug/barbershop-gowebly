import Link from "next/link";
import { SectionHead } from "./reveal";
import { Portrait } from "@/components/ui/portrait";
import type { Barber, FreeSlot } from "@/lib/types";
import { slotDay, slotHref } from "@/lib/utils";

export function Barbers({ team }: { team: { barber: Barber; slots: FreeSlot[] }[] }) {
  return (
    <section className="section places" id="barberzy" aria-labelledby="barberzy-naglowek">
      <div className="wrap">
        <SectionHead id="barberzy-naglowek">Barberzy</SectionHead>
        <div className="places__grid">
          {team.map(({ barber, slots }) => (
            <article key={barber.id} className="place" data-wjazd="">
              <span className="place__photo">
                <Portrait barber={barber} sizes="(min-width: 900px) 30vw, 100vw" />
              </span>
              <h3>{barber.name}</h3>
              <p className="place__addr">{barber.specialties.join(", ")}</p>
              <div className="place__box">
                {slots.length > 0 ? (
                  <>
                    <p className="place__status is-open">Wolne {slotDay(slots[0])}</p>
                    <ul className="place__slots">
                      {slots.map((slot) => (
                        <li key={slot.time}>
                          <Link
                            href={slotHref(slot)}
                            aria-label={`${barber.name}, ${slotDay(slot)}, ${slot.time}`}
                          >
                            {slot.time}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </>
                ) : (
                  <p className="place__status">Brak wolnych terminów</p>
                )}
              </div>
              <div className="place__actions">
                <Link className="btn btn--light" href={`/rezerwacja?barber=${barber.id}`}>
                  Zarezerwuj<span className="sr-only">: {barber.name}</span>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
