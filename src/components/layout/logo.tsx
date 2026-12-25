import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className, inert }: { className?: string; inert?: boolean }) {
  return (
    <Link
      href="/"
      inert={inert}
      className={cn(
        "display inline-flex min-h-11 items-center text-lg whitespace-nowrap sm:text-xl",
        className,
      )}
      aria-label="Barber Club, strona główna"
    >
      Barber Club
    </Link>
  );
}
