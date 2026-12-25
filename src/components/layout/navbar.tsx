"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarCheck,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  User,
  X,
} from "lucide-react";
import { Logo } from "./logo";
import { Button, ButtonLink } from "@/components/ui/button";
import { Avatar } from "@/components/ui/misc";
import { Flourish } from "@/components/ui/ornaments";
import { useSession } from "@/components/providers/session-provider";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/#uslugi", label: "Usługi" },
  { href: "/#barberzy", label: "Barberzy" },
  { href: "/#galeria", label: "Galeria" },
  { href: "/#opinie", label: "Opinie" },
  { href: "/#kontakt", label: "Kontakt" },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, isAdmin, logout } = useSession();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  /** Nad zdjęciem hero pasek jest przezroczysty i jasny, dalej — kremowy. */
  const overHero = pathname === "/" && !scrolled;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setUserMenu(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node))
        setUserMenu(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setUserMenu(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <>
      <header
        className={cn(
          "fixed inset-x-0 top-0 z-50 transition-all duration-500",
          overHero
            ? "bg-transparent py-4"
            : "border-b border-line bg-paper/95 py-2 shadow-[0_1px_20px_-12px_rgba(23,19,14,0.4)] backdrop-blur-md",
        )}
      >
        <nav className="container-x flex items-center justify-between gap-4">
          <Logo tone={overHero ? "light" : "dark"} />

          <div className="hidden items-center gap-1 lg:flex">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "display px-4 py-2 text-[0.72rem] tracking-[0.2em] transition-colors duration-200",
                  overHero
                    ? "text-cream/85 hover:text-gold"
                    : "text-ink/70 hover:text-gold",
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2.5">
            {user ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenu((v) => !v)}
                  className={cn(
                    "flex items-center gap-2 rounded-full border py-1.5 pr-3 pl-1.5 transition-colors",
                    overHero
                      ? "border-cream/35 text-cream hover:border-gold"
                      : "border-line text-ink hover:border-gold",
                  )}
                  aria-expanded={userMenu}
                  aria-haspopup="menu"
                >
                  <Avatar src={user.image} name={user.name} size={28} />
                  <span className="hidden max-w-28 truncate text-xs sm:block">
                    {user.name.split(" ")[0]}
                  </span>
                  <ChevronDown
                    className={cn(
                      "size-3.5 transition-transform duration-300",
                      userMenu && "rotate-180",
                    )}
                  />
                </button>

                <AnimatePresence>
                  {userMenu && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.97 }}
                      transition={{ duration: 0.18 }}
                      className="absolute right-0 mt-2 w-60 overflow-hidden border border-line bg-paper p-1.5 shadow-xl shadow-ink/15"
                      role="menu"
                    >
                      <div className="border-b border-line px-3 py-3">
                        <p className="truncate text-sm font-medium">{user.name}</p>
                        <p className="truncate text-xs text-muted">
                          {user.email ?? user.phone}
                        </p>
                      </div>
                      <MenuItem href="/profil" icon={<User className="size-4" />}>
                        Mój profil
                      </MenuItem>
                      <MenuItem
                        href="/rezerwacja"
                        icon={<CalendarCheck className="size-4" />}
                      >
                        Umów wizytę
                      </MenuItem>
                      {isAdmin && (
                        <MenuItem
                          href="/admin"
                          icon={<LayoutDashboard className="size-4" />}
                        >
                          Panel administratora
                        </MenuItem>
                      )}
                      <button
                        onClick={logout}
                        className="flex w-full items-center gap-2.5 px-3 py-2.5 text-sm text-red-700 transition-colors hover:bg-red-700/8"
                        role="menuitem"
                      >
                        <LogOut className="size-4" />
                        Wyloguj się
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <span className="hidden sm:block">
                <ButtonLink
                  href="/logowanie"
                  variant={overHero ? "outlineLight" : "outline"}
                  size="sm"
                >
                  Zaloguj
                </ButtonLink>
              </span>
            )}

            <span className="hidden sm:block">
              <ButtonLink href="/rezerwacja" size="sm">
                Rezerwuj
              </ButtonLink>
            </span>

            <span className="lg:hidden">
              <Button
                variant={overHero ? "outlineLight" : "outline"}
                size="sm"
                className="size-9 px-0!"
                onClick={() => setMenuOpen(true)}
                aria-label="Otwórz menu"
              >
                <Menu className="size-4" />
              </Button>
            </span>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="paper-grain fixed inset-0 z-60 bg-ink lg:hidden"
          >
            <div className="container-x flex h-20 items-center justify-between">
              <Logo tone="light" />
              <Button
                variant="outlineLight"
                size="sm"
                className="size-9 px-0!"
                onClick={() => setMenuOpen(false)}
                aria-label="Zamknij menu"
              >
                <X className="size-4" />
              </Button>
            </div>

            <div className="container-x flex flex-col pt-6">
              <Flourish className="mb-6" />

              {LINKS.map((link, i) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 + i * 0.06 }}
                >
                  <Link
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="display block border-b border-line-dark py-5 text-3xl text-cream transition-colors hover:text-gold"
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="mt-8 flex flex-col gap-3"
              >
                <ButtonLink href="/rezerwacja" size="lg" className="w-full">
                  Umów wizytę
                </ButtonLink>
                {user ? (
                  <>
                    <ButtonLink
                      href="/profil"
                      variant="outlineLight"
                      size="lg"
                      className="w-full"
                    >
                      Mój profil
                    </ButtonLink>
                    {isAdmin && (
                      <ButtonLink
                        href="/admin"
                        variant="outlineLight"
                        size="lg"
                        className="w-full"
                      >
                        Panel administratora
                      </ButtonLink>
                    )}
                    <Button
                      variant="outlineLight"
                      size="lg"
                      onClick={logout}
                      className="w-full border-transparent text-muted-dark"
                    >
                      Wyloguj się
                    </Button>
                  </>
                ) : (
                  <ButtonLink
                    href="/logowanie"
                    variant="outlineLight"
                    size="lg"
                    className="w-full"
                  >
                    Zaloguj się
                  </ButtonLink>
                )}
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function MenuItem({
  href,
  icon,
  children,
}: {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2.5 px-3 py-2.5 text-sm text-ink transition-colors hover:bg-cream"
      role="menuitem"
    >
      <span className="text-muted">{icon}</span>
      {children}
    </Link>
  );
}
