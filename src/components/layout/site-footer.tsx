import Link from "next/link";
import { Gem } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { MLBB_GAME } from "@/lib/constants";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-white/5 bg-black/20">
      <div className="container grid gap-10 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
            Toko diamond {MLBB_GAME.name} dengan harga tetap Rp1.000 per
            diamond. Pembayaran manual, diverifikasi admin, dan pengiriman
            dilakukan langsung oleh tim kami.
          </p>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-muted-foreground">
            <Gem className="h-3.5 w-3.5 text-primary" />
            Harga transparan tanpa biaya tersembunyi
          </div>
        </div>

        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Navigasi
          </p>
          <ul className="space-y-2.5 text-sm text-muted-foreground">
            <li>
              <Link href="/#harga" className="hover:text-foreground">
                Harga Diamond
              </Link>
            </li>
            <li>
              <Link href="/#cara-kerja" className="hover:text-foreground">
                Cara Kerja
              </Link>
            </li>
            <li>
              <Link href="/#faq" className="hover:text-foreground">
                FAQ
              </Link>
            </li>
            <li>
              <Link href="/dashboard" className="hover:text-foreground">
                Dashboard Customer
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Akun
          </p>
          <ul className="space-y-2.5 text-sm text-muted-foreground">
            <li>
              <Link href="/login" className="hover:text-foreground">
                Masuk
              </Link>
            </li>
            <li>
              <Link href="/register" className="hover:text-foreground">
                Daftar
              </Link>
            </li>
            <li>
              <Link href="/orders" className="hover:text-foreground">
                Status Pesanan
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/5">
        <div className="container flex flex-col items-center justify-between gap-2 py-5 text-xs text-muted-foreground sm:flex-row">
          <p>
            © {new Date().getFullYear()} Diamond Store. Seluruh transaksi
            tercatat di database.
          </p>
          <p>Pembayaran diverifikasi manual · Pengiriman manual</p>
        </div>
      </div>
    </footer>
  );
}
