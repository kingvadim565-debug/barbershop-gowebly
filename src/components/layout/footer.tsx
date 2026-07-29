import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "./logo";
import { ButtonLink } from "@/components/ui/button";
import { FacebookIcon, InstagramIcon } from "@/components/ui/brand-icons";

const HOURS = [
  { day: "Poniedziałek – Piątek", value: "09:00 – 20:00" },
  { day: "Sobota", value: "09:00 – 16:00" },
  { day: "Niedziela", value: "Nieczynne" },
];

export function Footer() {
  return (
    <footer id="kontakt" className="paper-grain relative border-t-2 border-gold/25 bg-ink-2">
      <div className="container-x py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1.1fr]">
          <div>
            <Logo tone="light" />
            <p className="mt-6 max-w-xs text-sm leading-relaxed text-cream/65">
              Barber club dla ludzi, którzy traktują swój wygląd poważnie, ale bez
              nadęcia. Rzemiosło, dobra kawa i termin, który naprawdę się trzyma.
            </p>
            <div className="mt-6 flex gap-2.5">
              <SocialLink href="https://instagram.com" label="Instagram">
                <InstagramIcon />
              </SocialLink>
              <SocialLink href="https://facebook.com" label="Facebook">
                <FacebookIcon />
              </SocialLink>
            </div>
          </div>

          <div>
            <h3 className="display mb-5 text-xs tracking-[0.24em] text-gold">Serwis</h3>
            <ul className="space-y-3 text-sm text-cream/65">
              {[
                { href: "/#uslugi", label: "Usługi i cennik" },
                { href: "/#barberzy", label: "Nasi barberzy" },
                { href: "/#galeria", label: "Galeria" },
                { href: "/rezerwacja", label: "Rezerwacja online" },
                { href: "/profil", label: "Moje wizyty" },
              ].map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="transition-colors hover:text-gold">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="display mb-5 text-xs tracking-[0.24em] text-gold">Godziny</h3>
            <ul className="space-y-3 text-sm">
              {HOURS.map((h) => (
                <li key={h.day} className="flex flex-col gap-0.5">
                  <span className="text-cream/55">{h.day}</span>
                  <span className="text-cream">{h.value}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="display mb-5 text-xs tracking-[0.24em] text-gold">Kontakt</h3>
            <ul className="space-y-4 text-sm text-cream/65">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-gold" />
                <span>
                  ul. Piękna 14/2
                  <br />
                  00-549 Warszawa
                </span>
              </li>
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-gold" />
                <a href="tel:+48221234567" className="transition-colors hover:text-gold">
                  +48 22 123 45 67
                </a>
              </li>
              <li className="flex gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-gold" />
                <a
                  href="mailto:hello@gowebly.pl"
                  className="transition-colors hover:text-gold"
                >
                  hello@gowebly.pl
                </a>
              </li>
              <li className="flex gap-3">
                <Clock className="mt-0.5 size-4 shrink-0 text-gold" />
                <span>Ostatnia rezerwacja 45 min przed zamknięciem</span>
              </li>
            </ul>
            <ButtonLink href="/rezerwacja" size="sm" className="mt-6">
              Umów wizytę
            </ButtonLink>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-line-dark pt-8 text-xs text-muted-dark sm:flex-row">
          <p>
            © {new Date().getFullYear()} GoWebly Barber Club. Wszystkie prawa zastrzeżone.
          </p>
          <p className="flex gap-5">
            <Link href="/#kontakt" className="transition-colors hover:text-gold">
              Regulamin
            </Link>
            <Link href="/#kontakt" className="transition-colors hover:text-gold">
              Polityka prywatności
            </Link>
          </p>
        </div>
      </div>
    </footer>
  );
}

function SocialLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      aria-label={label}
      className="flex size-10 items-center justify-center border border-line-dark text-cream/60 transition-all duration-300 hover:border-gold hover:bg-gold hover:text-ink"
    >
      {children}
    </a>
  );
}
