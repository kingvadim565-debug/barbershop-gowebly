import { Icon } from "@/components/ui/icon";

const HOURS = [
  { day: "Pon–Pt", value: "9:00–20:00" },
  { day: "Sobota", value: "9:00–16:00" },
  { day: "Niedziela", value: "nieczynne" },
];

export function Footer() {
  return (
    <footer id="kontakt" className="foot" aria-label="Kontakt">
      <div className="wrap">
        <div className="contact">
          <ul>
            <li>
              <Icon name="pin" />
              ul. Piękna 14, 00-549 Warszawa
            </li>
            <li>
              <Icon name="phone" />
              <a href="tel:+48000000000">000 000 000</a>
            </li>
            <li>
              <Icon name="mail" />
              <a href="mailto:kontakt@gowebly.pl">kontakt@gowebly.pl</a>
            </li>
          </ul>
          <dl className="hours" aria-label="Godziny otwarcia">
            {HOURS.map((row) => (
              <div key={row.day}>
                <dt>{row.day}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <div className="ftr">
        <div className="wrap ftr__bottom">
          <span>Strona pokazowa. Osoby, ceny i rezerwacje są przykładowe.</span>
          <span>
            Projekt: <a href="https://www.gowebly.pl/">GoWebly</a>
          </span>
        </div>
      </div>
    </footer>
  );
}
