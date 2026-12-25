import type { Barber } from "./types";

/**
 * Portrety wycięte z tła, żeby cały zespół stał na jednym zdjęciu.
 * `left` i `width` to procent szerokości kolumny; głowa każdej osoby wypada na jej środku.
 */
interface Cutout {
  /** fragment adresu zdjęcia barbera; po zmianie zdjęcia w panelu wycinek przestaje pasować */
  photo: string;
  src: string;
  left: number;
  width: number;
  size: [number, number];
  /** osoby z przodu zasłaniają ramiona tych z tyłu */
  front: boolean;
}

const CUTOUTS: Cutout[] = [
  { photo: "1507003211169", src: "/zdjecia/tomasz.webp", left: -23.9, width: 159.1, size: [907, 986], front: true },
  { photo: "1618077360395", src: "/zdjecia/marek.webp", left: -26.1, width: 159.1, size: [907, 854], front: false },
  { photo: "1580489944761", src: "/zdjecia/iga.webp", left: -41, width: 181.4, size: [1034, 994], front: true },
  { photo: "1500648767791", src: "/zdjecia/kamil.webp", left: -27.7, width: 152.7, size: [871, 890], front: false },
];

export const cutoutOf = (barber: Pick<Barber, "image">) =>
  CUTOUTS.find((cutout) => barber.image.includes(cutout.photo));

/** Ustawia osoby tak jak na zdjęciu zespołu; nowe osoby stają na końcu. */
export function inPhotoOrder(barbers: Barber[]): Barber[] {
  const place = (barber: Barber) => {
    const index = CUTOUTS.findIndex((cutout) => barber.image.includes(cutout.photo));
    return index < 0 ? CUTOUTS.length : index;
  };
  return [...barbers].sort((a, b) => place(a) - place(b));
}

/** Zdjęcie grupowe ma sens tylko w pełnym składzie, inaczej widać cięcia na ramionach. */
export const isFullTeam = (barbers: Barber[]) =>
  barbers.length === CUTOUTS.length && barbers.every(cutoutOf);
