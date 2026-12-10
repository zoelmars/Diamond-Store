import type { Metadata } from "next";
import { Gamepad2, Gem, Info, ShieldCheck, Timer } from "lucide-react";
import { TopupForm } from "@/components/forms/topup-form";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  MAX_DIAMONDS,
  MIN_DIAMONDS,
  MLBB_GAME,
  PRICE_PER_DIAMOND,
} from "@/lib/constants";
import { formatIDR, formatNumber } from "@/lib/utils";
import { requireCustomer } from "@/server/guards";

export const metadata: Metadata = { title: "Top Up Diamond" };

export default async function TopupPage({
  searchParams,
}: {
  searchParams: Promise<{ amount?: string }>;
}) {
  await requireCustomer();
  const params = await searchParams;
  const requestedAmount = Number(params.amount);
  const defaultAmount =
    Number.isInteger(requestedAmount) &&
    requestedAmount >= MIN_DIAMONDS &&
    requestedAmount <= MAX_DIAMONDS
      ? requestedAmount
      : undefined;

  return (
    <div className="space-y-8">
      <div>
        <Badge variant="primary" className="mb-2">
          Top Up Diamond
        </Badge>
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Isi nominal diamond
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Harga tetap {formatIDR(PRICE_PER_DIAMOND)} per diamond. Total dihitung
          dan divalidasi ulang di server.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Form Pembelian</CardTitle>
            <p className="text-sm text-muted-foreground">
              Masukkan data akun Mobile Legends dan nominal diamond.
            </p>
          </CardHeader>
          <CardContent>
            <TopupForm defaultAmount={defaultAmount} />
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-cta text-white shadow-glow-sm">
                  <Gamepad2 className="h-5 w-5" />
                </span>
                <div>
                  <CardTitle className="text-base">{MLBB_GAME.name}</CardTitle>
                  <p className="text-xs text-muted-foreground">
                    Publisher: {MLBB_GAME.publisher}
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between rounded-lg border border-border/70 bg-secondary/30 px-3 py-2">
                <span className="flex items-center gap-2 text-muted-foreground">
                  <Gem className="h-4 w-4 text-primary" /> Harga per diamond
                </span>
                <span className="font-semibold">
                  {formatIDR(PRICE_PER_DIAMOND)}
                </span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-border/70 bg-secondary/30 px-3 py-2">
                <span className="text-muted-foreground">Nominal per pesanan</span>
                <span className="font-semibold">
                  {formatNumber(MIN_DIAMONDS)} – {formatNumber(MAX_DIAMONDS)}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Hanya tersedia diamond untuk {MLBB_GAME.name}. Nominal wajib
                bilangan bulat.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Setelah pesanan dibuat</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              {[
                {
                  icon: Info,
                  text: "Detail pembayaran dan nomor pesanan muncul di halaman pesanan.",
                },
                {
                  icon: ShieldCheck,
                  text: "Unggah bukti transfer agar admin dapat memverifikasi.",
                },
                {
                  icon: Timer,
                  text: "Status berubah setelah admin memeriksa dan mengirim diamond.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.text} className="flex gap-2.5">
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {item.text}
                    </p>
                  </div>
                );
              })}
            </CardContent>
          </Card>

          <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-xs leading-relaxed text-amber-100/90">
            Pastikan User ID dan Server ID benar. Diamond yang sudah dikirim ke
            data yang salah tidak dapat ditarik kembali.
          </div>
        </div>
      </div>
    </div>
  );
}
