"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  CircleAlert,
  Clock,
  PartyPopper,
  Scissors,
  User,
} from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Spinner, Stars } from "@/components/ui/misc";
import type { Barber, BookingWithRelations, PublicUser, Service } from "@/lib/types";
import {
  PLN,
  WEEKDAYS,
  addDays,
  cn,
  formatDate,
  minutesToLabel,
  plural,
  toISODate,
} from "@/lib/utils";

const STEPS = ["Usługa", "Barber", "Termin", "Podsumowanie"] as const;
const EASE = [0.22, 1, 0.36, 1] as const;

interface Props {
  services: Service[];
  barbers: Barber[];
  user: PublicUser | null;
  preselectedService?: string;
  preselectedBarber?: string;
}

export function BookingWizard({
  services,
  barbers,
  user,
  preselectedService,
  preselectedBarber,
}: Props) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [serviceId, setServiceId] = useState(preselectedService ?? "");
  const [barberId, setBarberId] = useState(preselectedBarber ?? "");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [email, setEmail] = useState(user?.email ?? "");

  const [slots, setSlots] = useState<{ time: string; available: boolean }[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<BookingWithRelations | null>(null);

  const service = services.find((s) => s.id === serviceId) ?? null;
  const barber = barbers.find((b) => b.id === barberId) ?? null;

  const days = useMemo(() => {
    const today = new Date();
    return Array.from({ length: 21 }, (_, i) => addDays(today, i));
  }, []);

  const loadSlots = useCallback(async () => {
    if (!barberId || !date || !service) return;
    setLoadingSlots(true);
    try {
      const res = await fetch(
        `/api/availability?barberId=${barberId}&date=${date}&duration=${service.duration}`,
        { cache: "no-store" },
      );
      const data = await res.json();
      setSlots(data.slots ?? []);
    } finally {
      setLoadingSlots(false);
    }
  }, [barberId, date, service]);

  useEffect(() => {
    setTime("");
    void loadSlots();
  }, [loadSlots]);

  const canContinue = [Boolean(service), Boolean(barber), Boolean(date && time), true][step];

  const submit = async () => {
    if (!user) {
      router.push("/logowanie?next=/rezerwacja");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId,
          barberId,
          date,
          time,
          notes,
          customerName: name,
          customerPhone: phone,
          customerEmail: email,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Nie udało się zapisać rezerwacji.");
        if (res.status === 409) void loadSlots();
        return;
      }
      setDone(data.booking);
      router.refresh();
    } catch {
      setError("Brak połączenia z serwerem.");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) return <Confirmation booking={done} />;

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_360px] lg:gap-14">
      <div>
        <Stepper step={step} onSelect={setStep} maxStep={maxReachable(service, barber, date, time)} />

        <div className="mt-10">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              {step === 0 && (
                <StepServices services={services} value={serviceId} onChange={setServiceId} />
              )}
              {step === 1 && (
                <StepBarbers barbers={barbers} value={barberId} onChange={setBarberId} />
              )}
              {step === 2 && (
                <StepSchedule
                  days={days}
                  barber={barber}
                  date={date}
                  time={time}
                  slots={slots}
                  loading={loadingSlots}
                  onDate={setDate}
                  onTime={setTime}
                />
              )}
              {step === 3 && (
                <StepSummary
                  user={user}
                  name={name}
                  phone={phone}
                  email={email}
                  notes={notes}
                  onName={setName}
                  onPhone={setPhone}
                  onEmail={setEmail}
                  onNotes={setNotes}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {error && (
          <p className="mt-6 flex items-start gap-2 border border-red-700/30 bg-red-700/8 px-4 py-3 text-sm text-red-800">
            <CircleAlert className="mt-0.5 size-4 shrink-0" />
            {error}
          </p>
        )}

        <div className="mt-10 flex items-center justify-between gap-4 border-t border-sand pt-6">
          <Button
            variant="ghost"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
          >
            <ArrowLeft className="size-4" />
            Wstecz
          </Button>

          {step < 3 ? (
            <Button onClick={() => setStep((s) => s + 1)} disabled={!canContinue}>
              Dalej
              <ArrowRight className="size-4" />
            </Button>
          ) : (
            <Button onClick={submit} disabled={submitting}>
              {submitting && <Spinner />}
              {user ? "Potwierdź rezerwację" : "Zaloguj się i zarezerwuj"}
            </Button>
          )}
        </div>
      </div>

      <Summary service={service} barber={barber} date={date} time={time} />
    </div>
  );
}

const maxReachable = (
  service: Service | null,
  barber: Barber | null,
  date: string,
  time: string,
) => {
  if (!service) return 0;
  if (!barber) return 1;
  if (!date || !time) return 2;
  return 3;
};

/* -------------------------------------------------------------------------- */

function Stepper({
  step,
  maxStep,
  onSelect,
}: {
  step: number;
  maxStep: number;
  onSelect: (i: number) => void;
}) {
  return (
    <ol className="flex items-center gap-2 sm:gap-3">
      {STEPS.map((label, i) => {
        const state = i === step ? "current" : i < step ? "done" : "todo";
        return (
          <li key={label} className="flex flex-1 items-center gap-2 sm:gap-3">
            <button
              onClick={() => i <= maxStep && onSelect(i)}
              disabled={i > maxStep}
              className="flex min-w-0 flex-1 flex-col gap-2 text-left disabled:cursor-not-allowed"
            >
              <span
                className={cn(
                  "h-0.5 w-full transition-colors duration-500",
                  state === "todo" ? "bg-sand" : "bg-gold",
                )}
              />
              <span className="flex items-center gap-2">
                <span
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] transition-colors duration-300",
                    state === "done" && "bg-gold text-ink",
                    state === "current" && "border border-gold text-gold",
                    state === "todo" && "border border-sand text-muted",
                  )}
                >
                  {state === "done" ? <Check className="size-3" /> : i + 1}
                </span>
                <span
                  className={cn(
                    "truncate text-xs transition-colors duration-300",
                    state === "todo" ? "text-muted" : "text-ink",
                  )}
                >
                  {label}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}

function StepServices({
  services,
  value,
  onChange,
}: {
  services: Service[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div>
      <h2 className="display text-3xl">Co dziś robimy?</h2>
      <p className="mt-2 text-sm text-muted">Ceny i czas trwania są ostateczne.</p>

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {services.map((s) => (
          <button
            key={s.id}
            onClick={() => onChange(s.id)}
            className={cn(
              "group flex gap-4 border p-3 text-left transition-all duration-300",
              value === s.id
                ? "border-gold bg-gold/8"
                : "border-sand bg-paper hover:border-gold",
            )}
          >
            <div className="relative size-20 shrink-0 overflow-hidden">
              <Image
                src={s.image}
                alt={s.name}
                fill
                sizes="80px"
                className="object-cover"
                unoptimized
              />
            </div>
            <div className="min-w-0 flex-1 py-1">
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-sm font-medium">{s.name}</h3>
                <span className="shrink-0 text-sm text-gold">{PLN.format(s.price)}</span>
              </div>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">
                {s.description}
              </p>
              <p className="mt-2 flex items-center gap-1.5 text-[11px] text-muted">
                <Clock className="size-3" />
                {minutesToLabel(s.duration)}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function StepBarbers({
  barbers,
  value,
  onChange,
}: {
  barbers: Barber[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div>
      <h2 className="display text-3xl">Kto ma się tym zająć?</h2>
      <p className="mt-2 text-sm text-muted">
        Każdy z zespołu wykona każdą usługę — wybierz według stylu lub dostępności.
      </p>

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {barbers.map((b) => (
          <button
            key={b.id}
            onClick={() => onChange(b.id)}
            className={cn(
              "flex gap-4 border p-3 text-left transition-all duration-300",
              value === b.id
                ? "border-gold bg-gold/8"
                : "border-sand bg-paper hover:border-gold",
            )}
          >
            <div className="relative size-20 shrink-0 overflow-hidden">
              <Image
                src={b.image}
                alt={b.name}
                fill
                sizes="80px"
                className="object-cover"
                unoptimized
              />
            </div>
            <div className="min-w-0 flex-1 py-1">
              <h3 className="text-sm font-medium">{b.name}</h3>
              <p className="mt-0.5 text-[11px] text-gold">{b.role}</p>
              <div className="mt-2 flex items-center gap-2">
                <Stars value={b.rating} size={12} />
                <span className="text-[11px] text-muted">
                  {b.reviews} {plural(b.reviews, "opinia", "opinie", "opinii")}
                </span>
              </div>
              <div className="mt-2 flex gap-1">
                {WEEKDAYS.map((d, i) => (
                  <span
                    key={d}
                    className={cn(
                      "display flex size-4 items-center justify-center text-[0.55rem]",
                      b.workdays.includes(i)
                        ? "bg-gold/25 text-gold-3"
                        : "bg-cream-2 text-muted/45",
                    )}
                  >
                    {d[0]}
                  </span>
                ))}
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

function StepSchedule({
  days,
  barber,
  date,
  time,
  slots,
  loading,
  onDate,
  onTime,
}: {
  days: Date[];
  barber: Barber | null;
  date: string;
  time: string;
  slots: { time: string; available: boolean }[];
  loading: boolean;
  onDate: (d: string) => void;
  onTime: (t: string) => void;
}) {
  const worksOn = (d: Date) => barber?.workdays.includes(d.getDay()) ?? false;

  return (
    <div>
      <h2 className="display text-3xl">Kiedy Ci pasuje?</h2>
      <p className="mt-2 text-sm text-muted">
        Pokazujemy wyłącznie realnie wolne godziny w grafiku barbera.
      </p>

      <div className="no-scrollbar -mx-1 mt-8 flex gap-2 overflow-x-auto px-1 pb-2">
        {days.map((d) => {
          const iso = toISODate(d);
          const enabled = worksOn(d);
          return (
            <button
              key={iso}
              onClick={() => enabled && onDate(iso)}
              disabled={!enabled}
              className={cn(
                "flex w-16 shrink-0 flex-col items-center gap-1 border py-3 transition-all duration-300",
                date === iso
                  ? "border-gold bg-gold text-ink"
                  : enabled
                    ? "border-sand bg-paper hover:border-gold"
                    : "cursor-not-allowed border-sand/50 bg-cream/40 opacity-40",
              )}
            >
              <span className="text-[10px] tracking-wider uppercase opacity-70">
                {WEEKDAYS[d.getDay()]}
              </span>
              <span className="display text-xl leading-none">{d.getDate()}</span>
              <span className="text-[10px] opacity-60">
                {d.toLocaleDateString("pl-PL", { month: "short" })}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-8">
        <p className="mb-4 flex items-center gap-2 text-xs tracking-wider text-muted uppercase">
          <CalendarDays className="size-3.5" />
          {date ? formatDate(date) : "Wybierz dzień powyżej"}
        </p>

        {loading ? (
          <div className="flex items-center gap-2 py-10 text-sm text-muted">
            <Spinner /> Sprawdzam dostępność…
          </div>
        ) : !date ? null : slots.length === 0 ? (
          <p className="border border-sand bg-cream/50 px-4 py-6 text-sm text-muted">
            Brak wolnych godzin tego dnia. Wybierz inny termin lub innego barbera.
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {slots.map((slot) => (
              <button
                key={slot.time}
                onClick={() => slot.available && onTime(slot.time)}
                disabled={!slot.available}
                className={cn(
                  "border py-3 text-sm transition-all duration-300",
                  time === slot.time
                    ? "border-gold bg-gold text-ink"
                    : slot.available
                      ? "border-sand bg-paper hover:border-gold"
                      : "cursor-not-allowed border-sand/50 text-muted/40 line-through",
                )}
              >
                {slot.time}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StepSummary({
  user,
  name,
  phone,
  email,
  notes,
  onName,
  onPhone,
  onEmail,
  onNotes,
}: {
  user: PublicUser | null;
  name: string;
  phone: string;
  email: string;
  notes: string;
  onName: (v: string) => void;
  onPhone: (v: string) => void;
  onEmail: (v: string) => void;
  onNotes: (v: string) => void;
}) {
  return (
    <div>
      <h2 className="display text-3xl">Dane kontaktowe</h2>
      <p className="mt-2 text-sm text-muted">
        Potrzebujemy ich, żeby potwierdzić wizytę i przypomnieć o niej dzień wcześniej.
      </p>

      {!user && (
        <div className="mt-6 border border-gold/40 bg-gold/10 p-5">
          <p className="text-sm text-gold-2">
            Aby dokończyć rezerwację, zaloguj się lub załóż konto — zajmie to chwilę, a
            wizyty znajdziesz potem w swoim profilu.
          </p>
          <ButtonLink href="/logowanie?next=/rezerwacja" size="sm" className="mt-4">
            Przejdź do logowania
          </ButtonLink>
        </div>
      )}

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Field label="Imię i nazwisko">
          <Input value={name} onChange={(e) => onName(e.target.value)} placeholder="Jan Kowalski" />
        </Field>
        <Field label="Telefon">
          <Input
            type="tel"
            value={phone}
            onChange={(e) => onPhone(e.target.value)}
            placeholder="+48 600 000 000"
          />
        </Field>
        <Field label="E-mail" className="sm:col-span-2">
          <Input
            type="email"
            value={email}
            onChange={(e) => onEmail(e.target.value)}
            placeholder="jan@example.com"
          />
        </Field>
        <Field
          label="Uwagi dla barbera"
          hint="Opcjonalnie — np. „boki na 1, góra bez zmian”."
          className="sm:col-span-2"
        >
          <Textarea
            value={notes}
            onChange={(e) => onNotes(e.target.value)}
            placeholder="Czego mamy się trzymać?"
            maxLength={500}
          />
        </Field>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

function Summary({
  service,
  barber,
  date,
  time,
}: {
  service: Service | null;
  barber: Barber | null;
  date: string;
  time: string;
}) {
  return (
    <aside className="lg:sticky lg:top-28 lg:self-start">
      <div className="border border-sand bg-cream/60 p-6">
        <p className="eyebrow mb-5">Twoja rezerwacja</p>

        <Row icon={<Scissors className="size-4" />} label="Usługa">
          {service ? (
            <>
              <span className="block">{service.name}</span>
              <span className="text-xs text-muted">{minutesToLabel(service.duration)}</span>
            </>
          ) : (
            <span className="text-muted">—</span>
          )}
        </Row>

        <Row icon={<User className="size-4" />} label="Barber">
          {barber ? barber.name : <span className="text-muted">—</span>}
        </Row>

        <Row icon={<CalendarDays className="size-4" />} label="Termin">
          {date && time ? (
            <>
              <span className="block">{formatDate(date)}</span>
              <span className="text-xs text-muted">godz. {time}</span>
            </>
          ) : (
            <span className="text-muted">—</span>
          )}
        </Row>

        <div className="mt-6 flex items-end justify-between border-t border-sand pt-5">
          <span className="text-sm text-muted">Do zapłaty w salonie</span>
          <span className="display gold-foil text-2xl">
            {service ? PLN.format(service.price) : "—"}
          </span>
        </div>
      </div>

      <p className="mt-4 px-1 text-xs leading-relaxed text-muted">
        Rezerwację możesz bezpłatnie odwołać do 12 godzin przed wizytą — z poziomu
        swojego profilu.
      </p>
    </aside>
  );
}

function Row({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3 border-b border-sand py-3.5 last:border-0">
      <span className="mt-0.5 text-gold">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="display text-[0.62rem] tracking-[0.2em] text-muted">{label}</p>
        <div className="mt-1 text-sm">{children}</div>
      </div>
    </div>
  );
}

function Confirmation({ booking }: { booking: BookingWithRelations }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: EASE }}
      className="mx-auto max-w-lg text-center"
    >
      <span className="mx-auto flex size-16 items-center justify-center rounded-full border border-gold/40 bg-gold/12 text-gold">
        <PartyPopper className="size-7" />
      </span>

      <h2 className="mt-8 display text-4xl">Termin zaklepany</h2>
      <p className="mt-3 text-sm text-muted">
        Potwierdzenie wysłaliśmy na Twój adres. Numer rezerwacji:{" "}
        <strong className="text-gold">{booking.code}</strong>
      </p>

      <div className="mt-8 border border-sand bg-cream/60 p-6 text-left">
        <Row icon={<Scissors className="size-4" />} label="Usługa">
          {booking.service?.name}
        </Row>
        <Row icon={<User className="size-4" />} label="Barber">
          {booking.barber?.name}
        </Row>
        <Row icon={<CalendarDays className="size-4" />} label="Termin">
          {formatDate(booking.date)}, godz. {booking.time}
        </Row>
        <div className="mt-5 flex items-center justify-between border-t border-sand pt-5">
          <span className="text-sm text-muted">Do zapłaty w salonie</span>
          <span className="display gold-foil text-2xl">
            {PLN.format(booking.price)}
          </span>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <ButtonLink href="/profil">Zobacz moje wizyty</ButtonLink>
        <Link
          href="/"
          className="display inline-flex h-11 items-center justify-center px-6 text-[0.7rem] tracking-[0.18em] text-muted transition-colors hover:text-ink"
        >
          Wróć na stronę główną
        </Link>
      </div>
    </motion.div>
  );
}
