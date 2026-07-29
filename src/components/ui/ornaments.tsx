import { cn } from "@/lib/utils";

/* -------------------------------------------------------------------------- */
/*        Malowane pędzlem krawędzie sekcji — sygnaturowy element stylu        */
/* -------------------------------------------------------------------------- */

const TOP_EDGE =
  "M0,44 C58,24 104,58 168,52 C232,46 268,14 338,24 C404,33 438,66 508,62 " +
  "C578,58 612,22 684,30 C752,38 782,70 852,68 C922,66 958,28 1028,34 " +
  "C1092,40 1128,72 1198,68 C1268,64 1306,26 1368,36 L1440,44 L1440,120 L0,120 Z";

const BOTTOM_EDGE =
  "M0,0 L1440,0 L1440,72 C1378,88 1338,54 1272,60 C1206,66 1170,98 1102,94 " +
  "C1034,90 1002,56 934,62 C866,68 834,100 764,96 C694,92 664,58 596,64 " +
  "C528,70 494,102 424,98 C354,94 322,60 252,66 C186,72 148,100 84,94 " +
  "C46,90 20,80 0,70 Z";

/**
 * Rozbryzgi farby odpryśnięte od krawędzi — dzięki nim wygląda ona na
 * malowaną, a nie wyciętą nożyczkami. Współrzędne opisują wariant
 * niedowrócony (farba u góry kadru), więc krople leżą PONIŻEJ fali;
 * przy odbiciu SVG lecą razem z nim.
 */
const DRIPS = [
  { cx: 268, cy: 106, rx: 9, ry: 5 },
  { cx: 636, cy: 112, rx: 5, ry: 3 },
  { cx: 962, cy: 104, rx: 11, ry: 6 },
  { cx: 1188, cy: 111, rx: 6, ry: 3.5 },
];

/**
 * Pomalowana krawędź sekcji.
 *
 * `edge="top"` — jasna sekcja jest NAD nami, więc farba wypełnia górę kadru,
 * a falista jest jej dolna krawędź (bez tego między sekcjami zostaje pasek
 * tła i biała wstęga wisi w powietrzu).
 * `edge="bottom"` — jasna sekcja jest POD nami, kadr odbijamy w pionie.
 */
export function BrushEdge({
  edge,
  tone = "paper",
  className,
}: {
  edge: "top" | "bottom";
  tone?: "paper" | "cream" | "ink";
  className?: string;
}) {
  const fill =
    tone === "ink"
      ? "var(--color-ink)"
      : tone === "cream"
        ? "var(--color-cream)"
        : "var(--color-paper)";

  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-x-0 z-10 h-[52px] sm:h-[74px] lg:h-[92px]",
        edge === "top" ? "top-0" : "bottom-0",
        className,
      )}
    >
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="h-full w-full"
        style={edge === "bottom" ? { transform: "scaleY(-1)" } : undefined}
      >
        <path d={BOTTOM_EDGE} fill={fill} />
        {DRIPS.map((d) => (
          <ellipse key={d.cx} {...d} fill={fill} />
        ))}
      </svg>
    </div>
  );
}

/** Wariant „rozlanej farby" wjeżdżającej od góry — używany pod hero. */
export function PaintedBottom({
  tone = "paper",
  className,
}: {
  tone?: "paper" | "cream";
  className?: string;
}) {
  const fill = tone === "cream" ? "var(--color-cream)" : "var(--color-paper)";
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[58px] sm:h-[84px] lg:h-[104px]",
        className,
      )}
    >
      <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="h-full w-full">
        <path d={TOP_EDGE} fill={fill} />
        {/* Krople nad falą — umieszczone tam, gdzie fala opada najniżej. */}
        {[
          { cx: 168, cy: 26, rx: 7, ry: 4 },
          { cx: 508, cy: 36, rx: 10, ry: 5.5 },
          { cx: 852, cy: 42, rx: 6, ry: 3.5 },
          { cx: 1198, cy: 40, rx: 9, ry: 5 },
        ].map((d) => (
          <ellipse key={d.cx} {...d} fill={fill} />
        ))}
      </svg>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                              Złote emblematy                               */
/* -------------------------------------------------------------------------- */

/** Słupek fryzjerski — centralny motyw godła. */
export function BarberPole({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 44 96" className={cn("h-16 w-auto", className)} aria-hidden>
      <defs>
        <clipPath id="pole-body">
          <rect x="13" y="22" width="18" height="46" rx="9" />
        </clipPath>
      </defs>
      <ellipse cx="22" cy="7" rx="6" ry="5" fill="currentColor" />
      <rect x="10" y="12" width="24" height="7" rx="3.5" fill="currentColor" />
      <rect
        x="13"
        y="22"
        width="18"
        height="46"
        rx="9"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
      />
      <g clipPath="url(#pole-body)">
        {[-16, -2, 12, 26, 40].map((offset) => (
          <rect
            key={offset}
            x="4"
            y={offset}
            width="36"
            height="7"
            fill="currentColor"
            transform={`rotate(28 22 ${offset + 3.5})`}
          />
        ))}
      </g>
      <rect x="10" y="71" width="24" height="7" rx="3.5" fill="currentColor" />
      <ellipse cx="22" cy="88" rx="6" ry="5" fill="currentColor" />
    </svg>
  );
}

/** Strzałki i kropki po bokach logotypu. */
export function Chevron({
  direction = "left",
  className,
}: {
  direction?: "left" | "right";
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 60 22"
      className={cn("h-4 w-14", className)}
      style={direction === "right" ? { transform: "scaleX(-1)" } : undefined}
      aria-hidden
    >
      <path
        d="M58 11H16M16 11l10-8M16 11l10 8M10 4v14"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Ozdobny separator: kreska — romb — kreska. */
export function Flourish({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center justify-center gap-3 text-gold", className)}>
      <span className="h-px w-14 bg-current opacity-45 sm:w-20" />
      <svg viewBox="0 0 26 12" className="h-2.5 w-7" aria-hidden>
        <path d="M13 0l6 6-6 6-6-6 6-6z" fill="currentColor" />
        <circle cx="1.6" cy="6" r="1.6" fill="currentColor" />
        <circle cx="24.4" cy="6" r="1.6" fill="currentColor" />
      </svg>
      <span className="h-px w-14 bg-current opacity-45 sm:w-20" />
    </div>
  );
}

/** Sześciokątna pieczęć wchodząca na styk dwóch sekcji. */
export function HexBadge({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("relative size-28 sm:size-32", className)}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden>
        <path
          d="M50 2 L92 26 L92 74 L50 98 L8 74 L8 26 Z"
          fill="var(--color-ink)"
          stroke="var(--color-gold)"
          strokeWidth="1.6"
        />
        <path
          d="M50 8 L87 29 L87 71 L50 92 L13 71 L13 29 Z"
          fill="none"
          stroke="var(--color-gold)"
          strokeWidth="0.8"
          opacity="0.5"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-gold">
        {children}
      </div>
    </div>
  );
}

/** Nożyczki — drobny akcent przy nagłówkach. */
export function ScissorsMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={cn("size-7", className)} aria-hidden>
      <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <circle cx="8" cy="25" r="4" />
        <circle cx="24" cy="25" r="4" />
        <path d="M10.6 22.2 24 4M21.4 22.2 8 4" />
      </g>
    </svg>
  );
}
