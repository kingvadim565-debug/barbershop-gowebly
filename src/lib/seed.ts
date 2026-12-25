import type { Barber, Booking, DB, Service, User } from "./types";

const u = (id: string, params = "w=1200&q=80&auto=format&fit=crop") =>
  `https://images.unsplash.com/photo-${id}?${params}`;

export const IMAGES = {
  interior: u("1585747860715-2ba37e788b70", "w=2000&q=80&auto=format&fit=crop"),
  chair: u("1512690459411-b9245aed614b", "w=2000&q=80&auto=format&fit=crop"),
  modern: u("1605497788044-5a32c7078486", "w=1600&q=80&auto=format&fit=crop"),
};

const G = "w=900&h=1125&q=80&auto=format&fit=crop";

/** Zdjęcia z jednej pracowni: ciemne tło, ciepłe światło, ten sam format. */
export const GALLERY: { src: string; label: string }[] = [
  { src: u("1622286342621-4bd786c2447c", G), label: "Strzyżenie nożyczkami z tyłu głowy" },
  { src: u("1585747860715-2ba37e788b70", G), label: "Fotel barberski pod lampami" },
  { src: u("1605497788044-5a32c7078486", G), label: "Suszenie włosów po strzyżeniu" },
  { src: u("1596728325488-58c87691e9af", G), label: "Golenie brzytwą w fotelu" },
  { src: u("1567894340315-735d7c361db0", G), label: "Wykańczanie fryzury z rozjaśnionymi końcówkami" },
  { src: u("1493256338651-d82f7acb2b38", G), label: "Cieniowanie karku maszynką" },
  { src: u("1622287162716-f311baa1a2b8", G), label: "Barber w czapce przy pracy" },
  { src: u("1503951914875-452162b0f3f1", G), label: "Trymowanie brody" },
];

export const SERVICES: Service[] = [
  {
    id: "srv-1",
    name: "Strzyżenie klasyczne",
    description:
      "Konsultacja, mycie, strzyżenie maszynką i nożyczkami, stylizacja produktem dobranym do włosów.",
    price: 80,
    duration: 45,
    category: "wlosy",
    popular: true,
    image: u("1622286342621-4bd786c2447c", "w=900&q=80&auto=format&fit=crop"),
  },
  {
    id: "srv-2",
    name: "Skin fade",
    description:
      "Precyzyjne cieniowanie od zera, wyrównanie konturów, wykończenie brzytwą i stylizacja.",
    price: 100,
    duration: 60,
    category: "wlosy",
    popular: true,
    image: u("1493256338651-d82f7acb2b38", "w=900&q=80&auto=format&fit=crop"),
  },
  {
    id: "srv-3",
    name: "Trymowanie brody",
    description:
      "Modelowanie linii, skracanie maszynką i nożyczkami, olejek oraz balsam pielęgnacyjny.",
    price: 60,
    duration: 30,
    category: "broda",
    image: u("1599351431202-1e0f0137899a", "w=900&q=80&auto=format&fit=crop"),
  },
  {
    id: "srv-4",
    name: "Royal Shave",
    description:
      "Golenie brzytwą, gorący ręcznik, kompres chłodzący i pełna pielęgnacja twarzy.",
    price: 90,
    duration: 45,
    category: "broda",
    popular: true,
    image: u("1596728325488-58c87691e9af", "w=900&q=80&auto=format&fit=crop"),
  },
  {
    id: "srv-5",
    name: "Pakiet Gentleman",
    description:
      "Strzyżenie + broda + stylizacja. Komplet dla tych, którzy chcą wyjść w pełni odświeżeni.",
    price: 150,
    duration: 90,
    category: "pakiet",
    popular: true,
    image: u("1605497788044-5a32c7078486", "w=900&q=80&auto=format&fit=crop"),
  },
  {
    id: "srv-6",
    name: "Strzyżenie juniora",
    description: "Dla klientów do 12 lat. Spokojnie, bez pośpiechu i z gadżetem na koniec.",
    price: 55,
    duration: 30,
    category: "wlosy",
    image: u("1622287162716-f311baa1a2b8", "w=900&q=80&auto=format&fit=crop"),
  },
  {
    id: "srv-7",
    name: "Rytuał pielęgnacyjny",
    description:
      "Peeling, maska węglowa, masaż skóry głowy i nawilżenie. Regeneracja po ciężkim tygodniu.",
    price: 120,
    duration: 60,
    category: "pielegnacja",
    image: u("1503951914875-452162b0f3f1", "w=900&q=80&auto=format&fit=crop"),
  },
  {
    id: "srv-8",
    name: "Koloryzacja",
    description: "Kamuflaż siwizny lub pełna koloryzacja z doborem odcienia pod karnację.",
    price: 130,
    duration: 75,
    category: "pielegnacja",
    image: u("1567894340315-735d7c361db0", "w=900&q=80&auto=format&fit=crop"),
  },
];

export const BARBERS: Barber[] = [
  {
    id: "brb-1",
    name: "Marek Wolski",
    role: "Master Barber / Założyciel",
    bio: "Specjalizuje się w cieniowaniu i goleniu brzytwą.",
    image: u("1618077360395-f3068be8e001", "w=900&q=80&auto=format&fit=crop"),
    specialties: ["skin fade", "brzytwa", "klasyka"],
    rating: 4.9,
    reviews: 412,
    experience: 15,
    instagram: "",
    workdays: [1, 2, 3, 4, 5],
    hours: { start: "09:00", end: "19:00" },
    active: true,
  },
  {
    id: "brb-2",
    name: "Kamil Zawada",
    role: "Senior Barber",
    bio: "Mistrz tekstury i pracy nożyczkami. Jeśli chcesz fryzurę, która układa się sama po wyjściu spod prysznica — to jego działka.",
    image: u("1500648767791-00dcc994a43e", "w=900&q=80&auto=format&fit=crop"),
    specialties: ["nożyczki", "tekstura", "crop"],
    rating: 4.8,
    reviews: 289,
    experience: 9,
    instagram: "",
    workdays: [1, 2, 3, 5, 6],
    hours: { start: "10:00", end: "20:00" },
    active: true,
  },
  {
    id: "brb-3",
    name: "Iga Nowicka",
    role: "Barber / Kolorystka",
    bio: "Łączy barbering z kolorem. Kamuflaż siwizny, platynowe rozjaśnienia i cięcia, które nie boją się mocnych linii.",
    image: u("1580489944761-15a19d654956", "w=900&q=80&auto=format&fit=crop"),
    specialties: ["kolor", "krótkie cięcia"],
    rating: 5.0,
    reviews: 197,
    experience: 7,
    instagram: "",
    workdays: [2, 3, 4, 5, 6],
    hours: { start: "10:00", end: "18:00" },
    active: true,
  },
  {
    id: "brb-4",
    name: "Tomasz Bąk",
    role: "Barber / Broda",
    bio: "Broda to rzeźba, nie przypadek. Tomek prowadzi każdy Royal Shave jak rytuał — gorący ręcznik, brzytwa, cisza.",
    image: u("1507003211169-0a1dd7228f2d", "w=900&q=80&auto=format&fit=crop"),
    specialties: ["broda", "Royal Shave"],
    rating: 4.9,
    reviews: 334,
    experience: 11,
    instagram: "",
    workdays: [1, 3, 4, 5, 6],
    hours: { start: "09:00", end: "17:00" },
    active: true,
  },
];

/* -------------------------------------------------------------------------- */
/*                             Generowanie bazy                                */
/* -------------------------------------------------------------------------- */

const iso = (offsetDays: number) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
};

const rid = (prefix: string, n: number) => `${prefix}-${n.toString().padStart(4, "0")}`;

const CUSTOMERS: { name: string; email: string; phone: string; image: string }[] = [
  {
    name: "Paweł Kowalczyk",
    email: "pawel@example.com",
    phone: "+48 601 234 567",
    image: u("1506794778202-cad84cf45f1d", "w=200&q=70&auto=format&fit=crop"),
  },
  {
    name: "Michał Rutkowski",
    email: "michal@example.com",
    phone: "+48 602 345 678",
    image: u("1519085360753-af0119f7cbe7", "w=200&q=70&auto=format&fit=crop"),
  },
  {
    name: "Jakub Wierzbicki",
    email: "jakub@example.com",
    phone: "+48 603 456 789",
    image: u("1472099645785-5658abf4ff4e", "w=200&q=70&auto=format&fit=crop"),
  },
  {
    name: "Anna Sikora",
    email: "anna@example.com",
    phone: "+48 604 567 890",
    image: u("1494790108377-be9c29b29330", "w=200&q=70&auto=format&fit=crop"),
  },
  {
    name: "Karolina Mazur",
    email: "karolina@example.com",
    phone: "+48 605 678 901",
    image: u("1438761681033-6461ffad8d80", "w=200&q=70&auto=format&fit=crop"),
  },
];

const TIMES = ["09:00", "10:00", "11:30", "13:00", "14:30", "16:00", "17:30"];

/** Wspólne hasło kont demonstracyjnych – hash liczony przy pierwszym seedzie. */
export const DEMO_PASSWORD = "demo1234";

export function buildSeed(passwordHash: string): DB {
  const users: User[] = [
    {
      id: "usr-admin",
      name: "Anna Grabowska",
      email: "admin@gowebly.pl",
      phone: "+48 600 100 200",
      image: u("1544005313-94ddf0286df2", "w=200&q=70&auto=format&fit=crop"),
      passwordHash,
      provider: "credentials",
      role: "admin",
      createdAt: new Date(Date.now() - 400 * 864e5).toISOString(),
    },
    {
      id: "usr-demo",
      name: "Jan Kowalski",
      email: "demo@gowebly.pl",
      phone: "+48 600 300 400",
      image: u("1564564321837-a57b7070ac4f", "w=200&q=70&auto=format&fit=crop"),
      passwordHash,
      provider: "credentials",
      role: "user",
      createdAt: new Date(Date.now() - 300 * 864e5).toISOString(),
    },
    ...CUSTOMERS.map((c, i) => ({
      id: rid("usr", i + 1),
      name: c.name,
      email: c.email,
      phone: c.phone,
      image: c.image,
      passwordHash,
      provider: "credentials" as const,
      role: "user" as const,
      createdAt: new Date(Date.now() - (60 + i * 17) * 864e5).toISOString(),
    })),
  ];

  const bookings: Booking[] = [];
  let counter = 0;

  const push = (
    userId: string,
    dayOffset: number,
    timeIdx: number,
    serviceIdx: number,
    barberIdx: number,
    status: Booking["status"],
    rating: number | null = null,
  ) => {
    counter += 1;
    const service = SERVICES[serviceIdx % SERVICES.length];
    const barber = BARBERS[barberIdx % BARBERS.length];
    const user = users.find((x) => x.id === userId)!;
    bookings.push({
      id: rid("bkg", counter),
      code: `GW-${(1000 + counter).toString()}`,
      userId,
      barberId: barber.id,
      serviceId: service.id,
      date: iso(dayOffset),
      time: TIMES[timeIdx % TIMES.length],
      status,
      price: service.price,
      duration: service.duration,
      notes: "",
      customerName: user.name,
      customerPhone: user.phone ?? "",
      customerEmail: user.email ?? "",
      rating,
      createdAt: new Date(Date.now() + (dayOffset - 7) * 864e5).toISOString(),
    });
  };

  // Historia i plany konta demo
  push("usr-demo", -96, 1, 0, 0, "completed", 5);
  push("usr-demo", -68, 3, 2, 3, "completed", 5);
  push("usr-demo", -41, 0, 4, 0, "completed", 4);
  push("usr-demo", -22, 5, 1, 1, "completed", 5);
  push("usr-demo", -9, 2, 3, 3, "cancelled");
  push("usr-demo", 2, 4, 4, 0, "confirmed");
  push("usr-demo", 16, 1, 1, 1, "pending");

  // Ruch w salonie
  const statuses: Booking["status"][] = ["confirmed", "pending", "completed", "cancelled"];
  for (let i = 0; i < 46; i++) {
    const user = users[2 + (i % CUSTOMERS.length)];
    const offset = ((i * 7) % 61) - 34;
    const status =
      offset < 0
        ? i % 9 === 0
          ? "cancelled"
          : "completed"
        : statuses[i % 2];
    push(
      user.id,
      offset,
      i % TIMES.length,
      i % SERVICES.length,
      i % BARBERS.length,
      status,
      status === "completed" ? (i % 7 === 0 ? 4 : 5) : null,
    );
  }

  return {
    users,
    barbers: BARBERS,
    services: SERVICES,
    bookings,
    otps: [],
  };
}
