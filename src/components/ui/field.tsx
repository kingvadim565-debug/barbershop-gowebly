"use client";

import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const control =
  "w-full rounded-[10px] border border-line bg-paper px-4 text-base text-ink " +
  "placeholder:text-muted/70 transition-colors duration-200 " +
  "hover:border-ink focus:border-ink focus:outline-none focus:ring-2 focus:ring-ink/10";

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
        <span className="mb-2 block text-sm font-medium">
          {label}
        </span>
      )}
      {children}
      {error ? (
        <span className="mt-1.5 block text-sm text-red-700">{error}</span>
      ) : hint ? (
        <span className="mt-1.5 block text-sm text-muted">{hint}</span>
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
