"use client";

import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type Variant =
  | "primary"
  | "outline"
  | "outlineLight"
  | "ghost"
  | "dark"
  | "danger";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  /* Złota pieczęć — główne CTA */
  primary:
    "bg-gold text-ink border border-gold hover:bg-gold-2 hover:border-gold-2 shadow-[0_8px_26px_-14px_rgba(138,98,32,0.9)]",
  /* Obrys na jasnym tle */
  outline:
    "border border-ink/25 text-ink hover:border-gold hover:text-gold bg-transparent",
  /* Obrys na zdjęciu / ciemnym tle */
  outlineLight:
    "border border-cream/45 text-cream hover:border-gold hover:text-gold bg-transparent",
  ghost: "text-muted hover:text-ink bg-transparent",
  dark: "bg-ink text-cream border border-ink hover:bg-ink-2",
  danger:
    "bg-transparent text-red-700 border border-red-700/35 hover:bg-red-700/8 hover:border-red-700/60",
};

const SIZES: Record<Size, string> = {
  sm: "h-9 px-4 text-[0.7rem]",
  md: "h-11 px-6 text-xs",
  lg: "h-13 px-9 text-[0.8rem]",
};

const base =
  "inline-flex items-center justify-center gap-2 rounded-none font-display font-medium " +
  "uppercase tracking-[0.18em] transition-all duration-300 active:scale-[0.98] " +
  "disabled:pointer-events-none disabled:opacity-45 whitespace-nowrap select-none";

interface Common {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: Common & ComponentProps<"button">) {
  return (
    <button className={cn(base, VARIANTS[variant], SIZES[size], className)} {...props}>
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: Common & ComponentProps<typeof Link>) {
  return (
    <Link className={cn(base, VARIANTS[variant], SIZES[size], className)} {...props}>
      {children}
    </Link>
  );
}
