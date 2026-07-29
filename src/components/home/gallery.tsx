"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { SectionHeading } from "@/components/ui/misc";
import { Reveal } from "@/components/ui/reveal";
import { GALLERY } from "@/lib/seed";
import { cn } from "@/lib/utils";

const TAGS = ["Wszystko", "Fade", "Broda", "Klasyka", "Wnętrze"];

export function Gallery() {
  const [tag, setTag] = useState("Wszystko");
  const [lightbox, setLightbox] = useState<number | null>(null);

  const items = GALLERY.filter((g) => tag === "Wszystko" || g.tag === tag);

  useEffect(() => {
    if (lightbox === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(null);
      if (e.key === "ArrowRight") setLightbox((i) => ((i ?? 0) + 1) % items.length);
      if (e.key === "ArrowLeft")
        setLightbox((i) => ((i ?? 0) - 1 + items.length) % items.length);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [lightbox, items.length]);

  return (
    <section id="galeria" className="paper-grain relative bg-paper py-24 lg:py-32">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            eyebrow="Galeria"
            script="Efekty,"
            title="nie obietnice"
            align="center"
            description="Prawdziwe realizacje z naszych foteli. Bez filtrów i bez retuszu."
          />
        </Reveal>

        <Reveal delay={0.1}>
          <div className="no-scrollbar -mx-5 mt-10 flex gap-2 overflow-x-auto px-5 lg:mx-0 lg:justify-center lg:px-0">
            {TAGS.map((t) => (
              <button
                key={t}
                onClick={() => setTag(t)}
                className={cn(
                  "display shrink-0 border px-5 py-2.5 text-[0.68rem] tracking-[0.2em] transition-all duration-300",
                  tag === t
                    ? "border-gold bg-gold text-ink"
                    : "border-sand text-muted hover:border-gold hover:text-gold",
                )}
              >
                {t}
              </button>
            ))}
          </div>
        </Reveal>

        <motion.div
          layout
          className="mt-10 grid auto-rows-[180px] grid-cols-2 gap-3 sm:auto-rows-[220px] sm:grid-cols-3 lg:auto-rows-[260px] lg:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {items.map((item, index) => (
              <motion.button
                key={item.src}
                layout
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.94 }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                onClick={() => setLightbox(index)}
                className={cn(
                  "group relative overflow-hidden border border-sand",
                  index % 7 === 0 && "sm:col-span-2 sm:row-span-2",
                )}
              >
                <Image
                  src={item.src}
                  alt={item.label}
                  fill
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-108"
                  unoptimized
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-transparent to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-100" />
                <div className="absolute inset-x-4 bottom-4 text-left">
                  <p className="display text-[0.6rem] tracking-[0.2em] text-gold">
                    {item.tag}
                  </p>
                  <p className="mt-0.5 translate-y-1 text-sm text-paper opacity-0 transition-all duration-400 group-hover:translate-y-0 group-hover:opacity-100">
                    {item.label}
                  </p>
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      <AnimatePresence>
        {lightbox !== null && items[lightbox] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-70 flex items-center justify-center bg-ink/96 p-4 backdrop-blur-sm"
            onClick={() => setLightbox(null)}
          >
            <button
              className="absolute top-5 right-5 flex size-11 items-center justify-center rounded-full border border-cream/40 text-cream transition-colors hover:border-gold hover:text-gold"
              onClick={() => setLightbox(null)}
              aria-label="Zamknij"
            >
              <X className="size-5" />
            </button>

            <NavButton
              side="left"
              onClick={(e) => {
                e.stopPropagation();
                setLightbox((i) => ((i ?? 0) - 1 + items.length) % items.length);
              }}
            />
            <NavButton
              side="right"
              onClick={(e) => {
                e.stopPropagation();
                setLightbox((i) => ((i ?? 0) + 1) % items.length);
              }}
            />

            <motion.div
              key={items[lightbox].src}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="relative h-[70vh] w-full max-w-4xl"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={items[lightbox].src.replace("w=1200", "w=1800")}
                alt={items[lightbox].label}
                fill
                sizes="90vw"
                className="object-contain"
                unoptimized
              />
            </motion.div>

            <p className="absolute bottom-8 text-sm text-muted-dark">
              {items[lightbox].label} · {lightbox + 1} / {items.length}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

function NavButton({
  side,
  onClick,
}: {
  side: "left" | "right";
  onClick: (e: React.MouseEvent) => void;
}) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      onClick={onClick}
      aria-label={side === "left" ? "Poprzednie zdjęcie" : "Następne zdjęcie"}
      className={cn(
        "absolute top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full border border-cream/40 text-cream transition-colors hover:border-gold hover:text-gold",
        side === "left" ? "left-3 sm:left-6" : "right-3 sm:right-6",
      )}
    >
      <Icon className="size-5" />
    </button>
  );
}
