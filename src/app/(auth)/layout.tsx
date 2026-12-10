import type { ReactNode } from "react";
import { CheckCircle2, Gem, ShieldCheck, Sparkles } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Badge } from "@/components/ui/badge";
import { PRICE_PER_DIAMOND } from "@/lib/constants";
import { formatIDR } from "@/lib/utils";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <aside className="relative hidden w-1/2 flex-col justify-between overflow-hidden border-r border-white/5 bg-black/30 p-10 lg:flex xl:p-14">
        <div className="hero-grid absolute inset-0" aria-hidden />
        <div className="glow-orb -left-20 top-1/4 h-72 w-72 opacity-30" aria-hidden />
        <div className="glow-orb -right-10 bottom-10 h-64 w-64 opacity-20" aria-hidden />

        <div className="relative">
          <Logo />
        </div>

        <div className="relative max-w-md">
          <Badge variant="primary" className="mb-4 gap-1.5">
            <Sparkles className="h-3 w-3" /> Mobile Legends Diamond
          </Badge>
          <h2 className="font-display text-3xl font-bold leading-tight tracking-tight xl:text-4xl">
            Satu akun untuk semua{" "}
            <span className="text-gradient">transaksi diamond</span> kamu.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Pantau status pembayaran, unggah bukti transfer, dan lihat riwayat
            pengiriman diamond dalam satu dashboard yang rapi.
          </p>

          <ul className="mt-8 space-y-3 text-sm">
            {[
              "Harga tetap Rp1.000 per diamond",
              "Pembayaran manual yang diverifikasi admin",
              "Riwayat pesanan dan status transparan",
            ].map((item) => (
              <li key={item} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                <span className="text-muted-foreground">{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cta shadow-glow-sm">
              <Gem className="h-5 w-5 text-white" />
            </span>
            <div>
              <p className="font-display text-xl font-bold text-gradient">
                {formatIDR(PRICE_PER_DIAMOND)}
              </p>
              <p className="text-xs text-muted-foreground">
                Harga per diamond, tanpa biaya tersembunyi
              </p>
            </div>
          </div>
        </div>

        <div className="relative flex items-center gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          Keamanan akun dengan password ter-hash dan sesi terenkripsi.
        </div>
      </aside>

      <div className="flex w-full flex-col lg:w-1/2">
        <div className="flex h-16 items-center px-5 lg:hidden">
          <Logo />
        </div>
        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
    </div>
  );
}
