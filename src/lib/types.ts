export type Role = "user" | "admin";

export type AuthProvider = "credentials" | "phone" | "google" | "facebook";

export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled";

export interface User {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  image: string | null;
  passwordHash: string | null;
  provider: AuthProvider;
  role: Role;
  createdAt: string;
}

/** Bezpieczny kształt użytkownika – nigdy nie opuszcza serwera z hasłem. */
export type PublicUser = Omit<User, "passwordHash">;

export interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration: number; // minuty
  category: "wlosy" | "broda" | "pakiet" | "pielegnacja";
  popular?: boolean;
  image: string;
}

export interface Barber {
  id: string;
  name: string;
  role: string;
  bio: string;
  image: string;
  specialties: string[];
  rating: number;
  reviews: number;
  experience: number; // lata
  instagram: string;
  /** 0 = niedziela ... 6 = sobota */
  workdays: number[];
  hours: { start: string; end: string };
  active: boolean;
}

export interface Booking {
  id: string;
  code: string;
  userId: string;
  barberId: string;
  serviceId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  status: BookingStatus;
  price: number;
  duration: number;
  notes: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  rating: number | null;
  createdAt: string;
}

export interface BookingWithRelations extends Booking {
  barber: Barber | null;
  service: Service | null;
}

export interface DB {
  users: User[];
  barbers: Barber[];
  services: Service[];
  bookings: Booking[];
  otps: { id: string; phone: string; code: string; expiresAt: number }[];
}

export interface SessionPayload {
  sub: string;
  name: string;
  email: string | null;
  role: Role;
  image: string | null;
}

/** Najbliższy wolny termin barbera, liczony z prawdziwego grafiku. */
export interface FreeSlot {
  barberId: string;
  date: string;
  time: string;
  /** ile dni od dziś; 0 to dziś */
  daysAway: number;
}
