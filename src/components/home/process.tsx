import { SectionHeading } from "@/components/ui/misc";
import { Reveal, RevealGroup, RevealItem } from "@/components/ui/reveal";

const STEPS = [
  {
    number: "I",
    title: "Wybierasz usługę",
    text: "Cennik jest jawny — widzisz cenę i czas trwania, zanim klikniesz cokolwiek.",
  },
  {
    number: "II",
    title: "Wybierasz barbera i termin",
    text: "Kalendarz pokazuje tylko realnie wolne godziny. Bez telefonów i czekania na SMS.",
  },
  {
    number: "III",
    title: "Potwierdzamy w 15 minut",
    text: "Dostajesz potwierdzenie i przypomnienie dzień wcześniej. Zmiana terminu w dwóch kliknięciach.",
  },
  {
    number: "IV",
    title: "Siadasz w fotelu",
    text: "Konsultacja, kawa, praca. Wychodzisz z fryzurą, którą ułożysz sam następnego dnia.",
  },
];

export function Process() {
  return (
    <section className="paper-grain relative bg-cream py-24 lg:py-32">
      <div className="container-x">
        <Reveal>
          <SectionHeading
            eyebrow="Jak to działa"
            script="Cztery kroki,"
            title="zero dzwonienia"
            align="center"
          />
        </Reveal>

        <RevealGroup className="mt-16 grid gap-px border border-sand bg-sand sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step) => (
            <RevealItem key={step.number} className="group bg-paper">
              <div className="h-full p-8 transition-colors duration-500 group-hover:bg-cream/60">
                <span className="display block text-5xl text-sand transition-colors duration-500 group-hover:text-gold">
                  {step.number}
                </span>
                <h3 className="display mt-6 text-lg">{step.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted">{step.text}</p>
              </div>
            </RevealItem>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
