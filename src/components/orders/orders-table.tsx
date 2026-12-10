import Link from "next/link";
import type { OrderStatus } from "@prisma/client";
import { ArrowRight, ChevronRight } from "lucide-react";
import { OrderStatusBadge } from "@/components/orders/order-status-badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatDateTime, formatIDR, formatNumber } from "@/lib/utils";

export type OrderTableRow = {
  id: string;
  orderNumber: string;
  diamondAmount: number;
  totalPrice: number;
  status: OrderStatus;
  createdAt: Date;
  user?: { name: string; email: string };
};

export function OrdersTable({
  orders,
  admin = false,
}: {
  orders: OrderTableRow[];
  admin?: boolean;
}) {
  const basePath = admin ? "/admin/orders" : "/orders";

  return (
    <>
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Pesanan</TableHead>
              {admin && <TableHead>Customer</TableHead>}
              <TableHead>Diamond</TableHead>
              <TableHead>Total</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.map((order) => (
              <TableRow key={order.id}>
                <TableCell>
                  <Link
                    href={`${basePath}/${order.id}`}
                    className="font-mono text-xs font-semibold text-foreground hover:text-primary"
                  >
                    {order.orderNumber}
                  </Link>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {formatDateTime(order.createdAt)}
                  </p>
                </TableCell>
                {admin && (
                  <TableCell>
                    <p className="max-w-[180px] truncate text-sm font-medium">
                      {order.user?.name ?? "—"}
                    </p>
                    <p className="max-w-[180px] truncate text-xs text-muted-foreground">
                      {order.user?.email ?? "—"}
                    </p>
                  </TableCell>
                )}
                <TableCell className="text-sm font-medium">
                  {formatNumber(order.diamondAmount)}
                </TableCell>
                <TableCell className="text-sm font-semibold">
                  {formatIDR(order.totalPrice)}
                </TableCell>
                <TableCell>
                  <OrderStatusBadge status={order.status} />
                </TableCell>
                <TableCell className="text-right">
                  <Button asChild variant="ghost" size="sm">
                    <Link href={`${basePath}/${order.id}`}>
                      Detail <ChevronRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="space-y-3 md:hidden">
        {orders.map((order) => (
          <Link
            key={order.id}
            href={`${basePath}/${order.id}`}
            className="block rounded-xl border border-border/70 bg-secondary/20 p-4 transition-colors hover:border-primary/30"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="truncate font-mono text-xs font-semibold">
                  {order.orderNumber}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {formatDateTime(order.createdAt)}
                </p>
                {admin && (
                  <p className="mt-1 truncate text-xs text-muted-foreground">
                    {order.user?.name} · {order.user?.email}
                  </p>
                )}
              </div>
              <OrderStatusBadge status={order.status} short />
            </div>
            <div className="mt-3 flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                {formatNumber(order.diamondAmount)}
              </span>
              <span className="flex items-center gap-1 font-semibold">
                {formatIDR(order.totalPrice)}
                <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
