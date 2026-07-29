"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { Spinner, Stars } from "@/components/ui/misc";
import type { Barber } from "@/lib/types";
import { WEEKDAYS, cn, plural } from "@/lib/utils";

const EMPTY: Omit<Barber, "id" | "rating" | "reviews"> = {
  name: "",
  role: "Barber",
  bio: "",
  image: "",
  specialties: [],
  experience: 1,
  instagram: "",
  workdays: [1, 2, 3, 4, 5],
  hours: { start: "10:00", end: "18:00" },
  active: true,
};

export function BarbersManager({ initial }: { initial: Barber[] }) {
  const [barbers, setBarbers] = useState(initial);
  const [editing, setEditing] = useState<Barber | "new" | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const save = async (form: typeof EMPTY, id?: string) => {
    setBusy("save");
    setError(null);
    try {
      const res = await fetch("/api/admin/barbers", {
        method: id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(id ? { ...form, id } : form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Nie udało się zapisać.");
        return;
      }
      setBarbers((prev) =>
        id ? prev.map((b) => (b.id === id ? data.barber : b)) : [...prev, data.barber],
      );
      setEditing(null);
    } finally {
      setBusy(null);
    }
  };

  const toggleActive = async (barber: Barber) => {
    setBusy(barber.id);
    try {
      const res = await fetch("/api/admin/barbers", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: barber.id, active: !barber.active }),
      });
      const data = await res.json();
      if (res.ok)
        setBarbers((prev) => prev.map((b) => (b.id === barber.id ? data.barber : b)));
    } finally {
      setBusy(null);
    }
  };

  const remove = async (id: string) => {
    setBusy(id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/barbers?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Nie udało się usunąć.");
        return;
      }
      setBarbers((prev) => prev.filter((b) => b.id !== id));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-muted">
          {barbers.length} {plural(barbers.length, "osoba", "osoby", "osób")} w zespole
        </p>
        <Button size="sm" onClick={() => setEditing("new")}>
          <Plus className="size-4" />
          Dodaj barbera
        </Button>
      </div>

      {error && (
        <p className="border border-red-700/30 bg-red-700/8 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence initial={false}>
          {barbers.map((barber) => (
            <motion.article
              key={barber.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              className={cn(
                "border bg-cream/50 p-5 transition-colors",
                barber.active ? "border-sand" : "border-sand/60 opacity-55",
              )}
            >
              <div className="flex items-start gap-4">
                <Image
                  src={barber.image}
                  alt={barber.name}
                  width={56}
                  height={56}
                  className="size-14 object-cover"
                  unoptimized
                />
                <div className="min-w-0 flex-1">
                  <h3 className="truncate display text-lg">{barber.name}</h3>
                  <p className="truncate text-xs text-gold">{barber.role}</p>
                  <div className="mt-1.5 flex items-center gap-2">
                    <Stars value={barber.rating} size={11} />
                    <span className="text-[11px] text-muted">{barber.reviews}</span>
                  </div>
                </div>
              </div>

              <p className="mt-4 line-clamp-2 text-xs leading-relaxed text-muted">
                {barber.bio || "Brak opisu."}
              </p>

              <div className="mt-4 flex gap-1">
                {WEEKDAYS.map((d, i) => (
                  <span
                    key={d}
                    className={cn(
                      "flex size-5 items-center justify-center rounded text-[9px]",
                      barber.workdays.includes(i)
                        ? "bg-gold/15 text-gold"
                        : "bg-cream-2 text-muted/45",
                    )}
                  >
                    {d[0]}
                  </span>
                ))}
                <span className="ml-auto text-[11px] text-muted">
                  {barber.hours.start}–{barber.hours.end}
                </span>
              </div>

              <div className="mt-5 flex items-center gap-2 border-t border-sand pt-4">
                <button
                  onClick={() => toggleActive(barber)}
                  disabled={busy === barber.id}
                  className={cn(
                    "display border px-3 py-1.5 text-[0.62rem] tracking-[0.14em] transition-colors",
                    barber.active
                      ? "border-emerald-800/35 bg-emerald-800/10 text-emerald-800"
                      : "border-sand text-muted",
                  )}
                >
                  {busy === barber.id ? "…" : barber.active ? "Aktywny" : "Nieaktywny"}
                </button>

                <button
                  onClick={() => setEditing(barber)}
                  className="ml-auto p-2 text-muted transition-colors hover:bg-cream hover:text-ink"
                  aria-label={`Edytuj ${barber.name}`}
                >
                  <Pencil className="size-4" />
                </button>
                <button
                  onClick={() => remove(barber.id)}
                  disabled={busy === barber.id}
                  className="p-2 text-muted transition-colors hover:bg-red-700/8 hover:text-red-700"
                  aria-label={`Usuń ${barber.name}`}
                >
                  {busy === barber.id ? <Spinner /> : <Trash2 className="size-4" />}
                </button>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>

      <BarberModal
        editing={editing}
        saving={busy === "save"}
        onClose={() => setEditing(null)}
        onSave={save}
      />
    </div>
  );
}

function BarberModal({
  editing,
  saving,
  onClose,
  onSave,
}: {
  editing: Barber | "new" | null;
  saving: boolean;
  onClose: () => void;
  onSave: (form: typeof EMPTY, id?: string) => void;
}) {
  const existing = editing && editing !== "new" ? editing : null;
  const [form, setForm] = useState<typeof EMPTY>(EMPTY);
  const [specialties, setSpecialties] = useState("");
  const [key, setKey] = useState("");

  // Przeładuj formularz, gdy zmienia się edytowany rekord.
  const currentKey = existing?.id ?? (editing === "new" ? "new" : "");
  if (currentKey !== key) {
    setKey(currentKey);
    setForm(existing ? { ...existing } : EMPTY);
    setSpecialties(existing ? existing.specialties.join(", ") : "");
  }

  const set = <K extends keyof typeof EMPTY>(field: K, value: (typeof EMPTY)[K]) =>
    setForm((f) => ({ ...f, [field]: value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(
      {
        ...form,
        specialties: specialties
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      },
      existing?.id,
    );
  };

  return (
    <Modal
      open={editing !== null}
      title={existing ? "Edytuj barbera" : "Nowy barber"}
      description="Grafik przekłada się bezpośrednio na dostępne terminy w rezerwacji."
      onClose={onClose}
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Imię i nazwisko">
            <Input
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              required
            />
          </Field>
          <Field label="Stanowisko">
            <Input value={form.role} onChange={(e) => set("role", e.target.value)} />
          </Field>
        </div>

        <Field label="Zdjęcie (URL)">
          <Input
            type="url"
            value={form.image}
            onChange={(e) => set("image", e.target.value)}
            placeholder="https://images.unsplash.com/…"
          />
        </Field>

        <Field label="Opis">
          <Textarea value={form.bio} onChange={(e) => set("bio", e.target.value)} />
        </Field>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Specjalizacje" hint="Po przecinku" className="sm:col-span-2">
            <Input
              value={specialties}
              onChange={(e) => setSpecialties(e.target.value)}
              placeholder="Fade, Broda, Klasyka"
            />
          </Field>
          <Field label="Doświadczenie (lata)">
            <Input
              type="number"
              min={0}
              value={form.experience}
              onChange={(e) => set("experience", Number(e.target.value))}
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Instagram">
            <Input
              value={form.instagram}
              onChange={(e) => set("instagram", e.target.value)}
              placeholder="@nick"
            />
          </Field>
          <Field label="Start pracy">
            <Input
              type="time"
              value={form.hours.start}
              onChange={(e) => set("hours", { ...form.hours, start: e.target.value })}
            />
          </Field>
          <Field label="Koniec pracy">
            <Input
              type="time"
              value={form.hours.end}
              onChange={(e) => set("hours", { ...form.hours, end: e.target.value })}
            />
          </Field>
        </div>

        <Field label="Dni pracy">
          <div className="flex flex-wrap gap-2">
            {WEEKDAYS.map((day, i) => (
              <button
                key={day}
                type="button"
                onClick={() =>
                  set(
                    "workdays",
                    form.workdays.includes(i)
                      ? form.workdays.filter((d) => d !== i)
                      : [...form.workdays, i].sort(),
                  )
                }
                className={cn(
                  "display h-10 w-12 border text-[0.65rem] tracking-[0.1em] transition-all",
                  form.workdays.includes(i)
                    ? "border-gold bg-gold text-ink"
                    : "border-sand text-muted hover:border-gold",
                )}
              >
                {day}
              </button>
            ))}
          </div>
        </Field>

        <div className="flex gap-3 pt-2">
          <Button type="submit" disabled={saving}>
            {saving && <Spinner />}
            Zapisz
          </Button>
          <Button type="button" variant="ghost" onClick={onClose}>
            Anuluj
          </Button>
        </div>
      </form>
    </Modal>
  );
}
