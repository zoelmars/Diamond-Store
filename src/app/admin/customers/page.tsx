import type { Metadata } from "next";
import Link from "next/link";
import { Search, Users, X } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { Pagination } from "@/components/shared/pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDate, formatNumber, initials } from "@/lib/utils";
import { requireAdmin } from "@/server/guards";
import { listCustomers } from "@/server/services/order-service";

export const metadata: Metadata = { title: "Pelanggan" };

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const page = Math.max(Number.parseInt(params.page ?? "1", 10) || 1, 1);

  const result = await listCustomers({ q: params.q, page, pageSize: 20 });

  return (
    <div className="space-y-6">
      <div>
        <Badge variant="primary" className="mb-2">
          Data Customer
        </Badge>
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Pelanggan
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          {formatNumber(result.total)} akun customer terdaftar.
        </p>
      </div>

      <Card>
        <CardContent className="p-4 sm:p-5">
          <form
            action="/admin/customers"
            method="get"
            className="flex flex-col gap-3 sm:flex-row"
          >
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                name="q"
                defaultValue={result.q ?? ""}
                placeholder="Cari nama atau email customer"
                className="pl-10"
                maxLength={100}
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" variant="outline">
                <Search className="h-4 w-4" /> Cari
              </Button>
              {result.q && (
                <Button asChild variant="ghost">
                  <Link href="/admin/customers">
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
          <CardTitle className="text-base">Daftar Customer</CardTitle>
          <Badge variant="outline">{formatNumber(result.total)} akun</Badge>
        </CardHeader>
        <CardContent>
          {result.customers.length === 0 ? (
            <EmptyState
              icon={<Users />}
              title="Tidak ada customer"
              description={
                result.q
                  ? "Tidak ada customer yang cocok dengan pencarian."
                  : "Customer yang mendaftar akan muncul di sini."
              }
            />
          ) : (
            <div className="space-y-4">
              <div className="hidden sm:block">
                <Table>
                  <TableHeader>
                    <TableRow className="hover:bg-transparent">
                      <TableHead>Customer</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Terdaftar</TableHead>
                      <TableHead className="text-right">Pesanan</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {result.customers.map((customer) => (
                      <TableRow key={customer.id}>
                        <TableCell>
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                              {initials(customer.name)}
                            </span>
                            <span className="text-sm font-medium">
                              {customer.name}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {customer.email}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {formatDate(customer.createdAt)}
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge variant="secondary">
                            {formatNumber(customer._count.orders)}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              <div className="space-y-2.5 sm:hidden">
                {result.customers.map((customer) => (
                  <div
                    key={customer.id}
                    className="rounded-xl border border-border/70 bg-secondary/20 p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-bold text-primary">
                          {initials(customer.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {customer.name}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {customer.email}
                          </p>
                        </div>
                      </div>
                      <Badge variant="secondary">
                        {formatNumber(customer._count.orders)} order
                      </Badge>
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">
                      Terdaftar {formatDate(customer.createdAt)}
                    </p>
                  </div>
                ))}
              </div>

              <Pagination
                page={result.page}
                totalPages={result.totalPages}
                basePath="/admin/customers"
                params={{ q: result.q }}
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
