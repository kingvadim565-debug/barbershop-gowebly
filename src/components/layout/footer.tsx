import { ButtonLink } from "@/components/ui/button";
import { Lettering } from "@/components/ui/lettering";
import { Seen } from "@/components/ui/seen";

const HOURS = [
  { day: "Poniedziałek–piątek", value: "9:00–20:00" },
  { day: "Sobota", value: "9:00–16:00" },
  { day: "Niedziela", value: "nieczynne" },
];

const LINK =
  "inline-flex min-h-11 items-center underline decoration-line-dark decoration-1 underline-offset-6 transition-colors duration-200 hover:decoration-paper";

/** `booking={false}` chowa przycisk na stronie, która sama jest rezerwacją. */
export function Footer({ booking = true }: { booking?: boolean }) {
  return (
    <footer
      id="kontakt"
      aria-labelledby="kontakt-naglowek"
      className="scroll-mt-16 bg-ink text-paper"
    >
      <div className="container-x pt-20 pb-8 lg:pt-28">
        <h2 id="kontakt-naglowek" className="sr-only">
          Kontakt
        </h2>
        <Seen amount={0.6}>
          <p role="img" aria-label="Piękna 14">
            <Lettering text="PIĘKNA 14" />
          </p>
        </Seen>

        <div className="mt-10 grid gap-10 text-lg leading-relaxed sm:grid-cols-2 lg:mt-14 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-start">
          <address className="not-italic">
            ul. Piękna 14
            <br />
            00-549 Warszawa
          </address>

          <div className="-my-2 flex flex-col items-start">
            <a href="tel:+48000000000" className={LINK}>
              000 000 000
            </a>
            <a href="mailto:kontakt@gowebly.pl" className={LINK}>
              kontakt@gowebly.pl
            </a>
          </div>

          <dl className="grid grid-cols-[auto_auto] content-start justify-start gap-x-6">
            {HOURS.map((row) => (
              <div key={row.day} className="contents">
                <dt className="text-muted-dark">{row.day}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>

          {booking && (
            <ButtonLink
              href="/rezerwacja"
              variant="light"
              size="lg"
              className="w-full lg:w-auto"
            >
              Zarezerwuj termin
            </ButtonLink>
          )}
        </div>

        <p className="mt-16 flex flex-col gap-2 text-sm text-muted-dark sm:flex-row sm:justify-between lg:mt-24">
          <span>Strona pokazowa. Osoby, ceny i rezerwacje są przykładowe.</span>
          <span>
            Projekt:{" "}
            <a
              href="https://www.gowebly.pl/"
              className="transition-colors duration-200 hover:text-paper"
            >
              GoWebly
            </a>
          </span>
        </p>
      </div>
    </footer>
  );
}
