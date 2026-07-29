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

export const metadata: Metadata = {
  metadataBase: new URL("https://gowebly.pl"),
  title: {
    default: "GoWebly — Barber Club w Warszawie",
    template: "%s · GoWebly",
  },
  description:
    "GoWebly Barber Club — strzyżenie, broda i rytuały pielęgnacyjne w centrum Warszawy. Rezerwacja online w 30 sekund, terminy, które się trzymają.",
  keywords: [
    "barber",
    "barbershop",
    "Warszawa",
    "strzyżenie męskie",
    "broda",
    "fade",
    "rezerwacja online",
  ],
  openGraph: {
    title: "GoWebly — Barber Club",
    description:
      "Rzemiosło, precyzja i rezerwacja online. Umów wizytę w GoWebly Barber Club.",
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
