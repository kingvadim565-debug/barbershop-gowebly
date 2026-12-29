import Image from "next/image";
import { IMAGES } from "@/lib/seed";

export function About() {
  return (
    <section className="section" id="o-nas" aria-labelledby="o-nas-naglowek">
      <div className="wrap about">
        <div className="about__text" data-wjazd="">
          <p className="kicker" aria-hidden />
          <h2 className="h2" id="o-nas-naglowek">
            O nas
          </h2>
          <p>
            Jesteśmy barber shopem w&nbsp;centrum Warszawy. Tniemy włosy, prowadzimy brody
            i&nbsp;golimy brzytwą z&nbsp;gorącym ręcznikiem.
          </p>
          <p>
            Najpierw rozmowa, potem nożyczki. Barber sprawdza, jak rosną włosy, i&nbsp;mówi wprost,
            co będzie wyglądać dobrze także za trzy tygodnie. Cenę i&nbsp;czas wizyty znasz przed
            rezerwacją.
          </p>
        </div>
        <div className="about__photo" data-wjazd="">
          <Image
            src={IMAGES.shave}
            alt="Barber goli klienta brzytwą"
            width={1200}
            height={800}
            className="grayscale"
            unoptimized
          />
        </div>
      </div>
    </section>
  );
}
