"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/layout/logo";
import { useSession } from "@/components/providers/session-provider";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/#uslugi", label: "Usługi" },
  { href: "/#galeria", label: "Galeria" },
  { href: "/#o-nas", label: "O nas" },
  { href: "/#barberzy", label: "Barberzy" },
  { href: "/#kontakt", label: "Kontakt" },
];

export function HomeHeader() {
  const { user } = useSession();
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const closer = useRef<HTMLButtonElement>(null);
  const account = user
    ? { href: "/profil", label: "Mój profil" }
    : { href: "/logowanie", label: "Zaloguj się" };

  useEffect(() => {
    if (!open) return;
    const button = opener.current;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    closer.current?.focus();
    return () => {
      document.body.style.overflow = "";
      document.removeEventListener("keydown", onKey);
      button?.focus();
    };
  }, [open]);

  return (
    <>
      <header className="hdr hdr--home">
        <div className="wrap hdr__in">
          <Logo />
          <nav className="nav" aria-label="Główna nawigacja">
            {LINKS.map((link) => (
              <Link key={link.href} href={link.href}>
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="hdr__social">
            <a href="tel:+48000000000" aria-label="Zadzwoń">
              <Icon name="phone" />
            </a>
            <Link href={account.href} aria-label={account.label}>
              <Icon name="user" />
            </Link>
          </div>
          <button
            ref={opener}
            className="menu-btn"
            type="button"
            aria-label="Otwórz menu"
            aria-expanded={open}
            aria-controls="menu"
            onClick={() => setOpen(true)}
          >
            <Icon name="menu" />
          </button>
          <a className="hdr__icon" href="tel:+48000000000" aria-label="Zadzwoń">
            <Icon name="phone" />
          </a>
        </div>
      </header>

      <div
        id="menu"
        className={cn("drawer", open && "is-open")}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        inert={!open}
      >
        <div className="drawer__top">
          <button
            ref={closer}
            className="drawer__close"
            type="button"
            aria-label="Zamknij menu"
            onClick={() => setOpen(false)}
          >
            <Icon name="x" />
          </button>
          <Logo />
        </div>
        <nav className="drawer__nav" aria-label="Menu mobilne">
          {LINKS.map((link) => (
            <Link key={link.href} href={link.href} onClick={() => setOpen(false)}>
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="drawer__foot">
          <Link className="btn btn--light btn--block" href="/rezerwacja">
            Rezerwacja online
          </Link>
          <Link className="call" href={account.href}>
            <Icon name="user" />
            {account.label}
          </Link>
        </div>
      </div>
    </>
  );
}
