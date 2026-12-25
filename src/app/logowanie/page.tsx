import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth/auth-form";
import { Logo } from "@/components/layout/logo";
import { Spinner } from "@/components/ui/misc";
import { getSession } from "@/lib/auth";
import { DEMO_PASSWORD, IMAGES } from "@/lib/seed";

export const metadata: Metadata = {
  title: "Logowanie",
  description: "Zaloguj się i zarządzaj swoimi wizytami.",
};

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getSession()) redirect("/profil");

  return (
    <main className="flex min-h-svh flex-col lg:flex-row">
      <section className="relative hidden bg-ink lg:block lg:w-[46%]">
        <Image
          src={IMAGES.interior}
          alt="Fotel barberski pod lampami"
          fill
          sizes="46vw"
          priority
          className="object-cover grayscale"
          unoptimized
        />
        <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/20 to-ink/60" />

        <div className="relative flex h-full flex-col justify-between p-12">
          <Logo className="self-start text-paper" />
          <h2 className="display max-w-xl text-5xl text-paper xl:text-6xl">
            Twoje wizyty w jednym miejscu
          </h2>
        </div>
      </section>

      <section className="flex flex-1 flex-col px-5 py-10 sm:px-10 lg:justify-center">
        <div className="mx-auto w-full max-w-md">
          <Logo className="mb-8 lg:hidden" />

          <Suspense
            fallback={
              <div className="flex justify-center py-20 text-muted">
                <Spinner />
              </div>
            }
          >
            <AuthForm />
          </Suspense>

          <div className="mt-8 bg-mist p-5 text-sm leading-relaxed text-muted">
            <p className="mb-1 font-semibold text-ink">Konta demonstracyjne</p>
            <p>
              Klient: <span className="text-ink">demo@gowebly.pl</span>
              <br />
              Administrator: <span className="text-ink">admin@gowebly.pl</span>
              <br />
              Hasło do obu: <span className="text-ink">{DEMO_PASSWORD}</span>
              <br />
              Nie wpisuj prawdziwych danych: do panelu może tu wejść każdy.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
