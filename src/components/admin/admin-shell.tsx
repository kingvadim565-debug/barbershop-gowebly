"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Menu,
  Scissors,
  Users,
  UsersRound,
  X,
} from "lucide-react";
import { Logo } from "@/components/layout/logo";
import { Avatar } from "@/components/ui/misc";
import { Button } from "@/components/ui/button";
import { useSession } from "@/components/providers/session-provider";
import type { PublicUser } from "@/lib/types";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Pulpit", icon: LayoutDashboard },
  { href: "/admin/rezerwacje", label: "Rezerwacje", icon: CalendarDays },
  { href: "/admin/barberzy", label: "Barberzy", icon: UsersRound },
  { href: "/admin/uslugi", label: "Usługi", icon: Scissors },
  { href: "/admin/klienci", label: "Klienci", icon: Users },
];

export function AdminShell({
  user,
  children,
}: {
  user: PublicUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { logout } = useSession();
  const [open, setOpen] = useState(false);

  const nav = (
    <nav className="flex flex-col gap-1">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            className={cn(
              "display flex items-center gap-3 px-3.5 py-2.5 text-[0.7rem] tracking-[0.16em] transition-all duration-300",
              active
                ? "bg-gold text-ink"
                : "text-cream/60 hover:bg-ink-3 hover:text-gold",
            )}
          >
            <Icon className="size-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-svh">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-line-dark bg-ink p-5 lg:flex">
        <Logo tone="light" />

        <div className="mt-10 flex-1">
          <p className="display mb-3 px-3.5 text-[0.6rem] tracking-[0.24em] text-gold">
            Zarządzanie
          </p>
          {nav}
        </div>

        <div className="space-y-1 border-t border-line-dark pt-4">
          <Link
            href="/"
            className="flex items-center gap-3 px-3.5 py-2.5 text-sm text-cream/60 transition-colors hover:text-gold"
          >
            <ArrowUpRight className="size-4" />
            Zobacz stronę
          </Link>
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 px-3.5 py-2.5 text-sm text-red-400 transition-colors hover:bg-red-500/10"
          >
            <LogOut className="size-4" />
            Wyloguj
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-40 flex items-center justify-between gap-4 border-b border-sand bg-paper/95 px-5 py-3.5 backdrop-blur-md lg:px-8">
          <div className="flex items-center gap-3">
            <span className="lg:hidden">
              <Button
                variant="outline"
                size="sm"
                className="size-9 px-0!"
                onClick={() => setOpen(true)}
                aria-label="Otwórz menu"
              >
                <Menu className="size-4" />
              </Button>
            </span>
            <div>
              <p className="display text-[0.6rem] tracking-[0.24em] text-gold">
                Panel administratora
              </p>
              <p className="display text-lg leading-tight">
                {NAV.find((n) => n.href === pathname)?.label ?? "GoWebly"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm leading-tight">{user.name}</p>
              <p className="text-[11px] text-muted">Administrator</p>
            </div>
            <Avatar src={user.image} name={user.name} size={36} />
          </div>
        </header>

        <main className="flex-1 px-5 py-8 lg:px-8 lg:py-10">{children}</main>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-60 bg-ink/70 backdrop-blur-sm lg:hidden"
            onClick={() => setOpen(false)}
          >
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 28, stiffness: 260 }}
              className="flex h-full w-64 flex-col border-r border-line-dark bg-ink p-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <Logo tone="light" compact />
                <button onClick={() => setOpen(false)} aria-label="Zamknij menu">
                  <X className="size-5 text-cream/60" />
                </button>
              </div>
              <div className="mt-8 flex-1">{nav}</div>
              <button
                onClick={logout}
                className="flex items-center gap-3 px-3.5 py-2.5 text-sm text-red-400"
              >
                <LogOut className="size-4" />
                Wyloguj
              </button>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
