"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CircleAlert,
  Scissors,
  User,
} from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Spinner } from "@/components/ui/misc";
import { Money } from "@/components/ui/money";
import { Portrait } from "@/components/ui/portrait";
import { inPhotoOrder } from "@/lib/team-photo";
import type { Barber, BookingWithRelations, PublicUser, Service } from "@/lib/types";
import {
  MONTHS,
  WEEKDAYS,
  cn,
  formatDate,
  minutesToLabel,
  shiftDate,
  weekdayOf,
} from "@/lib/utils";

const STEPS = ["Usługa", "Barber", "Termin", "Dane"] as const;
const EASE = [0.22, 1, 0.36, 1] as const;
const STEP_TITLE = "display text-[1.6rem] sm:text-4xl";

interface Slot {
  time: string;
  available: boolean;
}

/** Wybór z linku: usługa z cennika, termin ze strony głównej albo komplet po zalogowaniu. */
export interface BookingPreset {
  service: string;
  barber: string;
  date: string;
  time: string;
}

interface Props {
  services: Service[];
  barbers: Barber[];
  user: PublicUser | null;
  /** dzisiejsza data w salonie */
  today: string;
  preset: BookingPreset;
}

export function BookingWizard({ services, barbers, user, today, preset }: Props) {
  const router = useRouter();
  const [step, setStep] = useState(() => {
    const missing = [preset.service, preset.barber, preset.time].findIndex((v) => !v);
    return missing === -1 ? STEPS.length - 1 : missing;
  });
  const [serviceId, setServiceId] = useState(preset.service);
  const [barberId, setBarberId] = useState(preset.barber);
  const [date, setDate] = useState(preset.date);
  const [wantedTime, setWantedTime] = useState(preset.time);
  const [notes, setNotes] = useState("");
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [email, setEmail] = useState(user?.email ?? "");

  const [loaded, setLoaded] = useState<{ key: string; slots: Slot[] } | null>(null);
  const [reload, setReload] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<BookingWithRelations | null>(null);

  const service = services.find((s) => s.id === serviceId) ?? null;
  const barber = barbers.find((b) => b.id === barberId) ?? null;

  const days = useMemo(
    () => Array.from({ length: 21 }, (_, i) => shiftDate(today, i)),
    [today],
  );

  const query =
    service && barber && date
      ? new URLSearchParams({ barberId, date, duration: String(service.duration) }).toString()
      : "";

  useEffect(() => {
    if (!query) return;
    const abort = new AbortController();
    fetch(`/api/availability?${query}`, { cache: "no-store", signal: abort.signal })
      .then((res) => res.json())
      .then((data: { slots?: Slot[] }) => setLoaded({ key: query, slots: data.slots ?? [] }))
      .catch(() => {
        if (abort.signal.aborted) return;
        setLoaded({ key: query, slots: [] });
        setError("Nie udało się sprawdzić wolnych godzin. Odśwież stronę.");
      });
    return () => abort.abort();
  }, [query, reload]);

  const loadingSlots = Boolean(query) && loaded?.key !== query;
  const slots = loadingSlots ? [] : (loaded?.slots ?? []);
  // Dłuższa usługa albo inny barber może unieważnić wybraną wcześniej godzinę
  const fits = slots.some((slot) => slot.time === wantedTime && slot.available);
  const time = loadingSlots || fits ? wantedTime : "";

  const complete = [Boolean(service), Boolean(barber), Boolean(date && time)];
  const missing = complete.indexOf(false);
  const maxStep = missing === -1 ? STEPS.length - 1 : missing;
  const current = Math.min(step, maxStep);

  const top = useRef<HTMLDivElement>(null);

  /** Nowy krok zaczyna się od góry, także gdy przycisk był daleko na dole. */
  const goTo = (next: number) => {
    setStep(next);
    if (top.current && top.current.getBoundingClientRect().top < 0)
      top.current.scrollIntoView({ block: "start" });
  };

  const goNext = () => {
    const next = complete.findIndex((done, i) => i > current && !done);
    goTo(next === -1 ? STEPS.length - 1 : next);
  };

  /** Po zalogowaniu gość wraca do tego samego wyboru. */
  const loginHref = `/logowanie?next=${encodeURIComponent(
    `/rezerwacja?${new URLSearchParams({ service: serviceId, barber: barberId, date, time })}`,
  )}`;

  const submit = async () => {
    if (!user) {
      router.push(loginHref);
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
        if (res.status === 409) setReload((n) => n + 1);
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
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-14">
      <div ref={top} className="scroll-mt-24">
        <Stepper step={current} onSelect={goTo} maxStep={maxStep} />

        <div className="mt-10">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={current}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.35, ease: EASE }}
            >
              {current === 0 && (
                <StepServices services={services} value={serviceId} onChange={setServiceId} />
              )}
              {current === 1 && (
                <StepBarbers barbers={barbers} value={barberId} onChange={setBarberId} />
              )}
              {current === 2 && (
                <StepSchedule
                  days={days}
                  barber={barber}
                  date={date}
                  time={time}
                  lostTime={time ? "" : wantedTime}
                  slots={slots}
                  loading={loadingSlots}
                  onDate={setDate}
                  onTime={setWantedTime}
                />
              )}
              {current === 3 && !user && (
                <div>
                  <h2 className={STEP_TITLE}>Zaloguj się</h2>
                  <p className="mt-3 max-w-xl leading-relaxed text-pretty text-muted">
                    Twój wybór zostanie zapamiętany. To strona pokazowa, więc wizyta jest próbna.
                  </p>
                </div>
              )}
              {current === 3 && user && (
                <StepSummary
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

        <div className="mt-10 flex items-center justify-between gap-4 max-lg:sticky max-lg:bottom-0 max-lg:z-10 max-lg:mx-[calc(-1*clamp(1rem,2.3vw,2.5rem))] max-lg:border-t max-lg:border-line max-lg:bg-paper max-lg:px-[clamp(1rem,2.3vw,2.5rem)] max-lg:pt-3 max-lg:pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <Button
            variant="ghost"
            onClick={() => goTo(current - 1)}
            className={cn("px-0!", current === 0 && "invisible")}
          >
            <ArrowLeft className="size-4" />
            Wstecz
          </Button>

          {current < 3 ? (
            <Button onClick={goNext} disabled={!complete[current]}>
              Dalej
              <ArrowRight className="size-4" />
            </Button>
          ) : (
            <Button onClick={submit} disabled={submitting || loadingSlots}>
              {submitting && <Spinner />}
              {user ? "Potwierdź rezerwację" : "Zaloguj się i zarezerwuj"}
            </Button>
          )}
        </div>
      </div>

      <Summary
        service={service}
        barber={barber}
        date={date}
        time={time}
        className={cn(current < STEPS.length - 1 && "max-lg:hidden")}
      />
    </div>
  );
}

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
    <ol className="grid grid-cols-4 gap-2 sm:gap-3">
      {STEPS.map((label, i) => (
        <li key={label}>
          <button
            onClick={() => onSelect(i)}
            disabled={i > maxStep}
            aria-current={i === step ? "step" : undefined}
            className={cn(
              "min-h-11 w-full border-t-4 pt-2.5 text-left text-sm transition-colors duration-300 sm:text-base",
              i <= step ? "border-ink" : "border-line",
              i === step ? "font-semibold" : "text-muted enabled:hover:text-ink",
            )}
          >
            {label}
          </button>
        </li>
      ))}
    </ol>
  );
}

/** Wygląd karty do wyboru: zaznaczona jest czarna. */
const option = (selected: boolean) =>
  cn(
    "rounded-[10px] border transition-colors duration-200",
    selected ? "border-ink bg-ink text-paper" : "border-line hover:border-ink",
  );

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
      <h2 className={STEP_TITLE}>Co dziś robimy?</h2>

      <div className="mt-6 grid gap-3 sm:mt-8 sm:grid-cols-2">
        {services.map((s) => (
          <button
            key={s.id}
            onClick={() => onChange(s.id)}
            aria-pressed={value === s.id}
            className={cn(
              option(value === s.id),
              "grid grid-cols-[5.5rem_minmax(0,1fr)] items-start gap-x-3 p-4 text-left sm:p-5",
            )}
          >
            <Money value={s.price} className="text-[1.625rem]" />
            <span className="-mt-1">
              <span className="block font-bold">{s.name}</span>
              <span
                className={cn(
                  "mt-0.5 block text-sm leading-relaxed",
                  value === s.id ? "text-paper/75" : "text-muted",
                )}
              >
                {minutesToLabel(s.duration)}
                <span className="hidden sm:block">{s.description}</span>
              </span>
            </span>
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
      <h2 className={STEP_TITLE}>Kto ma się tym zająć?</h2>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 lg:grid-cols-4">
        {inPhotoOrder(barbers).map((b) => (
          <button
            key={b.id}
            onClick={() => onChange(b.id)}
            aria-pressed={value === b.id}
            className={cn(option(value === b.id), "flex flex-col overflow-hidden text-left")}
          >
            <Portrait
              barber={b}
              sizes="(min-width: 1024px) 18vw, 65vw"
              eager
              className="aspect-[352/470] w-full"
            />
            <span className="block flex-1 p-3 sm:p-4">
              <span className="block leading-tight font-bold">{b.name}</span>
              <span
                className={cn(
                  "mt-1 block text-sm first-letter:uppercase",
                  value === b.id ? "text-paper/75" : "text-muted",
                )}
              >
                {b.specialties.join(", ")}
              </span>
            </span>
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
  lostTime,
  slots,
  loading,
  onDate,
  onTime,
}: {
  days: string[];
  barber: Barber | null;
  date: string;
  time: string;
  /** wybrana wcześniej godzina, która już nie pasuje */
  lostTime: string;
  slots: Slot[];
  loading: boolean;
  onDate: (d: string) => void;
  onTime: (t: string) => void;
}) {
  return (
    <div>
      <h2 className={STEP_TITLE}>Kiedy Ci pasuje?</h2>

      {/* Trzy pełne tygodnie od dziś, więc każda kolumna to jeden dzień tygodnia */}
      <div className="mt-6 grid grid-cols-7 gap-1.5 sm:mt-8 sm:gap-2">
        {days.slice(0, 7).map((iso) => (
          <span key={iso} aria-hidden className="pb-1 text-center text-sm text-muted">
            {WEEKDAYS[weekdayOf(iso)]}
          </span>
        ))}
        {days.map((iso, i) => {
          const [, month, day] = iso.split("-").map(Number);
          return (
            <button
              key={iso}
              onClick={() => onDate(iso)}
              disabled={!barber?.workdays.includes(weekdayOf(iso))}
              aria-label={formatDate(iso)}
              aria-pressed={date === iso}
              className={cn(
                option(date === iso),
                "flex h-14 flex-col items-center justify-center gap-1 disabled:pointer-events-none disabled:opacity-35 sm:h-16",
              )}
            >
              <span className="display text-xl leading-none sm:text-2xl">{day}</span>
              {(i === 0 || day === 1) && (
                <span className="text-xs leading-none">{MONTHS[month - 1].slice(0, 3)}</span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-8">
        <p className="mb-4 font-medium">
          {date ? formatDate(date) : "Wybierz dzień powyżej"}
        </p>
        {lostTime && !loading && slots.length > 0 && (
          <p role="status" className="mb-4 bg-mist px-4 py-3">
            Godzina {lostTime} nie pasuje do tego wyboru. Wybierz inną.
          </p>
        )}

        {loading ? (
          <div className="flex items-center gap-2 py-10 text-muted">
            <Spinner /> Sprawdzam dostępność…
          </div>
        ) : !date ? null : slots.length === 0 ? (
          <p className="bg-mist px-4 py-6 text-muted">
            Brak wolnych godzin tego dnia. Wybierz inny termin lub innego barbera.
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
            {slots.map((slot) => (
              <button
                key={slot.time}
                onClick={() => slot.available && onTime(slot.time)}
                disabled={!slot.available}
                aria-pressed={time === slot.time}
                className={cn(
                  option(time === slot.time),
                  "h-12 font-medium disabled:pointer-events-none disabled:line-through disabled:opacity-35",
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
  name,
  phone,
  email,
  notes,
  onName,
  onPhone,
  onEmail,
  onNotes,
}: {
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
      <h2 className={STEP_TITLE}>Dane kontaktowe</h2>
      <p className="mt-3 text-muted">
        To strona pokazowa, więc wizyta jest próbna. Telefonu i e-maila nie zapisujemy.
      </p>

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
          hint="Opcjonalnie, np. „boki na 1, góra bez zmian”."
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
  className,
}: {
  service: Service | null;
  barber: Barber | null;
  date: string;
  time: string;
  className?: string;
}) {
  return (
    <aside className={cn("lg:sticky lg:top-28 lg:self-start", className)}>
      <div className="rounded-[10px] bg-mist p-6">
        <p className="mb-2 text-xl font-bold">Twoja wizyta</p>

        <Row icon={<Scissors className="size-4" />} label="Usługa">
          {service ? (
            <>
              <span className="block">{service.name}</span>
              <span className="text-muted">{minutesToLabel(service.duration)}</span>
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
              <span className="text-muted">godz. {time}</span>
            </>
          ) : (
            <span className="text-muted">—</span>
          )}
        </Row>

        <div className="mt-6 flex items-end justify-between gap-4">
          <span className="text-sm leading-none text-muted">Do zapłaty w salonie</span>
          {service ? <Money value={service.price} className="text-2xl" /> : "—"}
        </div>
      </div>

      <p className="mt-4 text-sm leading-relaxed text-muted">
        Wizytę odwołasz bezpłatnie w swoim profilu do 12 godzin przed terminem.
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
    <div className="flex items-start gap-3 border-b border-line py-3.5">
      <span className="mt-0.5 text-muted">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-sm text-muted">{label}</p>
        <div className="mt-0.5">{children}</div>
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
      className="max-w-xl"
    >
      <h2 className="display text-3xl sm:text-5xl">Termin zaklepany</h2>
      <p className="mt-5 text-lg leading-relaxed text-muted">
        To rezerwacja próbna, nikt jej nie zrealizuje. Numer:{" "}
        <strong className="text-ink">{booking.code}</strong>
      </p>

      <div className="mt-8 rounded-[10px] bg-mist p-6">
        <Row icon={<Scissors className="size-4" />} label="Usługa">
          {booking.service?.name}
        </Row>
        <Row icon={<User className="size-4" />} label="Barber">
          {booking.barber?.name}
        </Row>
        <Row icon={<CalendarDays className="size-4" />} label="Termin">
          {formatDate(booking.date)}, godz. {booking.time}
        </Row>
        <div className="mt-6 flex items-end justify-between gap-4">
          <span className="text-sm leading-none text-muted">Do zapłaty w salonie</span>
          <Money value={booking.price} className="text-2xl" />
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href="/profil">Zobacz moje wizyty</ButtonLink>
        <ButtonLink href="/" variant="ghost">
          Wróć na stronę główną
        </ButtonLink>
      </div>
    </motion.div>
  );
}
