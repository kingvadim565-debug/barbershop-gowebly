"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/** Zakładka „Rezerwacja”. Na telefonie chowa się przy barberach, bo zasłaniałaby godziny. */
export function BookingTab() {
  const [off, setOff] = useState(false);

  useEffect(() => {
    const team = document.getElementById("barberzy");
    if (!team) return;
    const observer = new IntersectionObserver(([entry]) => setOff(entry.isIntersecting), {
      rootMargin: "99999px 0px -30% 0px",
    });
    observer.observe(team);
    return () => observer.disconnect();
  }, []);

  return (
    <Link className="side-book" href="/rezerwacja" data-off={off || undefined}>
      Rezerwacja
    </Link>
  );
}

/** Elementy `data-wjazd` wjeżdżają, gdy pojawią się na ekranie. Widoczne od razu zostają bez ruchu. */
export function Reveal() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top ||
              a.boundingClientRect.left - b.boundingClientRect.left,
          )
          .forEach((entry, i) => {
            const el = entry.target as HTMLElement;
            el.style.transitionDelay = `${Math.min(i, 8) * 70}ms`;
            el.classList.add("is-in");
            observer.unobserve(el);
          });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    const fold = Math.max(innerHeight, 400) * 0.92;
    for (const el of document.querySelectorAll<HTMLElement>("[data-wjazd]")) {
      if (el.getBoundingClientRect().top < fold) continue;
      el.classList.add("wjazd");
      observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);
  return null;
}

export function SectionHead({ id, children }: { id: string; children: string }) {
  return (
    <div className="head-c" data-wjazd="">
      <p className="kicker" aria-hidden />
      <h2 className="h2" id={id}>
        {children}
      </h2>
    </div>
  );
}
