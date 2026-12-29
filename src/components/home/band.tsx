import Image from "next/image";
import Link from "next/link";
import { IMAGES } from "@/lib/seed";

export function Band() {
  return (
    <section className="band" aria-labelledby="pasek-naglowek">
      <Image className="band__bg" src={IMAGES.interior} alt="" width={2000} height={1333} unoptimized />
      <div className="wrap" data-wjazd="">
        <h2 id="pasek-naglowek">Twój termin w&nbsp;minutę</h2>
        <p>
          Usługa, barber, godzina i&nbsp;gotowe. Potwierdzenie masz od razu na ekranie, bez
          dzwonienia.
        </p>
        <Link className="btn btn--primary" href="/rezerwacja">
          Zarezerwuj online
        </Link>
      </div>
    </section>
  );
}
