import { LETTERS } from "@/lib/letters";
import { cn } from "@/lib/utils";

/** Napis na całą szerokość. Litery wsuwają się jedna po drugiej. */
export function Lettering({
  text,
  className,
  from = 0,
}: {
  text: keyof typeof LETTERS;
  className?: string;
  /** numer pierwszej litery, gdy napis jest w kilku wierszach */
  from?: number;
}) {
  const { width, height, letters } = LETTERS[text];
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={cn("letters block w-full fill-current", className)}
      aria-hidden
    >
      {letters.map((shape, i) => (
        <path key={i} d={shape} style={{ "--i": from + i } as React.CSSProperties} />
      ))}
    </svg>
  );
}
