"use client";

import Image from "next/image";
import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ButtonLink } from "@/components/ui/button";
import { BarberPole, Chevron, PaintedBottom } from "@/components/ui/ornaments";
import { IMAGES } from "@/lib/seed";

const EASE = [0.22, 1, 0.36, 1] as const;

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "16%"]);
  const crestY = useTransform(scrollYProgress, [0, 1], ["0%", "34%"]);
  const fade = useTransform(scrollYProgress, [0, 0.72], [1, 0]);

  return (
    <section
      ref={ref}
      className="relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-ink pt-24 pb-32"
    >
      {/* z-0, nie -z-10: sekcja nie tworzy kontekstu stosu, więc ujemny
          z-index schowałby zdjęcie za jej własnym tłem. */}
      <motion.div style={{ y: imageY }} className="absolute inset-0 z-0 scale-110">
        <Image
          src={IMAGES.hero}
          alt="Barberzy przy pracy w GoWebly Barber Club"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
          unoptimized
        />
        {/* Przydymienie zdjęcia, żeby złoto godła czytało się jak nadruk */}
        <div className="absolute inset-0 bg-ink/45" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/75 via-transparent to-ink/70" />
      </motion.div>

      <motion.div
        style={{ y: crestY, opacity: fade }}
        className="container-x relative z-10 flex flex-col items-center text-center"
      >
        <motion.div
          initial={{ opacity: 0, y: -14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: EASE }}
          className="text-gold"
        >
          <BarberPole className="h-20 drop-shadow-[0_2px_14px_rgba(0,0,0,0.55)] sm:h-24" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.12 }}
          className="mt-5 flex items-center gap-4 text-gold sm:gap-7"
        >
          <Chevron direction="left" className="hidden sm:block" />
          <h1 className="display gold-foil text-[3.4rem] leading-[0.86] tracking-[0.03em] drop-shadow-[0_3px_18px_rgba(0,0,0,0.5)] sm:text-8xl lg:text-[8.5rem]">
            GoWebly
          </h1>
          <Chevron direction="right" className="hidden sm:block" />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.26 }}
          className="script -mt-1 text-3xl text-gold-2 drop-shadow-[0_2px_10px_rgba(0,0,0,0.55)] sm:-mt-3 sm:text-5xl"
        >
          Barber Club
        </motion.p>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.4 }}
          className="mt-8 flex items-center gap-4 text-cream-2"
        >
          <span className="h-px w-8 bg-gold/60 sm:w-14" />
          <p className="display text-[0.7rem] tracking-[0.4em] sm:text-xs">
            Warszawa · est. 2014
          </p>
          <span className="h-px w-8 bg-gold/60 sm:w-14" />
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.5 }}
          className="mt-7 max-w-lg text-[0.95rem] leading-relaxed text-cream/85 text-pretty"
        >
          Cztery fotele, zero pośpiechu i barberzy, którzy pytają, zanim zetną.
          Rezerwujesz online — resztą zajmujemy się my.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: EASE, delay: 0.6 }}
          className="mt-9 flex w-full flex-col gap-3 sm:w-auto sm:flex-row"
        >
          <ButtonLink href="/rezerwacja" size="lg">
            Zarezerwuj termin
          </ButtonLink>
          <ButtonLink href="/#uslugi" variant="outlineLight" size="lg">
            Cennik usług
          </ButtonLink>
        </motion.div>
      </motion.div>

      <PaintedBottom tone="paper" />
    </section>
  );
}
