import { Icon } from "@/components/ui/icon";

const PERKS = [
  { icon: "scissors", title: "Włosy", text: "klasyka, skin fade i\u00a0koloryzacja" },
  { icon: "beard", title: "Broda", text: "trymowanie i\u00a0golenie brzytwą" },
  { icon: "team", title: "Twój barber", text: "sam wybierasz, do kogo idziesz" },
  { icon: "calendar", title: "Rezerwacja 24/7", text: "wolne godziny widać od razu" },
] as const;

export function Perks() {
  return (
    <section className="perks" aria-label="Co u nas zrobisz">
      <div className="wrap">
        <ul className="perks__list">
          {PERKS.map((perk) => (
            <li key={perk.title} data-wjazd="">
              <Icon name={perk.icon} />
              <strong>{perk.title}</strong>
              <span>{perk.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
