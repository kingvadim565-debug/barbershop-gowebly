import { BookingsTable } from "@/components/admin/bookings-table";
import { sortByDateTime, withRelations } from "@/lib/bookings";
import { readDB } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminBookingsPage() {
  const db = await readDB();
  const sorted = [...db.bookings].sort((a, b) => sortByDateTime(a, b, -1));

  return (
    <div className="space-y-6">
      <header>
        <h1 className="display text-2xl">Rezerwacje</h1>
        <p className="mt-1.5 text-sm text-muted">
          Potwierdzaj, rozliczaj i odwołuj wizyty. Zmiana statusu działa natychmiast.
        </p>
      </header>

      <BookingsTable initial={await withRelations(sorted)} />
    </div>
  );
}
