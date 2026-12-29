"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarDays,
  CalendarPlus,
  Check,
  Clock,
  MapPin,
  Pencil,
  Scissors,
  Star,
  Wallet,
  X,
} from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { Avatar, EmptyState, Spinner, StatusBadge } from "@/components/ui/misc";
import { Money } from "@/components/ui/money";
import { useSession } from "@/components/providers/session-provider";
import type { BookingWithRelations, PublicUser } from "@/lib/types";
import { cn, formatDate, isPast, minutesToLabel, plural } from "@/lib/utils";

type Tab = "upcoming" | "past" | "all";

const TABS: { id: Tab; label: string }[] = [
  { id: "upcoming", label: "Zaplanowane" },
  { id: "past", label: "Byłe" },
  { id: "all", label: "Wszystkie" },
];

export function ProfileView({
  user: initialUser,
  bookings: initialBookings,
}: {
  user: PublicUser;
  bookings: BookingWithRelations[];
}) {
  const { setUser } = useSession();
  const [user, setLocalUser] = useState(initialUser);
  const [bookings, setBookings] = useState(initialBookings);
  const [tab, setTab] = useState<Tab>("upcoming");
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  const upcoming = useMemo(
    () =>
      bookings
        .filter(
          (b) =>
            (b.status === "pending" || b.status === "confirmed") &&
            !isPast(b.date, b.time),
        )
        .sort((a, b) => (`${a.date}${a.time}` < `${b.date}${b.time}` ? -1 : 1)),
    [bookings],
  );

  const past = useMemo(
    () => bookings.filter((b) => !upcoming.includes(b)),
    [bookings, upcoming],
  );

  const visible = tab === "upcoming" ? upcoming : tab === "past" ? past : bookings;

  const completed = bookings.filter((b) => b.status === "completed");
  const spent = completed.reduce((sum, b) => sum + b.price, 0);

  const favourite = useMemo(() => {
    const tally = new Map<string, { name: string; image: string; count: number }>();
    for (const b of bookings) {
      if (!b.barber) continue;
      const entry = tally.get(b.barber.id) ?? {
        name: b.barber.name,
        image: b.barber.image,
        count: 0,
      };
      entry.count += 1;
      tally.set(b.barber.id, entry);
    }
    return [...tally.values()].sort((a, b) => b.count - a.count)[0] ?? null;
  }, [bookings]);

  const patch = async (id: string, payload: Record<string, unknown>) => {
    setBusy(id);
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok)
        setBookings((prev) => prev.map((b) => (b.id === id ? data.booking : b)));
    } finally {
      setBusy(null);
    }
  };

  const saveProfile = async (payload: { name: string; email: string; phone: string }) => {
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (res.ok) {
      setLocalUser(data.user);
      setUser(data.user);
      setEditing(false);
      return null;
    }
    return (data.error as string) ?? "Nie udało się zapisać zmian.";
  };

  return (
    <div className="container-x">
      <header className="flex flex-col gap-6 border-b border-line pb-10 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-5">
          <Avatar src={user.image} name={user.name} size={72} className="shrink-0" />
          <div>
            <h1 className="display text-[1.5rem] leading-none sm:text-4xl">{user.name}</h1>
            <p className="mt-3 flex flex-wrap gap-x-4 text-muted">
              {[user.email, user.phone].filter(Boolean).map((contact) => (
                <span key={contact}>{contact}</span>
              ))}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button variant="outline" size="sm" onClick={() => setEditing((v) => !v)}>
            <Pencil className="size-3.5" />
            Edytuj dane
          </Button>
          <ButtonLink href="/rezerwacja" size="sm">
            <CalendarPlus className="size-4" />
            Nowa wizyta
          </ButtonLink>
        </div>
      </header>

      <AnimatePresence>
        {editing && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <ProfileEditor
              user={user}
              onCancel={() => setEditing(false)}
              onSave={saveProfile}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <section className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          icon={<CalendarDays className="size-4" />}
          label="Zaplanowane"
          value={String(upcoming.length)}
          hint={upcoming[0] ? `Najbliższa: ${formatDate(upcoming[0].date)}` : "Brak terminu"}
        />
        <StatCard
          icon={<Scissors className="size-4" />}
          label="Zrealizowane"
          value={String(completed.length)}
          hint={`${plural(completed.length, "wizyta", "wizyty", "wizyt")} w GoWebly Barber`}
        />
        <StatCard
          icon={<Wallet className="size-4" />}
          label="Wydane"
          value={<Money value={spent} />}
          hint="łącznie w salonie"
        />
        <StatCard
          icon={<Star className="size-4" />}
          label="Ulubiony barber"
          value={favourite ? favourite.name.split(" ")[0] : "—"}
          hint={
            favourite
              ? `${favourite.count} ${plural(favourite.count, "wizyta", "wizyty", "wizyt")}`
              : "jeszcze się okaże"
          }
        />
      </section>

      <section className="mt-14">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="display text-2xl sm:text-3xl">Moje wizyty</h2>
          <div className="flex border border-line max-sm:w-full">
            {TABS.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={cn(
                  "min-h-11 px-4 text-sm font-medium whitespace-nowrap transition-colors duration-200 max-sm:flex-1 max-sm:px-2",
                  tab === t.id ? "bg-ink text-paper" : "text-muted hover:text-ink",
                )}
              >
                {t.label}
                <span className="ml-1.5 font-normal">
                  {t.id === "upcoming"
                    ? upcoming.length
                    : t.id === "past"
                      ? past.length
                      : bookings.length}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.length === 0 ? (
              <EmptyState
                icon={<CalendarDays className="size-8" />}
                title={
                  tab === "upcoming" ? "Brak zaplanowanych wizyt" : "Nic tu jeszcze nie ma"
                }
                description={
                  tab === "upcoming"
                    ? "Wybierz usługę i termin, zajmie to pół minuty."
                    : "Twoje zrealizowane wizyty pojawią się w tym miejscu."
                }
                action={<ButtonLink href="/rezerwacja">Umów wizytę</ButtonLink>}
              />
            ) : (
              visible.map((booking) => (
                <motion.div
                  key={booking.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.3 }}
                >
                  <BookingCard
                    booking={booking}
                    busy={busy === booking.id}
                    onCancel={() => patch(booking.id, { action: "cancel" })}
                    onRate={(rating) => patch(booking.id, { action: "rate", rating })}
                  />
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </section>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

function StatCard({
  icon,
  label,
  value,
  hint,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  hint: string;
}) {
  return (
    <div className="bg-mist p-4 sm:p-5">
      <div className="flex items-center gap-2 text-muted">
        <span className="max-sm:hidden">{icon}</span>
        {label}
      </div>
      <p className="display mt-5 truncate text-2xl leading-none xl:text-3xl">{value}</p>
      <p className="mt-2 text-sm text-muted">{hint}</p>
    </div>
  );
}

function BookingCard({
  booking,
  busy,
  onCancel,
  onRate,
}: {
  booking: BookingWithRelations;
  busy: boolean;
  onCancel: () => void;
  onRate: (rating: number) => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const past = isPast(booking.date, booking.time);
  const cancellable = !past && booking.status !== "cancelled" && booking.status !== "completed";
  const rateable = past && booking.status !== "cancelled" && booking.rating === null;

  return (
    <article className="group grid gap-5 border border-line bg-paper p-4 transition-colors duration-300 hover:border-ink sm:grid-cols-[104px_1fr_auto] sm:items-center sm:p-5">
      <div className="relative hidden aspect-square overflow-hidden sm:block">
        <Image
          src={booking.barber?.image ?? booking.service?.image ?? ""}
          alt={booking.barber?.name ?? ""}
          fill
          sizes="104px"
          className="object-cover object-top grayscale"
          unoptimized
        />
      </div>

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <h3 className="text-xl font-bold">{booking.service?.name ?? "Usługa"}</h3>
          <StatusBadge status={booking.status} />
        </div>

        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-muted">
          <span className="flex items-center gap-1.5">
            <CalendarDays className="size-4" />
            {formatDate(booking.date)}, {booking.time}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="size-4" />
            {minutesToLabel(booking.duration)}
          </span>
          <span className="flex items-center gap-1.5">
            <Scissors className="size-4" />
            {booking.barber?.name ?? "—"}
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin className="size-4" />
            Piękna 14
          </span>
        </div>

        {booking.notes && (
          <p className="mt-3 bg-mist px-3 py-2 text-muted">
            „{booking.notes}”
          </p>
        )}

        {booking.rating !== null && (
          <p className="mt-3 flex items-center gap-1.5">
            <Star className="size-4 fill-ink" />
            Twoja ocena: {booking.rating}/5
          </p>
        )}

        {rateable && (
          <div className="mt-1 flex items-center">
            <span className="mr-1 text-muted">Oceń wizytę:</span>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                onClick={() => onRate(n)}
                disabled={busy}
                aria-label={`Oceń na ${n}`}
                className="flex h-11 w-9 items-center justify-center text-muted transition-colors hover:text-ink"
              >
                <Star className="size-5" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-3 border-t border-line pt-4 sm:flex-col sm:items-end sm:border-0 sm:pt-0">
        <div className="sm:text-right">
          <Money value={booking.price} className="text-2xl" />
          <p className="mt-1.5 text-sm text-muted">nr {booking.code}</p>
        </div>

        {cancellable &&
          (confirming ? (
            <div className="flex gap-1.5">
              <Button
                variant="danger"
                size="sm"
                onClick={onCancel}
                disabled={busy}
                className="px-3"
              >
                {busy ? <Spinner /> : <Check className="size-3.5" />}
                Odwołaj
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setConfirming(false)}
                className="px-3"
              >
                <X className="size-3.5" />
              </Button>
            </div>
          ) : (
            <Button variant="outline" size="sm" onClick={() => setConfirming(true)}>
              Odwołaj wizytę
            </Button>
          ))}
      </div>
    </article>
  );
}

function ProfileEditor({
  user,
  onCancel,
  onSave,
}: {
  user: PublicUser;
  onCancel: () => void;
  onSave: (payload: {
    name: string;
    email: string;
    phone: string;
  }) => Promise<string | null>;
}) {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email ?? "");
  const [phone, setPhone] = useState(user.phone ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(await onSave({ name, email, phone }));
    setSaving(false);
  };

  return (
    <form
      onSubmit={submit}
      className="mt-8 bg-mist p-6"
    >
      <h2 className="mb-5 text-xl font-bold">Dane kontaktowe</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Imię i nazwisko">
          <Input value={name} onChange={(e) => setName(e.target.value)} required />
        </Field>
        <Field label="E-mail">
          <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Telefon">
          <Input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </Field>
      </div>

      {error && <p className="mt-4 text-sm text-red-700">{error}</p>}

      <div className="mt-6 flex gap-3">
        <Button type="submit" size="sm" disabled={saving}>
          {saving && <Spinner />}
          Zapisz zmiany
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={onCancel}>
          Anuluj
        </Button>
      </div>
    </form>
  );
}
