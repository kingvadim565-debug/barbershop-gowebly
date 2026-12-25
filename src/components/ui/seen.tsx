"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Zaznacza, że element wszedł na ekran. Resztę robi CSS (`data-seen`). */
export function Seen({
  children,
  className,
  amount = 0.25,
}: {
  children: ReactNode;
  className?: string;
  /** jaka część elementu ma być widoczna */
  amount?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        observer.disconnect();
      },
      { threshold: amount },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [amount]);

  return (
    <div ref={ref} className={className} data-reveal="" data-seen={seen || undefined}>
      {children}
    </div>
  );
}
