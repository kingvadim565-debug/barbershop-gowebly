import Image from "next/image";
import { GALLERY } from "@/lib/seed";

export function Gallery() {
  return (
    <section
      id="galeria"
      aria-labelledby="galeria-naglowek"
      className="scroll-mt-4 pt-20 lg:scroll-mt-0 lg:pt-32"
    >
      <h2 id="galeria-naglowek" className="section-title container-x">
        Galeria
      </h2>
      <ul className="mt-8 grid grid-cols-2 lg:mt-16 lg:grid-cols-4">
        {GALLERY.map((photo) => (
          <li key={photo.src} className="group relative aspect-4/5 overflow-hidden bg-fog">
            <Image
              src={photo.src}
              alt={photo.label}
              fill
              sizes="(min-width: 1024px) 25vw, 50vw"
              className="object-cover contrast-105 grayscale transition-[filter] duration-500 group-hover:filter-none"
              unoptimized
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
