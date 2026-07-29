"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { Avatar, EmptyState, Spinner, StatusBadge } from "@/components/ui/misc";
import type { BookingStatus, BookingWithRelations } from "@/lib/types";
import { PLN, STATUS_META, cn, formatDateShort } from "@/lib/utils";

const FILTERS: { id: BookingStatus | "all"; label: string }[] = [
  { id: "all", label: "Wszystkie" },
  { id: "pending", label: "Oczekujące" },
  { id: "confirmed", label: "Potwierdzone" },
  { id: "completed", label: "Zrealizowane" },
  { id: "cancelled", label: "Odwołane" },
];

export function BookingsTable({ initial }: { initial: BookingWithRelations[] }) {
  const [bookings, setBookings] = useState(initial);
  const [filter, setFilter] = useState<BookingStatus | "all">("all");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookings.filter((b) => {
      if (filter !== "all" && b.status !== filter) return false;
      if (!q) return true;
      return [b.customerName, b.customerPhone, b.customerEmail, b.code, b.service?.name, b.barber?.name]
        .filter(Boolean)
        .some((v) => v!.toLowerCase().includes(q));
    });
  }, [bookings, filter, query]);

  const changeStatus = async (id: string, status: BookingStatus) => {
    setBusy(id);
    try {
      const res = await fetch("/api/admin/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status }),
      });
      const data = await res.json();
      if (res.ok) setBookings((prev) => prev.map((b) => (b.id === id ? data.booking : b)));
    } finally {
      setBusy(null);
    }
  };

  const remove = async (id: string) => {
    setBusy(id);
    try {
      const res = await fetch(`/api/admin/bookings?id=${id}`, { method: "DELETE" });
      if (res.ok) setBookings((prev) => prev.filter((b) => b.id !== id));
    } finally {
      setBusy(null);
      setConfirmDelete(null);
    }
  };

  const counts = (id: BookingStatus | "all") =>
    id === "all" ? bookings.length : bookings.filter((b) => b.status === id).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={cn(
                "shrink-0 display border px-3.5 py-2 text-[0.66rem] tracking-[0.16em] transition-all duration-300",
                filter === f.id
                  ? "border-gold bg-gold text-ink"
                  : "border-sand text-muted hover:border-gold hover:text-gold",
              )}
            >
              {f.label}
              <span className="ml-1.5 opacity-60">{counts(f.id)}</span>
            </button>
          ))}
        </div>

        <div className="relative sm:w-72">
          <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Szukaj klienta, numeru, usługi…"
            className="pl-10"
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="size-8" />}
          title="Brak rezerwacji"
          description="Zmień filtr lub wyczyść wyszukiwanie."
        />
      ) : (
        <div className="overflow-hidden border border-sand">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[880px] text-sm">
              <thead className="border-b border-sand bg-cream/70">
                <tr className="text-left display text-[0.6rem] tracking-[0.2em] text-muted">
                  <Th>Klient</Th>
                  <Th>Usługa</Th>
                  <Th>Barber</Th>
                  <Th>Termin</Th>
                  <Th>Kwota</Th>
                  <Th>Status</Th>
                  <Th className="text-right">Akcje</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand">
                <AnimatePresence initial={false}>
                  {visible.map((b) => (
                    <motion.tr
                      key={b.id}
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="transition-colors hover:bg-cream/50"
                    >
                      <Td>
                        <div className="flex items-center gap-3">
                          <Avatar name={b.customerName} size={34} />
                          <div className="min-w-0">
                            <p className="truncate">{b.customerName}</p>
                            <p className="truncate text-xs text-muted">
                              {b.customerPhone || b.customerEmail || `nr ${b.code}`}
                            </p>
                          </div>
                        </div>
                      </Td>
                      <Td>
                        <p className="truncate">{b.service?.name ?? "—"}</p>
                        <p className="text-xs text-muted">{b.duration} min</p>
                      </Td>
                      <Td className="text-muted">{b.barber?.name ?? "—"}</Td>
                      <Td>
                        <p>{formatDateShort(b.date)}</p>
                        <p className="text-xs text-muted">godz. {b.time}</p>
                      </Td>
                      <Td className="text-gold">{PLN.format(b.price)}</Td>
                      <Td>
                        <StatusBadge status={b.status} />
                      </Td>
                      <Td>
                        <div className="flex items-center justify-end gap-2">
                          {busy === b.id ? (
                            <Spinner className="text-muted" />
                          ) : (
                            <>
                              <Select
                                value={b.status}
                                onChange={(e) =>
                                  changeStatus(b.id, e.target.value as BookingStatus)
                                }
                                className="h-9 w-36 text-xs"
                                aria-label="Zmień status"
                              >
                                {(Object.keys(STATUS_META) as BookingStatus[]).map((s) => (
                                  <option key={s} value={s}>
                                    {STATUS_META[s].label}
                                  </option>
                                ))}
                              </Select>

                              {confirmDelete === b.id ? (
                                <div className="flex gap-1">
                                  <Button
                                    variant="danger"
                                    size="sm"
                                    className="px-3"
                                    onClick={() => remove(b.id)}
                                  >
                                    Usuń
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="px-2"
                                    onClick={() => setConfirmDelete(null)}
                                  >
                                    Nie
                                  </Button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => setConfirmDelete(b.id)}
                                  className="p-2 text-muted transition-colors hover:bg-red-700/8 hover:text-red-700"
                                  aria-label="Usuń rezerwację"
                                >
                                  <Trash2 className="size-4" />
                                </button>
                              )}
                            </>
                          )}
                        </div>
                      </Td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

function Th({ children, className }: { children: React.ReactNode; className?: string }) {
  return <th className={cn("px-4 py-3 font-medium", className)}>{children}</th>;
}

function Td({ children, className }: { children: React.ReactNode; className?: string }) {
  return <td className={cn("px-4 py-3.5 align-middle", className)}>{children}</td>;
}
