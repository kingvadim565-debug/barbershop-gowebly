import type { Metadata, Viewport } from "next";
import { Inter, Oswald, Yellowtail } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "@/components/providers/session-provider";
import { getCurrentUser } from "@/lib/auth";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const oswald = Oswald({
  variable: "--font-oswald",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const yellowtail = Yellowtail({
  variable: "--font-yellowtail",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

// Strona pokazowa: ukryta przed Google, żeby nie brał GoWebly za barbershop.
export const metadata: Metadata = {
  metadataBase: new URL("https://barbershop.gowebly.pl"),
  title: {
    default: "Barber Club — strona pokazowa",
    template: "%s · Barber Club",
  },
  description:
    "Strona pokazowa barbershopu: rezerwacja online, profil klienta i panel właściciela. Projekt: GoWebly.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "Barber Club — strona pokazowa",
    description: "Rezerwacja online, profil klienta i panel właściciela. Projekt: GoWebly.",
    type: "website",
    locale: "pl_PL",
  },
};

export const viewport: Viewport = {
  themeColor: "#17130e",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();

  return (
    <html
      lang="pl"
      className={`${inter.variable} ${oswald.variable} ${yellowtail.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <SessionProvider initialUser={user}>{children}</SessionProvider>
      </body>
    </html>
  );
}
