import { ClientsTable, type ClientRow } from "@/components/admin/clients-table";
import { toAdminView } from "@/lib/auth";
import { readDB } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminClientsPage() {
  const db = await readDB();

  const rows: ClientRow[] = db.users
    .map((user) => {
      const bookings = db.bookings.filter((b) => b.userId === user.id);
      return {
        ...toAdminView(user),
        bookingsCount: bookings.length,
        spent: bookings
          .filter((b) => b.status === "completed")
          .reduce((sum, b) => sum + b.price, 0),
      };
    })
    .sort((a, b) => b.spent - a.spent);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="display text-2xl">Klienci</h1>
        <p className="mt-1.5 text-sm text-muted">
          Konta, historia wydatków i uprawnienia dostępu do panelu.
        </p>
      </header>

      <ClientsTable initial={rows} />
    </div>
  );
}
