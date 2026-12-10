import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  Gem,
  Plus,
  ReceiptText,
  Wallet,
} from "lucide-react";
import { OrdersTable } from "@/components/orders/orders-table";
import { EmptyState } from "@/components/shared/empty-state";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatIDR, formatNumber } from "@/lib/utils";
import { requireCustomer } from "@/server/guards";
import { getCustomerDashboard } from "@/server/services/order-service";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requireCustomer();
  const stats = await getCustomerDashboard(user.id);

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Badge variant="primary" className="mb-2">
            Dashboard Customer
          </Badge>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Halo, {user.name.split(" ")[0]} 
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Pantau pesanan diamond dan status pembayaran kamu di sini.
          </p>
        </div>
        <Button asChild variant="gradient">
          <Link href="/topup">
            <Plus className="h-4 w-4" /> Top Up Diamond
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Pesanan"
          value={formatNumber(stats.totalOrders)}
          hint="Semua pesanan yang pernah dibuat"
          icon={<ReceiptText />}
          accent="sky"
        />
        <StatCard
          label="Pesanan Aktif"
          value={formatNumber(stats.activeOrders)}
          hint="Belum selesai atau dibatalkan"
          icon={<Clock3 />}
          accent="amber"
        />
        <StatCard
          label="Diamond Diterima"
          value={`${formatNumber(stats.deliveredDiamonds)}`}
          hint="Total diamond yang sudah dikirim"
          icon={<Gem />}
          accent="violet"
        />
        <StatCard
          label="Total Pembayaran"
          value={formatIDR(stats.totalSpent)}
          hint="Pesanan terverifikasi & terkirim"
          icon={<Wallet />}
          accent="emerald"
        />
      </div>

      {stats.activeOrders > 0 && (
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-primary/25 bg-primary/5 p-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Clock3 className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold">
                Kamu punya {stats.activeOrders} pesanan yang sedang berjalan
              </p>
              <p className="text-xs text-muted-foreground">
                Cek status terbaru untuk mengetahui langkah berikutnya.
              </p>
            </div>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/orders">
              Lihat Pesanan <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      )}

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Pesanan Terbaru</CardTitle>
            <p className="mt-1 text-sm text-muted-foreground">
              Lima transaksi terakhir di akunmu.
            </p>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link href="/orders">
              Semua <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {stats.recentOrders.length === 0 ? (
            <EmptyState
              icon={<Gem />}
              title="Belum ada pesanan"
              description="Mulai top up diamond pertamamu. Harga tetap Rp1.000 per diamond."
              action={
                <Button asChild variant="gradient">
                  <Link href="/topup">
                    <Plus className="h-4 w-4" /> Buat Pesanan Pertama
                  </Link>
                </Button>
              }
            />
          ) : (
            <OrdersTable orders={stats.recentOrders} />
          )}
        </CardContent>
      </Card>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Alur Transaksi</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              {
                title: "Buat pesanan",
                description:
                  "Isi User ID, Server ID, dan nominal diamond. Total dihitung server.",
              },
              {
                title: "Bayar & unggah bukti",
                description:
                  "Transfer sesuai total, lalu unggah bukti dari halaman pesanan.",
              },
              {
                title: "Admin verifikasi",
                description:
                  "Status berubah setelah admin memeriksa bukti pembayaran.",
              },
              {
                title: "Diamond dikirim",
                description:
                  "Admin mengirim diamond manual dan pesanan ditandai selesai.",
              },
            ].map((step, index) => (
              <div key={step.title} className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
                  {index + 1}
                </span>
                <div>
                  <p className="text-sm font-medium">{step.title}</p>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-primary/20 bg-primary/[0.04]">
          <CardHeader>
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-cta text-white shadow-glow-sm">
              <CheckCircle2 className="h-5 w-5" />
            </span>
            <CardTitle className="mt-2">Harga Tetap</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>
              Setiap diamond bernilai{" "}
              <span className="font-semibold text-foreground">Rp1.000</span>.
              Total pesanan = nominal × Rp1.000.
            </p>
            <Button asChild variant="gradient" className="w-full">
              <Link href="/topup">
                Hitung Nominal <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
