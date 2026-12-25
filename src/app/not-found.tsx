import { ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/layout/logo";

export default function NotFound() {
  return (
    <main className="container-x flex min-h-svh flex-col justify-between bg-paper py-6">
      <Logo className="self-start" />
      <div className="py-16">
        <h1 className="section-title text-balance">
          Ta strona wypadła z grafiku
        </h1>
        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/rezerwacja">Umów wizytę</ButtonLink>
          <ButtonLink href="/" variant="outline">
            Strona główna
          </ButtonLink>
        </div>
      </div>
    </main>
  );
}
