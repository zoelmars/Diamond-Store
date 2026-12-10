import type { Metadata } from "next";
import Link from "next/link";
import { Gem, Plus, ReceiptText } from "lucide-react";
import { OrdersTable } from "@/components/orders/orders-table";
import { EmptyState } from "@/components/shared/empty-state";
import { Pagination } from "@/components/shared/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ORDER_PAGE_SIZE, ORDER_STATUS_META } from "@/lib/constants";
import { cn, formatNumber } from "@/lib/utils";
import { requireCustomer } from "@/server/guards";
import { listCustomerOrders } from "@/server/services/order-service";

export const metadata: Metadata = { title: "Pesanan Saya" };

const tabs = [
  { label: "Semua", value: undefined },
  { label: "Belum Bayar", value: "PENDING_PAYMENT" },
  { label: "Verifikasi", value: "AWAITING_VERIFICATION" },
  { label: "Ditolak", value: "PAYMENT_REJECTED" },
  { label: "Diproses", value: "PAID" },
  { label: "Selesai", value: "DELIVERED" },
  { label: "Dibatalkan", value: "CANCELLED" },
];

export default async function OrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; page?: string }>;
}) {
  const user = await requireCustomer();
  const params = await searchParams;
  const page = Math.max(Number.parseInt(params.page ?? "1", 10) || 1, 1);

  const result = await listCustomerOrders(user.id, {
    status: params.status,
    page,
    pageSize: ORDER_PAGE_SIZE,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Badge variant="primary" className="mb-2">
            Riwayat Transaksi
          </Badge>
          <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
            Pesanan Saya
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {formatNumber(result.total)} pesanan tercatat di akunmu.
          </p>
        </div>
        <Button asChild variant="gradient">
          <Link href="/topup">
            <Plus className="h-4 w-4" /> Pesanan Baru
          </Link>
        </Button>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {tabs.map((tab) => {
          const active =
            (tab.value ?? undefined) === (result.status ?? undefined);
          const href = tab.value
            ? `/orders?status=${tab.value}`
            : "/orders";
          return (
            <Link
              key={tab.label}
              href={href}
              className={cn(
                "shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors",
                active
                  ? "border-primary/40 bg-primary/15 text-primary"
                  : "border-border/70 bg-secondary/30 text-muted-foreground hover:border-primary/30 hover:text-foreground",
              )}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">
            {result.status
              ? ORDER_STATUS_META[result.status].label
              : "Semua Pesanan"}
          </CardTitle>
          <Badge variant="outline">{formatNumber(result.total)} total</Badge>
        </CardHeader>
        <CardContent>
          {result.orders.length === 0 ? (
            <EmptyState
              icon={<ReceiptText />}
              title={
                result.status
                  ? "Tidak ada pesanan pada filter ini"
                  : "Belum ada pesanan"
              }
              description={
                result.status
                  ? "Coba pilih filter status lain atau buat pesanan baru."
                  : "Buat pesanan top up pertamamu dan ikuti statusnya sampai diamond terkirim."
              }
              action={
                <Button asChild variant="gradient">
                  <Link href="/topup">
                    <Gem className="h-4 w-4" /> Top Up Diamond
                  </Link>
                </Button>
              }
            />
          ) : (
            <div className="space-y-4">
              <OrdersTable orders={result.orders} />
              <Pagination
                page={result.page}
                totalPages={result.totalPages}
                basePath="/orders"
                params={{ status: result.status }}
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
