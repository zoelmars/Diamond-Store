"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn, initials } from "@/lib/utils";
import { logoutAction } from "@/server/actions/auth-actions";

export type HeaderUser = {
  name: string;
  email: string;
  role: "CUSTOMER" | "ADMIN";
} | null;

const guestLinks = [
  { href: "/", label: "Beranda" },
  { href: "/#harga", label: "Harga" },
  { href: "/#cara-kerja", label: "Cara Kerja" },
  { href: "/#faq", label: "FAQ" },
];

const customerLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/topup", label: "Top Up" },
  { href: "/orders", label: "Pesanan" },
];

const adminLinks = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/orders", label: "Pesanan" },
  { href: "/admin/customers", label: "Pelanggan" },
];

function isActivePath(pathname: string, href: string): boolean {
  if (href.startsWith("/#")) return pathname === "/";
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader({ user }: { user: HeaderUser }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const links = user
    ? user.role === "ADMIN"
      ? adminLinks
      : customerLinks
    : guestLinks;

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-background/80 backdrop-blur-xl">
      <div className="container flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-8">
          <Logo />
          <nav className="hidden items-center gap-1 md:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActivePath(pathname, link.href)
                    ? "bg-secondary/70 text-foreground"
                    : "text-muted-foreground hover:bg-secondary/40 hover:text-foreground",
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              {user.role === "CUSTOMER" ? (
                <Button asChild size="sm" variant="gradient">
                  <Link href="/topup">
                    <Sparkles className="h-4 w-4" />
                    Top Up
                  </Link>
                </Button>
              ) : (
                <Badge variant="primary" className="gap-1.5 px-3 py-1">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Admin
                </Badge>
              )}
              <div className="relative" ref={menuRef}>
                <button
                  type="button"
                  onClick={() => setMenuOpen((open) => !open)}
                  aria-expanded={menuOpen}
                  aria-haspopup="menu"
                  className="flex items-center gap-2 rounded-xl border border-white/5 bg-card/70 py-1.5 pl-1.5 pr-2.5 transition-colors hover:border-primary/30"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-cta text-xs font-bold text-white">
                    {initials(user.name)}
                  </span>
                  <span className="max-w-[120px] truncate text-sm font-medium">
                    {user.name}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                </button>

                {menuOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-64 overflow-hidden rounded-xl border border-border bg-popover shadow-2xl"
                  >
                    <div className="border-b border-border/60 px-4 py-3">
                      <p className="truncate text-sm font-semibold">{user.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>
                      <Badge variant="muted" className="mt-2">
                        {user.role === "ADMIN" ? "Administrator" : "Customer"}
                      </Badge>
                    </div>
                    <div className="p-1.5">
                      {user.role === "ADMIN" ? (
                        <Link
                          href="/admin"
                          className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                        >
                          <ShieldCheck className="h-4 w-4" /> Admin Panel
                        </Link>
                      ) : (
                        <>
                          <Link
                            href="/dashboard"
                            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                          >
                            <LayoutDashboard className="h-4 w-4" /> Dashboard
                          </Link>
                          <Link
                            href="/orders"
                            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                          >
                            <ReceiptText className="h-4 w-4" /> Riwayat Pesanan
                          </Link>
                          <Link
                            href="/topup"
                            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                          >
                            <Wallet className="h-4 w-4" /> Top Up Diamond
                          </Link>
                        </>
                      )}
                      <form action={logoutAction}>
                        <button
                          type="submit"
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-300 hover:bg-red-500/10"
                        >
                          <LogOut className="h-4 w-4" /> Keluar
                        </button>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href="/login">Masuk</Link>
              </Button>
              <Button asChild variant="gradient" size="sm">
                <Link href="/register">Daftar Sekarang</Link>
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border text-muted-foreground md:hidden"
          onClick={() => setMobileOpen((open) => !open)}
          aria-expanded={mobileOpen}
          aria-label="Buka menu navigasi"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/5 bg-background/95 md:hidden">
          <div className="container space-y-1 py-4">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "block rounded-lg px-3 py-2.5 text-sm font-medium",
                  isActivePath(pathname, link.href)
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:bg-secondary/50",
                )}
              >
                {link.label}
              </Link>
            ))}
            <div className="divider-fade my-3" />
            {user ? (
              <div className="space-y-2">
                <div className="flex items-center gap-3 px-3 py-1">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-cta text-sm font-bold text-white">
                    {initials(user.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </div>
                <form action={logoutAction}>
                  <Button
                    type="submit"
                    variant="outline"
                    className="w-full justify-center text-red-300"
                  >
                    <LogOut className="h-4 w-4" /> Keluar
                  </Button>
                </form>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Button asChild variant="outline">
                  <Link href="/login">Masuk</Link>
                </Button>
                <Button asChild variant="gradient">
                  <Link href="/register">Daftar</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
