import Link from "next/link";
import type { Service } from "@/lib/types";
import { minutesToLabel } from "@/lib/utils";

/** Cennik jak spis treści w magazynie: zamiast numeru strony stoi cena. */
export function Services({ services }: { services: Service[] }) {
  return (
    <section
      id="uslugi"
      aria-labelledby="uslugi-naglowek"
      className="container-x scroll-mt-4 pt-20 lg:scroll-mt-0 lg:pt-32"
    >
      <h2 id="uslugi-naglowek" className="section-title">
        Cennik
      </h2>

      <ul
        className="mt-8 grid lg:mt-16 lg:auto-cols-fr lg:grid-flow-col lg:grid-rows-[repeat(var(--rows),auto)] lg:gap-x-[6vw]"
        style={{ "--rows": Math.ceil(services.length / 2) } as React.CSSProperties}
      >
        {services.map((service) => (
          <li key={service.id} className="border-t border-line">
            <Link
              href={`/rezerwacja?service=${service.id}`}
              className="group relative grid grid-cols-[6.75rem_minmax(0,1fr)] items-start gap-x-4 py-5 sm:grid-cols-[11rem_minmax(0,1fr)] lg:py-7"
            >
              <span
                aria-hidden
                className="absolute inset-x-0 -top-px h-0.5 origin-left scale-x-0 bg-ink transition-transform duration-500 ease-out-soft group-hover:scale-x-100"
              />
              <span className="flex items-start gap-1.5">
                <span className="display text-[2.6rem] leading-[0.8] sm:text-7xl sm:leading-[0.8]">
                  {service.price}
                </span>
                <span className="text-sm leading-none font-medium sm:text-base sm:leading-none">
                  zł
                </span>
              </span>
              <span className="-mt-1 block">
                <span className="flex flex-col justify-between gap-x-4 sm:flex-row sm:items-baseline">
                  <h3 className="text-lg leading-snug font-bold sm:text-xl">{service.name}</h3>
                  <span className="shrink-0 text-sm text-muted">
                    {minutesToLabel(service.duration)}
                  </span>
                </span>
                <span className="mt-1.5 hidden max-w-md leading-relaxed text-muted sm:block">
                  {service.description}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
