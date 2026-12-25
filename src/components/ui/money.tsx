import { cn } from "@/lib/utils";

/** Kwota jak w cenniku: duża liczba i małe „zł” przy jej górnej krawędzi. */
export function Money({ value, className }: { value: number; className?: string }) {
  return (
    <span className={cn("display inline-flex items-start gap-1 leading-[0.8]", className)}>
      {value.toLocaleString("pl-PL")}
      <span className="text-sm leading-none font-medium font-stretch-normal tracking-normal normal-case">
        zł
      </span>
    </span>
  );
}
