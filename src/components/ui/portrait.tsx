import Image from "next/image";
import { cutoutOf } from "@/lib/team-photo";
import type { Barber } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Portret na szarym tle ze studia. Barber bez wyciętego zdjęcia dostaje zwykłe, czarno-białe. */
export function Portrait({
  barber,
  sizes,
  className,
  order = 0,
  eager = false,
}: {
  barber: Pick<Barber, "image">;
  sizes: string;
  className?: string;
  /** kolejność wchodzenia na zdjęcie */
  order?: number;
  /** zdjęcie widoczne od razu, bez przewijania */
  eager?: boolean;
}) {
  const cutout = cutoutOf(barber);
  const loading = eager ? "eager" : "lazy";
  return (
    <span className={cn("team-figure backdrop relative block", className)}>
      {cutout ? (
        <Image
          src={cutout.src}
          alt=""
          width={cutout.size[0]}
          height={cutout.size[1]}
          sizes={sizes}
          loading={loading}
          className="rise team-person"
          style={
            {
              "--i": order,
              "--left": `${cutout.left}%`,
              "--width": `${cutout.width}%`,
            } as React.CSSProperties
          }
        />
      ) : (
        <Image
          src={barber.image}
          alt=""
          fill
          sizes={sizes}
          loading={loading}
          className="object-cover object-top grayscale"
          unoptimized
        />
      )}
    </span>
  );
}
