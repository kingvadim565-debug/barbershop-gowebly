import Image from "next/image";
import type { ReactNode } from "react";
import { STATUS_META, cn, initials } from "@/lib/utils";
import type { BookingStatus } from "@/lib/types";
import { Flourish } from "./ornaments";

export function SectionHeading({
  eyebrow,
  title,
  script,
  description,
  align = "left",
  tone = "dark",
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  /** Odręczny dopisek nad tytułem — sygnaturowy detal stylu. */
  script?: string;
  description?: string;
  align?: "left" | "center";
  /** `dark` — tekst na kremowym tle, `light` — na ciemnym. */
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <div
      className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}
    >
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      {script && (
        <p className="script -mb-1 text-3xl text-gold sm:text-4xl">{script}</p>
      )}
      <h2
        className={cn(
          "display text-[2.4rem] leading-[0.95] text-balance sm:text-5xl lg:text-[3.6rem]",
          tone === "light" ? "text-paper" : "text-ink",
        )}
      >
        {title}
      </h2>
      {align === "center" && <Flourish className="mt-6" />}
      {description && (
        <p
          className={cn(
            "mt-5 leading-relaxed text-pretty",
            tone === "light" ? "text-cream/75" : "text-muted",
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}

export function StatusBadge({ status }: { status: BookingStatus }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        "display inline-flex items-center gap-1.5 border px-2.5 py-1 text-[10px] tracking-[0.14em]",
        meta.className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", meta.dot)} />
      {meta.label}
    </span>
  );
}

export function Avatar({
  src,
  name,
  size = 40,
  className,
}: {
  src?: string | null;
  name: string;
  size?: number;
  className?: string;
}) {
  if (src) {
    return (
      <Image
        src={src}
        alt={name}
        width={size}
        height={size}
        className={cn("rounded-full object-cover", className)}
        style={{ width: size, height: size }}
        unoptimized
      />
    );
  }
  return (
    <span
      className={cn(
        "display inline-flex items-center justify-center rounded-full bg-gold/15 text-gold-3",
        className,
      )}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {initials(name)}
    </span>
  );
}

export function Stars({ value, size = 14 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`Ocena ${value} z 5`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg
          key={i}
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill={i < Math.round(value) ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth={1.5}
          className={i < Math.round(value) ? "text-gold" : "text-sand"}
        >
          <path d="M12 2.5l2.9 6.06 6.6.9-4.8 4.6 1.2 6.54L12 17.5l-5.9 3.1 1.2-6.54-4.8-4.6 6.6-.9L12 2.5z" />
        </svg>
      ))}
    </span>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center border border-dashed border-sand bg-cream/40 px-6 py-16 text-center">
      {icon && <div className="mb-4 text-gold/60">{icon}</div>}
      <p className="display text-xl">{title}</p>
      {description && <p className="mt-2 max-w-sm text-sm text-muted">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent",
        className,
      )}
      role="status"
      aria-label="Ładowanie"
    />
  );
}
