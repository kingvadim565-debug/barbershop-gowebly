"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, CircleAlert, Eye, EyeOff, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Spinner } from "@/components/ui/misc";
import { FacebookIcon, GoogleIcon } from "@/components/ui/brand-icons";
import { useSession } from "@/components/providers/session-provider";
import type { PublicUser } from "@/lib/types";
import { cn, localPath } from "@/lib/utils";

type Mode = "login" | "register" | "phone";

const OAUTH_ERRORS: Record<string, string> = {
  provider: "Ten sposób logowania jest chwilowo niedostępny.",
  cancelled: "Logowanie zostało przerwane.",
  state: "Sesja logowania wygasła. Spróbuj ponownie.",
  token: "Nie udało się potwierdzić tożsamości u dostawcy.",
  profile: "Nie udało się pobrać danych profilu.",
  unknown: "Coś poszło nie tak. Spróbuj ponownie.",
};

export function AuthForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { setUser } = useSession();
  const next = localPath(params.get("next"), "/profil");

  const [mode, setMode] = useState<Mode>("login");
  const [error, setError] = useState<string | null>(
    OAUTH_ERRORS[params.get("error") ?? ""] ?? null,
  );
  const [loading, setLoading] = useState(false);

  const finish = (user: PublicUser) => {
    setUser(user);
    router.push(user.role === "admin" ? "/admin" : next);
    router.refresh();
  };

  const submit = async (url: string, payload: Record<string, unknown>) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Nie udało się zalogować.");
        return null;
      }
      return data;
    } catch {
      setError("Brak połączenia z serwerem.");
      return null;
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-7">
        <h1 className="display text-[1.75rem] sm:text-4xl">
          {mode === "register" ? "Nowe konto" : "Zaloguj się"}
        </h1>
        <p className="mt-3 text-muted">
          Zobaczysz swoje wizyty i umówisz kolejną.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <OAuthButton provider="google" next={next}>
          <GoogleIcon />
          Google
        </OAuthButton>
        <OAuthButton provider="facebook" next={next}>
          <FacebookIcon className="text-[#1877F2]" />
          Facebook
        </OAuthButton>
      </div>

      <div className="my-6 flex items-center gap-4">
        <span className="h-px flex-1 bg-line" />
        <span className="text-sm text-muted">lub</span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mb-5 overflow-hidden"
          >
            <p className="flex items-start gap-2 border border-red-700/30 bg-red-700/8 px-4 py-3 text-sm text-red-800">
              <CircleAlert className="mt-0.5 size-4 shrink-0" />
              {error}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {mode === "phone" ? (
        <PhoneFlow
          loading={loading}
          submit={submit}
          onDone={finish}
          onBack={() => setMode("login")}
        />
      ) : (
        <CredentialsFlow
          mode={mode}
          loading={loading}
          submit={submit}
          onDone={finish}
          onPhone={() => {
            setError(null);
            setMode("phone");
          }}
        />
      )}

      {mode !== "phone" && (
        <p className="mt-3 text-center text-muted">
          {mode === "login" ? "Nie masz jeszcze konta?" : "Masz już konto?"}{" "}
          <button
            onClick={() => {
              setError(null);
              setMode(mode === "login" ? "register" : "login");
            }}
            className="min-h-11 font-semibold text-ink underline decoration-1 underline-offset-4"
          >
            {mode === "login" ? "Zarejestruj się" : "Zaloguj się"}
          </button>
        </p>
      )}
    </div>
  );
}

function OAuthButton({
  provider,
  next,
  children,
}: {
  provider: "google" | "facebook";
  next: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={`/api/auth/oauth/${provider}?next=${encodeURIComponent(next)}`}
      className="flex h-12 items-center justify-center gap-2.5 border border-line font-semibold transition-colors duration-200 hover:border-ink"
    >
      {children}
    </a>
  );
}

/* -------------------------------------------------------------------------- */

type Submit = (url: string, payload: Record<string, unknown>) => Promise<{
  user?: PublicUser;
  demoCode?: string | null;
} | null>;

function CredentialsFlow({
  mode,
  loading,
  submit,
  onDone,
  onPhone,
}: {
  mode: "login" | "register";
  loading: boolean;
  submit: Submit;
  onDone: (user: PublicUser) => void;
  onPhone: () => void;
}) {
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = mode === "login" ? "/api/auth/login" : "/api/auth/register";
    const payload =
      mode === "login" ? { identifier, password } : { name, identifier, password };
    const data = await submit(url, payload);
    if (data?.user) onDone(data.user);
  };

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {mode === "register" && (
        <Field label="Imię i nazwisko">
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Jan Kowalski"
            autoComplete="name"
            required
          />
        </Field>
      )}

      <Field label="E-mail lub telefon">
        <Input
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
          placeholder="jan@example.com"
          autoComplete="username"
          required
        />
      </Field>

      <Field
        label="Hasło"
        hint={mode === "register" ? "Minimum 8 znaków." : undefined}
      >
        <div className="relative">
          <Input
            type={visible ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            className="pr-12"
            required
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Ukryj hasło" : "Pokaż hasło"}
            className="absolute top-0 right-0 flex size-12 items-center justify-center text-muted transition-colors hover:text-ink"
          >
            {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </Field>

      <Button type="submit" size="lg" className="w-full" disabled={loading}>
        {loading && <Spinner />}
        {mode === "login" ? "Zaloguj się" : "Utwórz konto"}
      </Button>

      <button
        type="button"
        onClick={onPhone}
        className="flex min-h-11 w-full items-center justify-center gap-2 text-muted transition-colors hover:text-ink"
      >
        <Smartphone className="size-4" />
        Zaloguj się kodem SMS
      </button>
    </form>
  );
}

/* -------------------------------------------------------------------------- */

function PhoneFlow({
  loading,
  submit,
  onDone,
  onBack,
}: {
  loading: boolean;
  submit: Submit;
  onDone: (user: PublicUser) => void;
  onBack: () => void;
}) {
  const [step, setStep] = useState<"phone" | "code">("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [demoCode, setDemoCode] = useState<string | null>(null);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = await submit("/api/auth/otp/send", { phone });
    if (data) {
      setDemoCode(data.demoCode ?? null);
      setStep("code");
    }
  };

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = await submit("/api/auth/otp/verify", { phone, code });
    if (data?.user) onDone(data.user);
  };

  return (
    <div>
      <button
        onClick={step === "code" ? () => setStep("phone") : onBack}
        className="mb-5 flex min-h-11 items-center gap-2 text-muted transition-colors hover:text-ink"
      >
        <ArrowLeft className="size-4" />
        {step === "code" ? "Zmień numer" : "Wróć do logowania hasłem"}
      </button>

      {step === "phone" ? (
        <form onSubmit={send} className="space-y-4">
          <Field label="Numer telefonu" hint="Wyślemy 6-cyfrowy kod weryfikacyjny.">
            <Input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+48 600 000 000"
              autoComplete="tel"
              required
            />
          </Field>
          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            {loading && <Spinner />}
            Wyślij kod
          </Button>
        </form>
      ) : (
        <form onSubmit={verify} className="space-y-4">
          <Field label="Kod z SMS" hint={`Wysłany na ${phone}`}>
            <Input
              inputMode="numeric"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              placeholder="000000"
              autoComplete="one-time-code"
              className={cn("text-center text-2xl tracking-[0.5em]")}
              required
            />
          </Field>

          {demoCode && (
            <p className="bg-mist px-4 py-3">
              To strona pokazowa, więc SMS nie przyjdzie. Twój kod:{" "}
              <strong className="tracking-widest">{demoCode}</strong>
            </p>
          )}

          <Button type="submit" size="lg" className="w-full" disabled={loading}>
            {loading && <Spinner />}
            Potwierdź i zaloguj
          </Button>
        </form>
      )}
    </div>
  );
}
