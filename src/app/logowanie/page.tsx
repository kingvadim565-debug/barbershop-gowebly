import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-form";
import { Logo } from "@/components/layout/logo";
import { Spinner } from "@/components/ui/misc";
import { BarberPole, Chevron } from "@/components/ui/ornaments";
import { getSession } from "@/lib/auth";
import { DEMO_PASSWORD, IMAGES } from "@/lib/seed";

export const metadata: Metadata = {
  title: "Logowanie",
  description: "Zaloguj się do GoWebly Barber Club i zarządzaj swoimi wizytami.",
};

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getSession()) redirect("/profil");

  return (
    <main className="flex min-h-svh flex-col lg:flex-row">
      <section className="relative hidden bg-ink lg:block lg:w-[46%]">
        <Image
          src={IMAGES.heroAlt}
          alt="Wnętrze GoWebly Barber Club"
          fill
          sizes="46vw"
          priority
          className="object-cover"
          unoptimized
        />
        <div className="absolute inset-0 bg-ink/70" />

        <div className="relative flex h-full flex-col justify-between p-12">
          <Logo tone="light" />

          <div className="text-center">
            <BarberPole className="mx-auto h-16 text-gold" />
            <div className="mt-5 flex items-center justify-center gap-4 text-gold">
              <Chevron direction="left" />
              <p className="script text-3xl text-gold-2">Twoje konto</p>
              <Chevron direction="right" />
            </div>
            <h2 className="display mx-auto mt-3 max-w-sm text-4xl leading-[0.95] text-paper">
              Historia wizyt i termin w dwóch kliknięciach
            </h2>
            <p className="mx-auto mt-5 max-w-sm text-sm leading-relaxed text-cream/70">
              Zalogowani klienci rezerwują średnio w 28 sekund i dostają przypomnienie
              dzień przed wizytą.
            </p>
          </div>

          <p className="display text-center text-[0.65rem] tracking-[0.3em] text-cream/45">
            Warszawa · est. 2014
          </p>
        </div>
      </section>

      <section className="paper-grain flex flex-1 flex-col justify-center bg-paper px-5 py-12 sm:px-10 lg:px-16">
        <div className="mb-10 lg:hidden">
          <Logo tone="dark" />
        </div>

        <div className="flex flex-1 items-center">
          <Suspense
            fallback={
              <div className="flex w-full justify-center py-20 text-muted">
                <Spinner />
              </div>
            }
          >
            <AuthForm />
          </Suspense>
        </div>

        <div className="mt-10 border border-dashed border-sand bg-cream/50 p-5 text-xs leading-relaxed text-muted">
          <p className="display mb-2 text-[0.68rem] tracking-[0.2em] text-ink">
            Konta demonstracyjne
          </p>
          <p>
            Klient: <span className="text-gold-3">demo@gowebly.pl</span> · Administrator:{" "}
            <span className="text-gold-3">admin@gowebly.pl</span>
            <br />
            Hasło do obu: <span className="text-gold-3">{DEMO_PASSWORD}</span>
            <br />
            Nie wpisuj prawdziwych danych: do panelu może tu wejść każdy.
          </p>
        </div>
      </section>
    </main>
  );
}
