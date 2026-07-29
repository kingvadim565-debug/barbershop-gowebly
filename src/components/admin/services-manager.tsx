"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Clock, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { Spinner } from "@/components/ui/misc";
import type { Service } from "@/lib/types";
import { PLN, cn, minutesToLabel, plural } from "@/lib/utils";

const CATEGORIES: { id: Service["category"]; label: string }[] = [
  { id: "wlosy", label: "Włosy" },
  { id: "broda", label: "Broda" },
  { id: "pakiet", label: "Pakiet" },
  { id: "pielegnacja", label: "Pielęgnacja" },
];

type Form = Omit<Service, "id">;

const EMPTY: Form = {
  name: "",
  description: "",
  price: 80,
  duration: 45,
  category: "wlosy",
  popular: false,
  image: "",
};

export function ServicesManager({ initial }: { initial: Service[] }) {
  const [services, setServices] = useState(initial);
  const [editing, setEditing] = useState<Service | "new" | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const save = async (form: Form, id?: string) => {
    setBusy("save");
    setError(null);
    try {
      const res = await fetch("/api/admin/services", {
        method: id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(id ? { ...form, id } : form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Nie udało się zapisać.");
        return;
      }
      setServices((prev) =>
        id ? prev.map((s) => (s.id === id ? data.service : s)) : [...prev, data.service],
      );
      setEditing(null);
    } finally {
      setBusy(null);
    }
  };

  const remove = async (id: string) => {
    setBusy(id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/services?id=${id}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Nie udało się usunąć.");
        return;
      }
      setServices((prev) => prev.filter((s) => s.id !== id));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-muted">
          {services.length} {plural(services.length, "usługa", "usługi", "usług")} w cenniku
        </p>
        <Button size="sm" onClick={() => setEditing("new")}>
          <Plus className="size-4" />
          Dodaj usługę
        </Button>
      </div>

      {error && (
        <p className="border border-red-700/30 bg-red-700/8 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence initial={false}>
          {services.map((service) => (
            <motion.article
              key={service.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97 }}
              className="overflow-hidden border border-sand bg-cream/50"
            >
              <div className="relative aspect-16/9">
                <Image
                  src={service.image}
                  alt={service.name}
                  fill
                  sizes="(max-width: 640px) 100vw, 33vw"
                  className="object-cover"
                  unoptimized
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink-2 to-transparent" />
                {service.popular && (
                  <span className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-gold px-2 py-1 text-[10px] font-semibold text-ink">
                    <Star className="size-3 fill-ink" />
                    Popularna
                  </span>
                )}
              </div>

              <div className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="display text-lg leading-snug">{service.name}</h3>
                  <span className="shrink-0 text-sm text-gold">
                    {PLN.format(service.price)}
                  </span>
                </div>

                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-muted">
                  {service.description || "Brak opisu."}
                </p>

                <div className="mt-4 flex items-center gap-3 text-[11px] text-muted">
                  <span className="flex items-center gap-1">
                    <Clock className="size-3" />
                    {minutesToLabel(service.duration)}
                  </span>
                  <span className="rounded-full border border-line px-2 py-0.5">
                    {CATEGORIES.find((c) => c.id === service.category)?.label}
                  </span>
                </div>

                <div className="mt-5 flex items-center gap-2 border-t border-sand pt-4">
                  <button
                    onClick={() => setEditing(service)}
                    className="ml-auto p-2 text-muted transition-colors hover:bg-cream hover:text-ink"
                    aria-label={`Edytuj ${service.name}`}
                  >
                    <Pencil className="size-4" />
                  </button>
                  <button
                    onClick={() => remove(service.id)}
                    disabled={busy === service.id}
                    className="p-2 text-muted transition-colors hover:bg-red-700/8 hover:text-red-700"
                    aria-label={`Usuń ${service.name}`}
                  >
                    {busy === service.id ? <Spinner /> : <Trash2 className="size-4" />}
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>

      <ServiceModal
        editing={editing}
        saving={busy === "save"}
        onClose={() => setEditing(null)}
        onSave={save}
      />
    </div>
  );
}

function ServiceModal({
  editing,
  saving,
  onClose,
  onSave,
}: {
  editing: Service | "new" | null;
  saving: boolean;
  onClose: () => void;
  onSave: (form: Form, id?: string) => void;
}) {
  const existing = editing && editing !== "new" ? editing : null;
  const [form, setForm] = useState<Form>(EMPTY);
  const [key, setKey] = useState("");

  const currentKey = existing?.id ?? (editing === "new" ? "new" : "");
  if (currentKey !== key) {
    setKey(currentKey);
    setForm(existing ? { ...existing } : EMPTY);
  }

  const set = <K extends keyof Form>(field: K, value: Form[K]) =>
    setForm((f) => ({ ...f, [field]: value }));

  return (
    <Modal
      open={editing !== null}
      title={existing ? "Edytuj usługę" : "Nowa usługa"}
      description="Czas trwania wyznacza długość bloku w kalendarzu rezerwacji."
      onClose={onClose}
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave(form, existing?.id);
        }}
        className="space-y-4"
      >
        <Field label="Nazwa">
          <Input value={form.name} onChange={(e) => set("name", e.target.value)} required />
        </Field>

        <Field label="Opis">
          <Textarea
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Cena (zł)">
            <Input
              type="number"
              min={0}
              value={form.price}
              onChange={(e) => set("price", Number(e.target.value))}
              required
            />
          </Field>
          <Field label="Czas (min)">
            <Input
              type="number"
              min={15}
              step={15}
              value={form.duration}
              onChange={(e) => set("duration", Number(e.target.value))}
              required
            />
          </Field>
          <Field label="Kategoria">
            <Select
              value={form.category}
              onChange={(e) => set("category", e.target.value as Service["category"])}
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </Select>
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

        <button
          type="button"
          onClick={() => set("popular", !form.popular)}
          className={cn(
            "flex w-full items-center justify-between border px-4 py-3 text-sm transition-colors",
            form.popular ? "border-gold bg-gold/8 text-gold" : "border-sand text-muted",
          )}
        >
          Wyróżnij jako popularną
          <span
            className={cn(
              "flex h-6 w-11 items-center rounded-full p-0.5 transition-colors",
              form.popular ? "bg-gold" : "bg-sand",
            )}
          >
            <span
              className={cn(
                "size-5 rounded-full bg-paper transition-transform duration-300",
                form.popular && "translate-x-5",
              )}
            />
          </span>
        </button>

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
