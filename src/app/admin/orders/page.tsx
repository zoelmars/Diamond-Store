import type { Metadata } from "next";
import Link from "next/link";
import { Filter, ReceiptText, Search, X } from "lucide-react";
import { OrdersTable } from "@/components/orders/orders-table";
import { EmptyState } from "@/components/shared/empty-state";
import { Pagination } from "@/components/shared/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  ADMIN_PAGE_SIZE,
  ORDER_STATUS_META,
  ORDER_STATUS_VALUES,
} from "@/lib/constants";
import { formatNumber } from "@/lib/utils";
import { requireAdmin } from "@/server/guards";
import { listAdminOrders } from "@/server/services/order-service";

export const metadata: Metadata = { title: "Kelola Pesanan" };

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const page = Math.max(Number.parseInt(params.page ?? "1", 10) || 1, 1);

  const result = await listAdminOrders({
    status: params.status,
    q: params.q,
    page,
    pageSize: ADMIN_PAGE_SIZE,
  });

  const hasFilter = Boolean(result.status || result.q);

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="primary" className="mb-2">
          Manajemen Pesanan
        </Badge>
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Semua Pesanan
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {formatNumber(result.total)} pesanan ditemukan. Klik detail untuk
          memverifikasi pembayaran dan mengirim diamond.
        </p>
      </div>

      <Card>
        <CardContent className="p-4 sm:p-5">
          <form
            action="/admin/orders"
            method="get"
            className="flex flex-col gap-3 lg:flex-row"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                name="q"
                defaultValue={result.q ?? ""}
                placeholder="Cari nomor pesanan, email, nama, atau User ID"
                className="pl-10"
                maxLength={100}
              />
            </div>
            <Select
              name="status"
              defaultValue={result.status ?? ""}
              className="lg:w-56"
              aria-label="Filter status pesanan"
            >
              <option value="">Semua status</option>
              {ORDER_STATUS_VALUES.map((status) => (
                <option key={status} value={status}>
                  {ORDER_STATUS_META[status].label}
                </option>
              ))}
            </Select>
            <div className="flex gap-2">
              <Button type="submit" variant="outline" className="flex-1 lg:flex-none">
                <Filter className="h-4 w-4" /> Terapkan
              </Button>
              {hasFilter && (
                <Button asChild variant="ghost" className="flex-1 lg:flex-none">
                  <Link href="/admin/orders">
                    <X className="h-4 w-4" /> Reset
                  </Link>
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">Daftar Pesanan</CardTitle>
          <Badge variant="outline">{formatNumber(result.total)} total</Badge>
        </CardHeader>
        <CardContent>
          {result.orders.length === 0 ? (
            <EmptyState
              icon={<ReceiptText />}
              title="Tidak ada pesanan"
              description={
                hasFilter
                  ? "Tidak ada pesanan yang cocok dengan filter yang dipilih."
                  : "Pesanan customer akan muncul di sini setelah dibuat."
              }
              action={
                hasFilter ? (
                  <Button asChild variant="outline">
                    <Link href="/admin/orders">Hapus Filter</Link>
                  </Button>
                ) : undefined
              }
            />
          ) : (
            <div className="space-y-4">
              <OrdersTable orders={result.orders} admin />
              <Pagination
                page={result.page}
                totalPages={result.totalPages}
                basePath="/admin/orders"
                params={{ status: result.status, q: result.q }}
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
