import type { OrderStatus } from "@prisma/client";
import { ACTIVE_ORDER_STATUSES } from "@/lib/constants";

export const CUSTOMER_CANCELLABLE_STATUSES: OrderStatus[] = [
  "PENDING_PAYMENT",
  "PAYMENT_REJECTED",
];

export const PROOF_UPLOADABLE_STATUSES: OrderStatus[] = [
  "PENDING_PAYMENT",
  "PAYMENT_REJECTED",
];

export function canCustomerCancel(status: OrderStatus): boolean {
  return CUSTOMER_CANCELLABLE_STATUSES.includes(status);
}

export function canUploadProof(status: OrderStatus): boolean {
  return PROOF_UPLOADABLE_STATUSES.includes(status);
}

export function canVerifyPayment(status: OrderStatus): boolean {
  return status === "AWAITING_VERIFICATION";
}

export function canDeliverOrder(status: OrderStatus): boolean {
  return status === "PAID";
}

export function isActiveOrder(status: OrderStatus): boolean {
  return ACTIVE_ORDER_STATUSES.includes(status);
}

export function isFinalOrder(status: OrderStatus): boolean {
  return status === "DELIVERED" || status === "CANCELLED";
}

export function isOrderStatus(value: string): value is OrderStatus {
  return (
    value === "PENDING_PAYMENT" ||
    value === "AWAITING_VERIFICATION" ||
    value === "PAYMENT_REJECTED" ||
    value === "PAID" ||
    value === "DELIVERED" ||
    value === "CANCELLED"
  );
}

export function getOrderProgress(status: OrderStatus): number {
  switch (status) {
    case "PENDING_PAYMENT":
      return 0;
    case "AWAITING_VERIFICATION":
    case "PAYMENT_REJECTED":
      return 1;
    case "PAID":
      return 2;
    case "DELIVERED":
      return 3;
    case "CANCELLED":
      return 0;
  }
}
