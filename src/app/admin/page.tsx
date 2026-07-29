import Image from "next/image";
import Link from "next/link";
import {
  ArrowUpRight,
  CalendarCheck,
  CircleAlert,
  Star,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { Avatar, StatusBadge } from "@/components/ui/misc";
import { sortByDateTime, withRelations } from "@/lib/bookings";
import { readDB } from "@/lib/db";
import { computeStats } from "@/lib/stats";
import { PLN, formatDateShort, plural, todayISO } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const [{ stats, daily, byService, byBarber }, db] = await Promise.all([
    computeStats(),
    readDB(),
  ]);

  const today = todayISO();
  const upcoming = await withRelations(
    db.bookings
      .filter((b) => b.date >= today && b.status !== "cancelled")
      .sort((a, b) => sortByDateTime(a, b))
      .slice(0, 6),
  );

  const maxDaily = Math.max(...daily.map((d) => d.value), 1);

  return (
    <div className="space-y-8">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi
          icon={<Wallet className="size-4" />}
          label="Przychód w tym miesiącu"
          value={PLN.format(stats.revenueMonth)}
          hint={`Łącznie: ${PLN.format(stats.revenueTotal)}`}
        />
        <Kpi
          icon={<CalendarCheck className="size-4" />}
          label="Wizyty dzisiaj"
          value={String(stats.today)}
          hint={`${stats.upcoming} zaplanowanych łącznie`}
        />
        <Kpi
          icon={<Users className="size-4" />}
          label="Klienci"
          value={String(stats.clients)}
          hint={`Śr. paragon: ${PLN.format(stats.avgTicket)}`}
        />
        <Kpi
          icon={<Star className="size-4" />}
          label="Średnia ocena"
          value={stats.avgRating.toFixed(1)}
          hint={`Odwołania: ${stats.cancelRate}%`}
        />
      </section>

      {stats.pending > 0 && (
        <div className="flex items-center gap-3 border border-amber-700/35 bg-amber-700/8 px-5 py-4 text-sm text-amber-900">
          <CircleAlert className="size-4 shrink-0" />
          <span>
            {stats.pending}{" "}
            {plural(stats.pending, "rezerwacja czeka", "rezerwacje czekają", "rezerwacji czeka")}{" "}
            na potwierdzenie.
          </span>
          <Link
            href="/admin/rezerwacje"
            className="ml-auto flex shrink-0 items-center gap-1 text-amber-800 underline-offset-4 hover:underline"
          >
            Przejdź
            <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
      )}

      <section className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <Panel
          title="Obrót z ostatnich 14 dni"
          action={
            <span className="flex items-center gap-1.5 text-xs text-emerald-300">
              <TrendingUp className="size-3.5" />
              {PLN.format(daily.reduce((s, d) => s + d.value, 0))}
            </span>
          }
        >
          <div className="flex h-52 items-end gap-1.5 sm:gap-2.5">
            {daily.map((d) => (
              <div key={d.date} className="group flex flex-1 flex-col items-center gap-2">
                <div className="relative flex w-full flex-1 items-end">
                  <div
                    className="w-full bg-gradient-to-t from-gold-3/55 to-gold transition-all duration-500 group-hover:from-gold-3 group-hover:to-gold-2"
                    style={{ height: `${Math.max(4, (d.value / maxDaily) * 100)}%` }}
                    title={`${formatDateShort(d.date)} — ${PLN.format(d.value)}`}
                  />
                </div>
                <span className="text-[9px] text-muted sm:text-[10px]">
                  {d.date.slice(8)}
                </span>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Ranking barberów">
          <ul className="space-y-4">
            {byBarber.map((b, i) => (
              <li key={b.id} className="flex items-center gap-3">
                <span className="w-4 display text-sm text-muted">{i + 1}</span>
                <Image
                  src={b.image}
                  alt={b.name}
                  width={40}
                  height={40}
                  className="size-10 rounded-full object-cover"
                  unoptimized
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm">{b.name}</p>
                  <p className="text-xs text-muted">
                    {b.count} {plural(b.count, "wizyta", "wizyty", "wizyt")}
                  </p>
                </div>
                <span className="shrink-0 text-sm text-gold">{PLN.format(b.revenue)}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.6fr_1fr]">
        <Panel
          title="Najbliższe wizyty"
          action={
            <Link
              href="/admin/rezerwacje"
              className="flex items-center gap-1 text-xs text-gold hover:text-gold-2"
            >
              Wszystkie
              <ArrowUpRight className="size-3.5" />
            </Link>
          }
        >
          {upcoming.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted">
              Brak zaplanowanych wizyt.
            </p>
          ) : (
            <ul className="divide-y divide-sand">
              {upcoming.map((b) => (
                <li key={b.id} className="flex items-center gap-4 py-3.5 first:pt-0">
                  <Avatar name={b.customerName} size={38} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm">{b.customerName}</p>
                    <p className="truncate text-xs text-muted">
                      {b.service?.name} · {b.barber?.name}
                    </p>
                  </div>
                  <div className="hidden text-right sm:block">
                    <p className="text-sm">{formatDateShort(b.date)}</p>
                    <p className="text-xs text-muted">godz. {b.time}</p>
                  </div>
                  <StatusBadge status={b.status} />
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Najpopularniejsze usługi">
          <ul className="space-y-3.5">
            {byService.slice(0, 6).map((s) => {
              const max = byService[0]?.count || 1;
              return (
                <li key={s.id}>
                  <div className="mb-1.5 flex items-baseline justify-between gap-3">
                    <span className="truncate text-sm">{s.name}</span>
                    <span className="shrink-0 text-xs text-muted">{s.count}×</span>
                  </div>
                  <div className="h-1.5 overflow-hidden bg-sand">
                    <div
                      className="h-full bg-gold"
                      style={{ width: `${(s.count / max) * 100}%` }}
                    />
                  </div>
                </li>
              );
            })}
          </ul>
        </Panel>
      </section>
    </div>
  );
}

function Kpi({
  icon,
  label,
  value,
  hint,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint: string;
}) {
  return (
    <div className="border border-sand bg-cream/50 p-5">
      <div className="flex items-center gap-2 text-muted">
        <span className="text-gold">{icon}</span>
        <span className="display text-[0.6rem] tracking-[0.2em]">{label}</span>
      </div>
      <p className="mt-4 display text-3xl">{value}</p>
      <p className="mt-1 text-xs text-muted">{hint}</p>
    </div>
  );
}

function Panel({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="border border-sand bg-cream/50 p-5 sm:p-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 className="display text-lg">{title}</h2>
        {action}
      </div>
      {children}
    </div>
  );
}
