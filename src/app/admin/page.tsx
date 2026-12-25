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
import { Money } from "@/components/ui/money";
import { sortByDateTime, withRelations } from "@/lib/bookings";
import { readDB } from "@/lib/db";
import { computeStats } from "@/lib/stats";
import { PLN, cn, formatDateShort, plural, todayISO } from "@/lib/utils";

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

  const best = daily.reduce((top, d) => (d.value > top.value ? d : top));
  const maxDaily = Math.max(best.value, 1);

  return (
    <div className="space-y-4">
      <h1 className="display mb-6 text-3xl">Pulpit</h1>

      <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Kpi
          icon={<Wallet className="size-4" />}
          label="Przychód w tym miesiącu"
          value={<Money value={stats.revenueMonth} />}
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
        <div className="flex items-center gap-3 bg-amber-100 px-5 py-4 text-amber-950">
          <CircleAlert className="size-4 shrink-0" />
          <span>
            {stats.pending}{" "}
            {plural(stats.pending, "rezerwacja czeka", "rezerwacje czekają", "rezerwacji czeka")}{" "}
            na potwierdzenie.
          </span>
          <Link
            href="/admin/rezerwacje"
            className="-my-3 ml-auto flex min-h-11 shrink-0 items-center gap-1 font-semibold underline-offset-4 hover:underline"
          >
            Przejdź
            <ArrowUpRight className="size-3.5" />
          </Link>
        </div>
      )}

      <section className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Panel
          title="Obrót z ostatnich 14 dni"
          action={
            <span className="flex items-center gap-1.5 text-sm font-medium">
              <TrendingUp className="size-3.5" />
              {PLN.format(daily.reduce((s, d) => s + d.value, 0))}
            </span>
          }
        >
          {/* Kwota stoi nad najlepszym dniem, a po najechaniu nad wskazanym */}
          <ul className="group/chart flex h-56 pt-6">
            {daily.map((d) => (
              <li key={d.date} className="group flex flex-1 flex-col text-center">
                <div className="flex flex-1 items-end border-b border-line px-[12%]">
                  <div
                    className="relative w-full bg-ink"
                    style={{ height: `${(d.value / maxDaily) * 100}%` }}
                  >
                    <span
                      className={cn(
                        "absolute bottom-full left-1/2 mb-1 -translate-x-1/2 bg-mist px-1 text-sm font-medium whitespace-nowrap transition-opacity duration-200 group-hover:opacity-100!",
                        d === best ? "group-hover/chart:opacity-0" : "opacity-0",
                      )}
                    >
                      {PLN.format(d.value)}
                    </span>
                  </div>
                </div>
                <span className="pt-2 text-xs text-muted">
                  <span className="sr-only">{formatDateShort(d.date)}</span>
                  <span aria-hidden>{d.date.slice(8)}</span>
                </span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Ranking barberów">
          <ul className="space-y-4">
            {byBarber.map((b, i) => (
              <li key={b.id} className="flex items-center gap-3">
                <span className="display w-5 text-lg">{i + 1}</span>
                <Image
                  src={b.image}
                  alt={b.name}
                  width={40}
                  height={40}
                  className="size-10 rounded-full object-cover grayscale"
                  unoptimized
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{b.name}</p>
                  <p className="text-sm text-muted">
                    {b.count} {plural(b.count, "wizyta", "wizyty", "wizyt")}
                  </p>
                </div>
                <span className="shrink-0 font-medium">{PLN.format(b.revenue)}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </section>

      <section className="grid grid-cols-[minmax(0,1fr)] gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Panel
          title="Najbliższe wizyty"
          action={
            <Link
              href="/admin/rezerwacje"
              className="-my-3 flex min-h-11 items-center gap-1 text-sm font-medium underline-offset-4 hover:underline"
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
            <ul className="divide-y divide-line">
              {upcoming.map((b) => (
                <li key={b.id} className="flex items-center gap-4 py-3.5 first:pt-0">
                  <Avatar name={b.customerName} size={38} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{b.customerName}</p>
                    <p className="truncate text-sm text-muted">
                      {b.service?.name} · {b.barber?.name}
                    </p>
                    <p className="text-sm text-muted sm:hidden">
                      {formatDateShort(b.date)}, {b.time}
                    </p>
                  </div>
                  <div className="hidden text-right sm:block">
                    <p>{formatDateShort(b.date)}</p>
                    <p className="text-sm text-muted">godz. {b.time}</p>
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
                    <span className="truncate">{s.name}</span>
                    <span className="shrink-0 text-sm text-muted">{s.count}×</span>
                  </div>
                  <div className="h-1.5 overflow-hidden bg-line">
                    <div
                      className="h-full bg-ink"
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
  value: React.ReactNode;
  hint: string;
}) {
  return (
    <div className="flex flex-col bg-mist p-4 sm:p-5">
      <div className="flex items-center gap-2 text-muted max-sm:mb-auto">
        <span className="max-sm:hidden">{icon}</span>
        {label}
      </div>
      <p className="display mt-5 text-2xl leading-none sm:text-3xl">{value}</p>
      <p className="mt-2 text-sm text-muted">{hint}</p>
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
    <div className="bg-mist p-5 sm:p-6">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h2 className="text-lg font-bold">{title}</h2>
        {action}
      </div>
      {children}
    </div>
  );
}
