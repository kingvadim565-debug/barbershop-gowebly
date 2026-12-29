import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("brand", className)} aria-label="GoWebly Barber, strona główna">
      <span className="brand__word">
        GoWebly<small>Barber shop</small>
      </span>
    </Link>
  );
}
