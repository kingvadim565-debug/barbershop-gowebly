import Image from "next/image";
import { Award, Coffee, ShieldCheck, Timer } from "lucide-react";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/misc";
import { ButtonLink } from "@/components/ui/button";
import { HexBadge, ScissorsMark } from "@/components/ui/ornaments";
import { IMAGES } from "@/lib/seed";

const PILLARS = [
  {
    icon: Timer,
    title: "Termin to termin",
    text: "Nie przyjmujemy więcej, niż jesteśmy w stanie obsłużyć. Średnie opóźnienie: 4 minuty.",
  },
  {
    icon: Award,
    title: "Certyfikowani barberzy",
    text: "Każdy z zespołu ma za sobą minimum 7 lat pracy i szkolenia u mistrzów rzemiosła.",
  },
  {
    icon: ShieldCheck,
    title: "Higiena bez kompromisów",
    text: "Sterylizacja narzędzi po każdym kliencie, jednorazowe ostrza, świeże ręczniki.",
  },
  {
    icon: Coffee,
    title: "Coś więcej niż cięcie",
    text: "Espresso, whisky albo woda z cytryną. Godzina dla siebie, nie kolejka do fotela.",
  },
];

export function About() {
  return (
    <section id="o-nas" className="paper-grain relative bg-paper pt-4 pb-24 lg:pb-32">
      {/* Pieczęć na styku hero i sekcji — jak w klasycznych szyldach barberskich */}
      <div className="relative z-20 flex justify-center">
        <HexBadge className="-mt-16 sm:-mt-20">
          <ScissorsMark className="size-6" />
          <span className="display mt-1 text-[0.6rem] tracking-[0.18em]">Est.</span>
          <span className="display text-lg leading-none">2014</span>
        </HexBadge>
      </div>

      <div className="container-x mt-14 grid gap-16 lg:mt-20 lg:grid-cols-2 lg:items-center lg:gap-24">
        <Reveal className="relative">
          <div className="relative aspect-4/5 overflow-hidden border-8 border-paper shadow-[0_24px_60px_-30px_rgba(23,19,14,0.7)]">
            <Image
              src={IMAGES.about1}
              alt="Wnętrze GoWebly Barber Club"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              unoptimized
            />
          </div>
          <div className="absolute -right-3 -bottom-10 hidden w-48 overflow-hidden border-8 border-paper shadow-[0_18px_40px_-24px_rgba(23,19,14,0.7)] sm:block lg:-right-10 lg:w-60">
            <div className="relative aspect-square">
              <Image
                src={IMAGES.about2}
                alt="Detal stanowiska barberskiego"
                fill
                sizes="240px"
                className="object-cover"
                unoptimized
              />
            </div>
          </div>
          <div className="absolute top-6 -left-3 bg-ink px-5 py-4 text-center lg:-left-10">
            <p className="display gold-foil text-4xl leading-none">11</p>
            <p className="display mt-1 text-[0.6rem] tracking-[0.2em] text-cream/70">
              lat przy fotelu
            </p>
          </div>
        </Reveal>

        <div>
          <SectionHeading
            eyebrow="Kim jesteśmy"
            script="Rzemiosło"
            title={
              <>
                zamiast taśmy
                <br />
                produkcyjnej
              </>
            }
            description="Zaczęliśmy w 2014 od jednego fotela i uporu, żeby robić rzeczy porządnie. Dziś jest nas czworo, a zasada się nie zmieniła: najpierw rozmowa, potem nożyczki."
          />

          <RevealGroup className="mt-12 grid gap-x-8 gap-y-9 sm:grid-cols-2">
            {PILLARS.map(({ icon: Icon, title, text }) => (
              <RevealItem key={title}>
                <Icon className="mb-4 size-5 text-gold" />
                <h3 className="display mb-2 text-lg">{title}</h3>
                <p className="text-sm leading-relaxed text-muted">{text}</p>
              </RevealItem>
            ))}
          </RevealGroup>

          <Reveal delay={0.2} className="mt-12">
            <ButtonLink href="/rezerwacja" variant="outline">
              Poznaj nas na żywo
            </ButtonLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
