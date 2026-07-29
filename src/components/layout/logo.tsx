import Link from "next/link";
import { cn } from "@/lib/utils";
import { BarberPole } from "@/components/ui/ornaments";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "flex size-10 shrink-0 items-center justify-center rounded-full border border-current",
        className,
      )}
    >
      <BarberPole className="h-6" />
    </span>
  );
}

/**
 * Logotyp w duchu vintage: kondensowana nazwa + skrypt pod spodem,
 * oddzielone złotym słupkiem fryzjerskim.
 */
export function Logo({
  className,
  tone = "auto",
  compact = false,
}: {
  className?: string;
  /** `light` — na ciemnym tle, `dark` — na kremowym, `auto` — dziedziczy kolor. */
  tone?: "light" | "dark" | "auto";
  compact?: boolean;
}) {
  const text =
    tone === "light" ? "text-paper" : tone === "dark" ? "text-ink" : "text-current";

  return (
    <Link
      href="/"
      className={cn("group inline-flex items-center gap-2.5", text, className)}
      aria-label="GoWebly — strona główna"
    >
      <LogoMark className="text-gold transition-transform duration-500 group-hover:-rotate-6" />
      <span className="leading-none">
        <span className="display block text-[1.5rem] leading-none tracking-[0.06em]">
          Go<span className="text-gold">Webly</span>
        </span>
        {!compact && (
          <span className="script -mt-0.5 block text-[0.95rem] leading-tight text-gold">
            Barber Club
          </span>
        )}
      </span>
    </Link>
  );
}
