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
              "flex min-h-11 items-center gap-3 px-3.5 font-medium transition-colors duration-200",
              active
                ? "bg-ink text-paper"
                : "text-muted hover:bg-mist hover:text-ink",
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
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-line bg-paper p-5 lg:flex">
        <Logo className="px-3.5" />

        <div className="mt-10 flex-1">
          {nav}
        </div>

        <div className="space-y-1 border-t border-line pt-4">
          <Link
            href="/"
            className="flex min-h-11 items-center gap-3 px-3.5 text-muted transition-colors hover:text-ink"
          >
            <ArrowUpRight className="size-4" />
            Zobacz stronę
          </Link>
          <button
            onClick={logout}
            className="flex min-h-11 w-full items-center gap-3 px-3.5 text-red-700 transition-colors hover:bg-red-700/8"
          >
            <LogOut className="size-4" />
            Wyloguj
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-40 flex items-center justify-between gap-4 border-b border-line bg-paper px-5 py-3 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="lg:hidden">
              <Button
                variant="outline"
                size="sm"
                className="size-11 px-0!"
                onClick={() => setOpen(true)}
                aria-label="Otwórz menu"
              >
                <Menu className="size-5" />
              </Button>
            </span>
            <p className="text-muted">Panel administratora</p>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="leading-tight font-medium">{user.name}</p>
              <p className="text-sm text-muted">Administrator</p>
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
            className="fixed inset-0 z-60 bg-ink/60 lg:hidden"
            onClick={() => setOpen(false)}
          >
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 28, stiffness: 260 }}
              className="flex h-full w-72 flex-col bg-paper p-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between">
                <Logo className="px-3.5" />
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Zamknij menu"
                  className="flex size-11 items-center justify-center"
                >
                  <X className="size-5" />
                </button>
              </div>
              <div className="mt-8 flex-1">{nav}</div>
              <button
                onClick={logout}
                className="flex min-h-11 items-center gap-3 px-3.5 text-red-700"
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
