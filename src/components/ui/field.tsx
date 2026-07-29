"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Pola w duchu formularza z papieru: prostokątne, z cienką ramką. */
const control =
  "w-full rounded-none border border-sand bg-paper px-4 text-sm text-ink " +
  "placeholder:text-muted/65 transition-colors duration-200 " +
  "hover:border-gold/60 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/15";

export function Field({
  label,
  hint,
  error,
  children,
  className,
}: {
  label?: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      {label && (
        <span className="display mb-2 block text-[0.68rem] tracking-[0.2em] text-muted">
          {label}
        </span>
      )}
      {children}
      {error ? (
        <span className="mt-1.5 block text-xs text-red-700">{error}</span>
      ) : hint ? (
        <span className="mt-1.5 block text-xs text-muted">{hint}</span>
      ) : null}
    </label>
  );
}

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(control, "h-12", className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea className={cn(control, "min-h-28 py-3 leading-relaxed", className)} {...props} />
  );
}

export function Select({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <select className={cn(control, "h-12 cursor-pointer", className)} {...props}>
      {children}
    </select>
  );
}
