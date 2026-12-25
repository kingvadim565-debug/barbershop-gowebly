"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Avatar, SectionHeading, Stars } from "@/components/ui/misc";
import { Flourish } from "@/components/ui/ornaments";
import { Reveal } from "@/components/ui/reveal";
import { REVIEWS } from "@/lib/seed";
import { cn } from "@/lib/utils";

export function Testimonials() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % REVIEWS.length), 6000);
    return () => clearInterval(timer);
  }, [paused]);

  const review = REVIEWS[index];

  return (
    <section id="opinie" className="paper-grain relative bg-paper py-24 lg:py-32">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            eyebrow="Opinie"
            script="Mówią o nas"
            title="Nasi klienci"
            description="Opinie przykładowe, napisane na potrzeby pokazu."
            align="center"
          />
        </Reveal>

        <Reveal delay={0.1}>
          <div
            className="relative mx-auto mt-14 max-w-3xl"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <span
              className="script pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 text-[7rem] leading-none text-gold/18 select-none"
              aria-hidden
            >
              &ldquo;
            </span>

            <div className="relative min-h-68 sm:min-h-60">
              <AnimatePresence mode="wait">
                <motion.figure
                  key={review.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 flex flex-col items-center text-center"
                >
                  <blockquote className="display text-2xl leading-tight text-balance sm:text-[2.1rem]">
                    {review.text}
                  </blockquote>
                  <figcaption className="mt-8 flex flex-col items-center gap-3">
                    <Avatar src={review.avatar} name={review.author} size={54} />
                    <div>
                      <p className="display text-sm tracking-[0.12em]">{review.author}</p>
                      <p className="mt-0.5 text-xs text-muted">
                        {review.service} · {review.date}
                      </p>
                    </div>
                    <Stars value={review.rating} />
                  </figcaption>
                </motion.figure>
              </AnimatePresence>
            </div>

            <Flourish className="mt-6" />

            <div className="mt-6 flex items-center justify-center gap-2">
              {REVIEWS.map((r, i) => (
                <button
                  key={r.id}
                  onClick={() => setIndex(i)}
                  aria-label={`Opinia ${i + 1}`}
                  className={cn(
                    "h-1 transition-all duration-400",
                    i === index ? "w-8 bg-gold" : "w-2 bg-sand hover:bg-muted",
                  )}
                />
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
