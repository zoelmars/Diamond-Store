import type { OrderStatus, PaymentStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { ORDER_STATUS_META, PAYMENT_STATUS_META } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function OrderStatusBadge({
  status,
  className,
  short = false,
}: {
  status: OrderStatus;
  className?: string;
  short?: boolean;
}) {
  const meta = ORDER_STATUS_META[status];
  return (
    <Badge variant={meta.tone} className={cn("whitespace-nowrap", className)}>
      {short ? meta.shortLabel : meta.label}
    </Badge>
  );
}

export function PaymentStatusBadge({
  status,
  className,
}: {
  status: PaymentStatus;
  className?: string;
}) {
  const meta = PAYMENT_STATUS_META[status];
  return (
    <Badge variant={meta.tone} className={cn("whitespace-nowrap", className)}>
      {meta.label}
    </Badge>
  );
}
