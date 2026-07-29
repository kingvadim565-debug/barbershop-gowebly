import { ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/layout/logo";
import { Flourish } from "@/components/ui/ornaments";

export default function NotFound() {
  return (
    <main className="paper-grain flex min-h-svh flex-col items-center justify-center bg-paper px-6 text-center">
      <Logo tone="dark" />
      <p className="eyebrow mt-14 mb-3">Błąd 404</p>
      <p className="script text-3xl text-gold sm:text-4xl">Ta strona</p>
      <h1 className="display text-[2.6rem] leading-[0.95] text-balance sm:text-6xl">
        wypadła z grafiku
      </h1>
      <Flourish className="mt-6" />
      <p className="mt-6 max-w-md text-sm leading-relaxed text-muted">
        Adres, który otworzyłeś, nie istnieje. Wróć na stronę główną albo od razu umów
        wizytę.
      </p>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href="/">Strona główna</ButtonLink>
        <ButtonLink href="/rezerwacja" variant="outline">
          Umów wizytę
        </ButtonLink>
      </div>
    </main>
  );
}
