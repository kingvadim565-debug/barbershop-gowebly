"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { FreeSlot } from "@/lib/types";
import { cn, slotLabel } from "@/lib/utils";

/** Na telefonie przycisk rezerwacji jest zawsze pod kciukiem. Znika przy kontakcie, bo tam jest drugi. */
export function BookingBar({ slot }: { slot: FreeSlot | null }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const contact = document.getElementById("kontakt");
    if (!contact) return;
    const observer = new IntersectionObserver(([entry]) => setHidden(entry.isIntersecting), {
      rootMargin: "0px 0px -80px",
    });
    observer.observe(contact);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      inert={hidden}
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-transform duration-300 ease-out-soft wide:hidden",
        hidden && "translate-y-full",
      )}
    >
      <Link
        href="/rezerwacja"
        className="flex h-13 items-center justify-between bg-ink px-5 font-semibold text-paper transition-transform duration-150 active:scale-[0.98]"
      >
        Zarezerwuj termin
        {slot && (
          <span className="text-sm font-normal text-muted-dark">wolne {slotLabel(slot)}</span>
        )}
      </Link>
    </div>
  );
}
