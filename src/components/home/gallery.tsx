import Image from "next/image";
import Link from "next/link";
import { SectionHead } from "./reveal";
import { GALLERY } from "@/lib/seed";

export function Gallery() {
  return (
    <section className="section" id="galeria" aria-labelledby="galeria-naglowek">
      <div className="wrap">
        <SectionHead id="galeria-naglowek">Galeria</SectionHead>
        <div className="gallery gallery--3">
          {GALLERY.map((photo) => (
            <figure key={photo.src} data-wjazd="">
              <Image src={photo.src} alt={photo.label} width={900} height={900} unoptimized />
            </figure>
          ))}
        </div>
        <p className="gallery__more" data-wjazd="">
          <Link className="btn" href="/rezerwacja">
            Umów podobną fryzurę
          </Link>
        </p>
      </div>
    </section>
  );
}
