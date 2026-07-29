"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Clock } from "lucide-react";
import { SectionHeading } from "@/components/ui/misc";
import { Reveal } from "@/components/ui/reveal";
import type { Service } from "@/lib/types";
import { PLN, cn, minutesToLabel } from "@/lib/utils";

const FILTERS = [
  { id: "all", label: "Wszystko" },
  { id: "wlosy", label: "Włosy" },
  { id: "broda", label: "Broda" },
  { id: "pakiet", label: "Pakiety" },
  { id: "pielegnacja", label: "Pielęgnacja" },
] as const;

export function Services({ services }: { services: Service[] }) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");
  const visible = services.filter((s) => filter === "all" || s.category === filter);

  return (
    <section id="uslugi" className="paper-grain relative bg-cream py-24 lg:py-32">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            eyebrow="Cennik"
            script="Nasze"
            title="usługi"
            align="center"
            description="Ceny i czas trwania są ostateczne — bez dopłat odkrywanych przy kasie."
          />
        </Reveal>

        <Reveal delay={0.1}>
          <div className="no-scrollbar -mx-5 mt-10 flex justify-start gap-2 overflow-x-auto px-5 lg:mx-0 lg:justify-center lg:px-0">
            {FILTERS.map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={cn(
                  "display shrink-0 border px-5 py-2.5 text-[0.68rem] tracking-[0.2em] transition-all duration-300",
                  filter === f.id
                    ? "border-gold bg-gold text-ink"
                    : "border-sand text-muted hover:border-gold hover:text-gold",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </Reveal>

        <motion.div layout className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visible.map((service) => (
              <motion.div
                key={service.id}
                layout
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              >
                <ServiceCard service={service} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}

function ServiceCard({ service }: { service: Service }) {
  return (
    <Link
      href={`/rezerwacja?service=${service.id}`}
      className="group relative flex h-full flex-col border border-sand bg-paper transition-all duration-500 hover:-translate-y-1 hover:border-gold hover:shadow-[0_22px_48px_-28px_rgba(23,19,14,0.55)]"
    >
      <div className="relative aspect-16/10 overflow-hidden">
        <Image
          src={service.image}
          alt={service.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          unoptimized
        />
        <div className="absolute inset-0 bg-ink/15" />
        {service.popular && (
          <span className="display absolute top-0 left-0 bg-gold px-3 py-1.5 text-[0.6rem] tracking-[0.18em] text-ink">
            Bestseller
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="display text-xl leading-tight">{service.name}</h3>
          {/* Kropkowana linia jak w drukowanym cenniku */}
          <span className="mx-2 mb-1 hidden flex-1 border-b border-dotted border-sand sm:block" />
          <span className="display shrink-0 text-xl text-gold-3">
            {PLN.format(service.price)}
          </span>
        </div>

        <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">
          {service.description}
        </p>

        <div className="mt-6 flex items-center justify-between border-t border-line pt-4">
          <span className="flex items-center gap-1.5 text-xs text-muted">
            <Clock className="size-3.5" />
            {minutesToLabel(service.duration)}
          </span>
          <span className="display flex items-center gap-1.5 text-[0.65rem] tracking-[0.18em] text-gold opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            Rezerwuj
            <ArrowRight className="size-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
