import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { Lettering } from "@/components/ui/lettering";
import type { FreeSlot } from "@/lib/types";
import { slotDay, slotHref } from "@/lib/utils";

const PERSON = "/zdjecia/strzyzenie";

/** Pierwszy ekran jak okładka magazynu: nazwa za głową klienta, po bokach krótkie zapowiedzi. */
export function Hero({ slots }: { slots: (FreeSlot & { barber: string })[] }) {
  return (
    <section className="cover" aria-labelledby="nazwa">
      <div className="cover-in">
        <div className="cover-panel backdrop" aria-hidden />

        <h1 id="nazwa" aria-label="Barber Club" className="cover-name">
          <span className="hidden wide:block">
            <Lettering text="BARBER CLUB" />
          </span>
          <span className="block wide:hidden">
            <Lettering text="BARBER" />
            <Lettering text="CLUB" from={6} className="mt-2.5" />
          </span>
        </h1>

        <picture>
          <img
            src={`${PERSON}-960.webp`}
            srcSet={`${PERSON}-960.webp 960w, ${PERSON}-1600.webp 1600w`}
            /* telefon ma gęsty ekran, więc celowo podajemy mniej, żeby pobrał lżejszy plik */
            sizes="(min-width: 800px) 46vw, 75vw"
            width={1600}
            height={2127}
            alt="Barber w tatuażach goli brzytwą kontur włosów klienta"
            fetchPriority="high"
            className="cover-person"
          />
        </picture>

        <div className="cover-side left-(--margin) hidden wide:block">
          <p className="text-[clamp(1.25rem,1.75vw,1.875rem)] leading-tight font-medium tracking-tight text-balance">
            Strzyżenie, broda i golenie brzytwą w centrum Warszawy.
          </p>
          <ButtonLink href="/rezerwacja" size="lg" className="mt-7 w-full max-w-72">
            Zarezerwuj termin
          </ButtonLink>
        </div>

        {slots.length > 0 && (
          <div className="cover-side right-(--margin) hidden wide:block">
            <p className="text-sm text-muted">Najbliższe wolne terminy</p>
            <ul className="mt-2">
              {slots.map((slot) => (
                <li key={slot.barberId} className="border-t border-line">
                  <Link
                    href={slotHref(slot)}
                    className="group flex items-center justify-between gap-3 py-3"
                  >
                    <span className="display text-[clamp(1.5rem,2.2vw,2.25rem)]">
                      {slot.time}
                    </span>
                    <span className="text-right text-sm leading-snug">
                      {slotDay(slot)}
                      <br />
                      <span className="text-muted transition-colors duration-200 group-hover:text-ink">
                        {slot.barber}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
