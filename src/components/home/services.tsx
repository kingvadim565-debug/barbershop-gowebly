import Link from "next/link";
import { SectionHead } from "./reveal";
import type { Service } from "@/lib/types";

export function Services({ services }: { services: Service[] }) {
  return (
    <section className="section" id="uslugi" aria-labelledby="uslugi-naglowek">
      <div className="wrap">
        <SectionHead id="uslugi-naglowek">Usługi</SectionHead>
        <ul className="prices">
          {services.map((service) => (
            <li key={service.id} data-wjazd="">
              <Link href={`/rezerwacja?service=${service.id}`}>
                <span className="prices__name">{service.name}</span>
                <span className="prices__price">{service.price} zł</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="prices__note" data-wjazd="">
          Kliknij usługę i&nbsp;wybierz godzinę. Płacisz w&nbsp;salonie, po wizycie.
        </p>
      </div>
    </section>
  );
}
