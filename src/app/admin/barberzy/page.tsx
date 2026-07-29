import { BarbersManager } from "@/components/admin/barbers-manager";
import { readDB } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminBarbersPage() {
  const db = await readDB();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="display text-2xl">Barberzy</h1>
        <p className="mt-1.5 text-sm text-muted">
          Zespół, grafiki i dostępność. Wyłączenie barbera ukrywa go w rezerwacji online.
        </p>
      </header>

      <BarbersManager initial={db.barbers} />
    </div>
  );
}
