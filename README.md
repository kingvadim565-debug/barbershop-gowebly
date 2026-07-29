# GoWebly — Barber Club

Strona barbershopu z rezerwacją online, profilem klienta i panelem administratora.
Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Framer Motion.

## Uruchomienie

```bash
npm install
npm run dev
```

Aplikacja startuje na `http://localhost:3000`. Przy pierwszym żądaniu tworzy się plik
`data/db.json` z danymi demonstracyjnymi (zespół, cennik, ~50 rezerwacji).
Usunięcie tego pliku resetuje bazę.

## Konta demonstracyjne

| Rola          | Login              | Hasło      |
| ------------- | ------------------ | ---------- |
| Klient        | `demo@gowebly.pl`  | `demo1234` |
| Administrator | `admin@gowebly.pl` | `demo1234` |

## Funkcje

**Strona publiczna** — hero z parallaxem, cennik z filtrowaniem kategorii, profile
barberów z grafikiem, galeria z lightboxem, karuzela opinii. Wszystko responsywne
(telefon / tablet / laptop), z animacjami wejścia i wyłączeniem ruchu przy
`prefers-reduced-motion`.

**Rezerwacja** (`/rezerwacja`) — czterokrokowy kreator: usługa → barber → termin →
dane. Wolne godziny liczone są na żywo z grafiku barbera i kolizji z innymi
wizytami; terminy z przeszłości i te w ciągu najbliższej godziny są blokowane.

**Profil klienta** (`/profil`) — wizyty zaplanowane i historyczne, statystyki
(liczba wizyt, wydana kwota, ulubiony barber), odwoływanie wizyt, ocena po
zakończonej wizycie, edycja danych kontaktowych.

**Panel administratora** (`/admin`) — pulpit z KPI i wykresem obrotu, zarządzanie
rezerwacjami (status, usuwanie, wyszukiwarka), CRUD barberów wraz z grafikiem,
CRUD cennika oraz lista klientów z nadawaniem uprawnień.

## Logowanie

Cztery ścieżki: **Google**, **Facebook**, **e-mail + hasło** oraz **numer telefonu +
kod SMS**. Sesja to podpisany JWT (`jose`) w ciasteczku `httpOnly`, hasła są
hashowane `bcrypt`.

Bez kluczy API Google/Facebook przyciski działają w trybie demonstracyjnym — logują
przykładowe konto, przechodząc dokładnie tę samą ścieżkę w interfejsie. Po
uzupełnieniu zmiennych z `.env.example` uruchamia się prawdziwy OAuth 2.0
(authorization code + weryfikacja `state`). Analogicznie kod SMS: bez `SMS_API_KEY`
kod pokazuje się w formularzu zamiast być wysyłany.

```bash
cp .env.example .env.local
```

## Struktura

```
src/
  app/            trasy: strona główna, /rezerwacja, /profil, /logowanie, /admin, /api
  components/     home/ layout/ booking/ profile/ admin/ ui/ providers/
  lib/            db.ts (magazyn JSON) · auth.ts · bookings.ts · stats.ts · seed.ts
```

Warstwa danych jest odcięta za `readDB` / `writeDB` / `mutate` w
[`src/lib/db.ts`](src/lib/db.ts) — podmiana pliku JSON na Postgresa czy Prismę nie
wymaga zmian w pozostałej części aplikacji.

## Skrypty

```bash
npm run dev     # serwer deweloperski
npm run build   # build produkcyjny
npm run start   # uruchomienie builda
npm run lint    # ESLint
```
