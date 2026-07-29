const ITEMS = [
  "Skin fade",
  "Royal shave",
  "Broda",
  "Klasyka",
  "Kolor",
  "Pompadour",
  "Hot towel",
  "Tekstura",
  "Buzz cut",
];

export function Marquee() {
  return (
    <div className="relative overflow-hidden border-y-2 border-gold/25 bg-ink py-4">
      <div className="flex w-max animate-marquee">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1}>
            {ITEMS.map((item) => (
              <span
                key={`${copy}-${item}`}
                className="display flex items-center gap-8 px-8 text-lg tracking-[0.2em] text-cream/60 sm:text-xl"
              >
                {item}
                <svg viewBox="0 0 12 12" className="size-2 text-gold" aria-hidden>
                  <path d="M6 0l6 6-6 6-6-6 6-6z" fill="currentColor" />
                </svg>
              </span>
            ))}
          </div>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-ink to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-ink to-transparent" />
    </div>
  );
}
