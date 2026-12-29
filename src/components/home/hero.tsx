import Link from "next/link";
import type { FreeSlot } from "@/lib/types";
import { slotHref, slotLabel } from "@/lib/utils";

export function Hero({ slot }: { slot: FreeSlot | null }) {
  return (
    <section className="hero" aria-labelledby="hero-naglowek">
      <div className="wrap hero__in">
        <div className="hero__copy">
          {slot && (
            <Link className="hero__news" href={slotHref(slot)}>
              Najbliższy wolny termin: {slotLabel(slot)}
            </Link>
          )}
          <h1 id="hero-naglowek">Fryzjer męski w&nbsp;Warszawie</h1>
          <p className="hero__lead">
            Dobre cięcie, równa broda i&nbsp;chwila spokoju. Wybierasz barbera i&nbsp;godzinę,
            a&nbsp;fotel czeka na Ciebie.
          </p>
          <div className="hero__ctas">
            <Link className="btn btn--primary" href="/rezerwacja">
              Rezerwacja online
            </Link>
          </div>
        </div>
        <div className="hero__photo">
          <picture>
            <source
              media="(max-width: 959px)"
              srcSet="/zdjecia/barber-telefon.webp"
              width={643}
              height={668}
            />
            <img src="/zdjecia/barber.webp" alt="" width={900} height={1016} fetchPriority="high" />
          </picture>
        </div>
      </div>
    </section>
  );
}
