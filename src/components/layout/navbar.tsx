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
import { useSession } from "@/components/providers/session-provider";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/#uslugi", label: "Cennik" },
  { href: "/#barberzy", label: "Barberzy" },
  { href: "/#galeria", label: "Galeria" },
  { href: "/#kontakt", label: "Kontakt" },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, isAdmin, logout } = useSession();
  const [nameGone, setNameGone] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenu, setUserMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  /** Przejście na inną stronę zamyka oba menu. */
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setMenuOpen(false);
    setUserMenu(false);
  }

  /** Na okładce nazwa zajmuje całą szerokość, więc w pasku pojawia się dopiero po niej. */
  const onCover = pathname === "/" && !nameGone;

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
      const name = document.getElementById("nazwa");
      setNameGone(!name || name.getBoundingClientRect().bottom < 64);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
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
          "fixed inset-x-0 top-0 z-50 border-b bg-paper transition-colors duration-300",
          scrolled ? "border-line" : "border-transparent",
        )}
      >
        <nav className="container-x flex h-16 items-center justify-between gap-4 lg:h-18">
          <div className="grid items-center lg:flex-1 [&>*]:col-start-1 [&>*]:row-start-1">
            <Logo
              inert={onCover}
              className={cn(
                "transition-[opacity,translate] duration-300",
                onCover && "translate-y-2 opacity-0",
              )}
            />
            {pathname === "/" && (
              <Link
                href="/#kontakt"
                inert={!onCover}
                className={cn(
                  "flex min-h-11 items-center whitespace-nowrap transition-[opacity,translate] duration-300",
                  !onCover && "-translate-y-2 opacity-0",
                )}
              >
                Piękna 14, Warszawa
              </Link>
            )}
          </div>

          <div className="hidden items-center gap-1 lg:flex">
            {LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="flex h-11 items-center px-4 font-medium underline decoration-transparent decoration-1 underline-offset-6 transition-colors duration-200 hover:decoration-current"
              >
                {link.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center justify-end gap-2.5 lg:flex-1">
            {/* Dopóki przycisku nie widać, konto stoi na jego miejscu przy krawędzi */}
            <div
              className={cn(
                "transition-[translate] duration-300 ease-out-soft",
                onCover && "wide:translate-x-32",
              )}
            >
              {user ? (
                <div className="relative hidden sm:block" ref={userMenuRef}>
                  <button
                    onClick={() => setUserMenu((v) => !v)}
                    className="flex h-11 items-center gap-2 border border-line pr-3 pl-1.5 transition-colors duration-200 hover:border-ink"
                    aria-expanded={userMenu}
                    aria-haspopup="menu"
                  >
                    <Avatar src={user.image} name={user.name} size={28} />
                    <span className="hidden max-w-28 truncate text-sm sm:block">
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
                        className="absolute right-0 mt-2 w-60 overflow-hidden border border-line bg-paper p-1.5 shadow-xl shadow-ink/10"
                        role="menu"
                      >
                        <div className="border-b border-line px-3 py-3">
                          <p className="truncate font-medium">{user.name}</p>
                          <p className="truncate text-sm text-muted">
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
                          className="flex min-h-11 w-full items-center gap-2.5 px-3 text-red-700 transition-colors hover:bg-red-700/8"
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
                  <Link
                    href="/logowanie"
                    className="flex h-11 items-center px-1.5 font-medium underline decoration-transparent decoration-1 underline-offset-6 transition-colors duration-200 hover:decoration-current"
                  >
                    Zaloguj się
                  </Link>
                </span>
              )}
            </div>

            {/* Na okładce i na telefonie przycisk rezerwacji jest już w innym miejscu */}
            {pathname !== "/rezerwacja" && (
              <ButtonLink
                href="/rezerwacja"
                size="sm"
                inert={onCover}
                className={cn(
                  "w-28 transition-opacity!",
                  pathname === "/" ? "hidden! wide:inline-flex!" : "max-[374px]:hidden!",
                  onCover && "opacity-0",
                )}
              >
                Rezerwuj
              </ButtonLink>
            )}

            <span className="lg:hidden">
              <Button
                variant="ghost"
                className="-mr-2.5 size-11! px-0! text-ink!"
                onClick={() => setMenuOpen(true)}
                aria-label="Otwórz menu"
                aria-expanded={menuOpen}
              >
                <Menu className="size-6" />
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
            className="fixed inset-0 z-60 overflow-y-auto bg-paper lg:hidden"
          >
            <div className="container-x flex h-16 items-center justify-between">
              <Logo />
              <Button
                variant="ghost"
                className="-mr-2.5 size-11! px-0! text-ink!"
                onClick={() => setMenuOpen(false)}
                aria-label="Zamknij menu"
              >
                <X className="size-6" />
              </Button>
            </div>

            <div className="container-x flex flex-col pt-8 pb-10">
              {LINKS.map((link, i) => (
                <motion.div
                  key={link.href}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 + i * 0.04 }}
                >
                  <Link
                    href={link.href}
                    onClick={() => setMenuOpen(false)}
                    className="display block py-3 text-[2.6rem]"
                  >
                    {link.label}
                  </Link>
                </motion.div>
              ))}

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.25 }}
                className="mt-10 flex flex-col gap-3"
              >
                <ButtonLink href="/rezerwacja" size="lg" className="w-full">
                  Umów wizytę
                </ButtonLink>
                {user ? (
                  <>
                    <ButtonLink
                      href="/profil"
                      variant="outline"
                      size="lg"
                      className="w-full"
                    >
                      Mój profil
                    </ButtonLink>
                    {isAdmin && (
                      <ButtonLink
                        href="/admin"
                        variant="outline"
                        size="lg"
                        className="w-full"
                      >
                        Panel administratora
                      </ButtonLink>
                    )}
                    <Button
                      variant="outline"
                      size="lg"
                      onClick={logout}
                      className="w-full border-transparent text-muted"
                    >
                      Wyloguj się
                    </Button>
                  </>
                ) : (
                  <ButtonLink
                    href="/logowanie"
                    variant="outline"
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
      className="flex min-h-11 items-center gap-2.5 px-3 transition-colors hover:bg-mist"
      role="menuitem"
    >
      <span className="text-muted">{icon}</span>
      {children}
    </Link>
  );
}
