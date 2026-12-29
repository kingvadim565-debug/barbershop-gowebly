import type { Metadata, Viewport } from "next";
import { Manrope, Montserrat, Unbounded } from "next/font/google";
import "./globals.css";
import "./home.css";
import { SessionProvider } from "@/components/providers/session-provider";
import { getCurrentUser } from "@/lib/auth";

const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin", "latin-ext"] });
const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin", "latin-ext"] });
const unbounded = Unbounded({ variable: "--font-unbounded", subsets: ["latin", "latin-ext"] });

// Strona pokazowa: ukryta przed Google, żeby nie brał GoWebly za barbershop.
export const metadata: Metadata = {
  metadataBase: new URL("https://barbershop.gowebly.pl"),
  title: {
    default: "GoWebly Barber — strona pokazowa",
    template: "%s · GoWebly Barber",
  },
  description:
    "Strona pokazowa barbershopu: rezerwacja online, profil klienta i panel właściciela. Projekt: GoWebly.",
  robots: { index: false, follow: false },
  openGraph: {
    title: "GoWebly Barber — strona pokazowa",
    description: "Rezerwacja online, profil klienta i panel właściciela. Projekt: GoWebly.",
    type: "website",
    locale: "pl_PL",
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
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
      className={`${manrope.variable} ${montserrat.variable} ${unbounded.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <SessionProvider initialUser={user}>{children}</SessionProvider>
      </body>
    </html>
  );
}
