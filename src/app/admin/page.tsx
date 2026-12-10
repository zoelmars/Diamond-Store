import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Clock3,
  CreditCard,
  Gem,
  PackageCheck,
  ReceiptText,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import { OrdersTable } from "@/components/orders/orders-table";
import { EmptyState } from "@/components/shared/empty-state";
import { StatCard } from "@/components/shared/stat-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateTime, formatIDR, formatNumber } from "@/lib/utils";
import { requireAdmin } from "@/server/guards";
import { getAdminDashboard } from "@/server/services/order-service";

export const metadata: Metadata = { title: "Admin Overview" };

export default async function AdminOverviewPage() {
  await requireAdmin();
  const data = await getAdminDashboard();

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Badge variant="primary" className="mb-2 gap-1.5">
            <ShieldCheck className="h-3 w-3" /> Admin Dashboard
          </Badge>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Operasional Toko
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Verifikasi pembayaran manual dan kirim diamond ke customer.
          </p>
        </div>
        <Button asChild variant="gradient">
          <Link href="/admin/orders">
            Kelola Pesanan <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Menunggu Verifikasi"
          value={formatNumber(data.awaitingVerification)}
          hint="Bukti pembayaran perlu diperiksa"
          icon={<Clock3 />}
          accent="amber"
        />
        <StatCard
          label="Siap Dikirim"
          value={formatNumber(data.readyToDeliver)}
          hint="Pembayaran terverifikasi, belum dikirim"
          icon={<PackageCheck />}
          accent="violet"
        />
        <StatCard
          label="Belum Bayar"
          value={formatNumber(data.pendingPayment)}
          hint="Pesanan menunggu pembayaran customer"
          icon={<CreditCard />}
          accent="sky"
        />
        <StatCard
          label="Pendapatan Terverifikasi"
          value={formatIDR(data.revenue)}
          hint="Total pesanan PAID + DELIVERED"
          icon={<Wallet />}
          accent="emerald"
        />
        <StatCard
          label="Diamond Terkirim"
          value={`${formatNumber(data.deliveredDiamonds)}`}
          hint="Akumulasi pesanan selesai"
          icon={<Gem />}
          accent="rose"
        />
        <StatCard
          label="Total Customer"
          value={formatNumber(data.totalCustomers)}
          hint="Akun customer terdaftar"
          icon={<Users />}
          accent="sky"
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="text-base">Antrean Verifikasi</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                Bukti pembayaran terbaru yang menunggu pemeriksaan.
              </p>
            </div>
            <Badge variant="warning">
              {formatNumber(data.awaitingVerification)} menunggu
            </Badge>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {data.verificationQueue.length === 0 ? (
              <EmptyState
                icon={<CheckCircle2 />}
                title="Tidak ada antrean verifikasi"
                description="Semua bukti pembayaran yang masuk sudah diperiksa."
                className="py-10"
              />
            ) : (
              data.verificationQueue.map((order) => (
                <Link
                  key={order.id}
                  href={`/admin/orders/${order.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-secondary/20 px-4 py-3 transition-colors hover:border-amber-500/40 hover:bg-amber-500/5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-mono text-xs font-semibold">
                      {order.orderNumber}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {order.user.name} · {order.user.email}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {formatDateTime(order.updatedAt)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold">
                      {formatIDR(order.totalPrice)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatNumber(order.diamondAmount)} diamond
                    </p>
                  </div>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <div>
              <CardTitle className="text-base">Siap Dikirim</CardTitle>
              <p className="mt-1 text-xs text-muted-foreground">
                Pembayaran sudah diverifikasi, tunggu pengiriman manual.
              </p>
            </div>
            <Badge variant="primary">
              {formatNumber(data.readyToDeliver)} pesanan
            </Badge>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {data.deliveryQueue.length === 0 ? (
              <EmptyState
                icon={<PackageCheck />}
                title="Tidak ada pengiriman tertunda"
                description="Semua pesanan terverifikasi sudah ditandai terkirim."
                className="py-10"
              />
            ) : (
              data.deliveryQueue.map((order) => (
                <Link
                  key={order.id}
                  href={`/admin/orders/${order.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-secondary/20 px-4 py-3 transition-colors hover:border-primary/40 hover:bg-primary/5"
                >
                  <div className="min-w-0">
                    <p className="truncate font-mono text-xs font-semibold">
                      {order.orderNumber}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {order.user.name} · ID {order.gameUserId} (
                      {order.gameServerId})
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      Bayar terverifikasi {formatDateTime(order.paidAt ?? order.updatedAt)}
                    </p>
                  </div>
                  <p className="text-sm font-semibold">
                    {formatNumber(order.diamondAmount)}
                  </p>
                </Link>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle className="text-base">Pesanan Terbaru</CardTitle>
            <p className="mt-1 text-xs text-muted-foreground">
              Delapan transaksi terakhir yang masuk.
            </p>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link href="/admin/orders">
              Semua <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {data.recentOrders.length === 0 ? (
            <EmptyState
              icon={<ReceiptText />}
              title="Belum ada pesanan"
              description="Pesanan customer akan muncul di sini setelah dibuat."
              className="py-10"
            />
          ) : (
            <OrdersTable orders={data.recentOrders} admin />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
