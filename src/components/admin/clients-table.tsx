"use client";

import { useMemo, useState } from "react";
import { Search, ShieldCheck, User } from "lucide-react";
import { Input } from "@/components/ui/field";
import { Avatar, EmptyState, Spinner } from "@/components/ui/misc";
import { useSession } from "@/components/providers/session-provider";
import type { PublicUser, Role } from "@/lib/types";
import { PLN, cn, formatDateShort, plural } from "@/lib/utils";

export interface ClientRow extends PublicUser {
  bookingsCount: number;
  spent: number;
}

const PROVIDER_LABEL: Record<string, string> = {
  credentials: "E-mail",
  phone: "Telefon",
  google: "Google",
  facebook: "Facebook",
};

export function ClientsTable({ initial }: { initial: ClientRow[] }) {
  const { user: me } = useSession();
  const [rows, setRows] = useState(initial);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState<string | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      [r.name, r.email, r.phone].filter(Boolean).some((v) => v!.toLowerCase().includes(q)),
    );
  }, [rows, query]);

  const toggleRole = async (row: ClientRow) => {
    const role: Role = row.role === "admin" ? "user" : "admin";
    setBusy(row.id);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: row.id, role }),
      });
      if (res.ok) setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, role } : r)));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-4">
        <p className="text-muted">
          {rows.length} {plural(rows.length, "konto", "konta", "kont")} w bazie
        </p>
        <div className="relative sm:w-72">
          <Search className="absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Szukaj klienta…"
            className="pl-10"
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState title="Brak wyników" description="Spróbuj innej frazy." />
      ) : (
        <div className="border border-line">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px]">
              <thead className="border-b border-line bg-mist">
                <tr className="text-left text-sm text-muted">
                  <th className="px-4 py-3 font-medium">Klient</th>
                  <th className="px-4 py-3 font-medium">Kontakt</th>
                  <th className="px-4 py-3 font-medium">Logowanie</th>
                  <th className="px-4 py-3 font-medium">Wizyty</th>
                  <th className="px-4 py-3 font-medium">Wydane</th>
                  <th className="px-4 py-3 font-medium">Od</th>
                  <th className="px-4 py-3 text-right font-medium">Rola</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {visible.map((row) => (
                  <tr key={row.id} className="transition-colors hover:bg-mist">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar src={row.image} name={row.name} size={34} />
                        <span className="truncate">{row.name}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-muted">
                      <p className="truncate">{row.email ?? "—"}</p>
                      <p className="truncate text-sm">{row.phone ?? ""}</p>
                    </td>
                    <td className="px-4 py-3.5 text-muted">
                      {PROVIDER_LABEL[row.provider] ?? row.provider}
                    </td>
                    <td className="px-4 py-3.5">{row.bookingsCount}</td>
                    <td className="px-4 py-3.5 font-medium">{PLN.format(row.spent)}</td>
                    <td className="px-4 py-3.5 text-muted">
                      {formatDateShort(row.createdAt.slice(0, 10))}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex justify-end">
                        <button
                          onClick={() => toggleRole(row)}
                          disabled={busy === row.id || row.id === me?.id}
                          title={
                            row.id === me?.id
                              ? "Nie możesz zmienić własnej roli"
                              : "Przełącz rolę"
                          }
                          className={cn(
                            "flex min-h-11 items-center gap-2 border px-4 text-sm font-medium transition-colors disabled:opacity-50",
                            row.role === "admin"
                              ? "border-ink bg-ink text-paper"
                              : "border-line text-muted hover:border-ink",
                          )}
                        >
                          {busy === row.id ? (
                            <Spinner />
                          ) : row.role === "admin" ? (
                            <ShieldCheck className="size-3.5" />
                          ) : (
                            <User className="size-3.5" />
                          )}
                          {row.role === "admin" ? "Administrator" : "Klient"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
