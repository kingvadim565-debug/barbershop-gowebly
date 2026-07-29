import { ServicesManager } from "@/components/admin/services-manager";
import { readDB } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminServicesPage() {
  const db = await readDB();

  return (
    <div className="space-y-6">
      <header>
        <h1 className="display text-2xl">Usługi</h1>
        <p className="mt-1.5 text-sm text-muted">
          Cennik widoczny na stronie głównej i w rezerwacji online.
        </p>
      </header>

      <ServicesManager initial={db.services} />
    </div>
  );
}
