import { describe, expect, it } from "vitest";
import {
  canCustomerCancel,
  canDeliverOrder,
  canUploadProof,
  canVerifyPayment,
  getOrderProgress,
  isActiveOrder,
  isFinalOrder,
  isOrderStatus,
} from "@/lib/order-status";

describe("order status rules", () => {
  it("hanya mengizinkan upload bukti pada status awal atau setelah ditolak", () => {
    expect(canUploadProof("PENDING_PAYMENT")).toBe(true);
    expect(canUploadProof("PAYMENT_REJECTED")).toBe(true);
    expect(canUploadProof("AWAITING_VERIFICATION")).toBe(false);
    expect(canUploadProof("PAID")).toBe(false);
    expect(canUploadProof("DELIVERED")).toBe(false);
    expect(canUploadProof("CANCELLED")).toBe(false);
  });

  it("membatasi pembatalan customer", () => {
    expect(canCustomerCancel("PENDING_PAYMENT")).toBe(true);
    expect(canCustomerCancel("PAYMENT_REJECTED")).toBe(true);
    expect(canCustomerCancel("AWAITING_VERIFICATION")).toBe(false);
    expect(canCustomerCancel("PAID")).toBe(false);
  });

  it("hanya memverifikasi pembayaran yang menunggu verifikasi", () => {
    expect(canVerifyPayment("AWAITING_VERIFICATION")).toBe(true);
    expect(canVerifyPayment("PAID")).toBe(false);
    expect(canVerifyPayment("PENDING_PAYMENT")).toBe(false);
  });

  it("hanya mengirim pesanan yang sudah dibayar", () => {
    expect(canDeliverOrder("PAID")).toBe(true);
    expect(canDeliverOrder("AWAITING_VERIFICATION")).toBe(false);
    expect(canDeliverOrder("DELIVERED")).toBe(false);
  });

  it("menandai status aktif dan final dengan benar", () => {
    expect(isActiveOrder("AWAITING_VERIFICATION")).toBe(true);
    expect(isActiveOrder("DELIVERED")).toBe(false);
    expect(isFinalOrder("DELIVERED")).toBe(true);
    expect(isFinalOrder("CANCELLED")).toBe(true);
    expect(isFinalOrder("PAID")).toBe(false);
  });

  it("memvalidasi string status", () => {
    expect(isOrderStatus("PAID")).toBe(true);
    expect(isOrderStatus("paid")).toBe(false);
    expect(isOrderStatus("UNKNOWN")).toBe(false);
  });

  it("memetakan progres pesanan", () => {
    expect(getOrderProgress("PENDING_PAYMENT")).toBe(0);
    expect(getOrderProgress("AWAITING_VERIFICATION")).toBe(1);
    expect(getOrderProgress("PAYMENT_REJECTED")).toBe(1);
    expect(getOrderProgress("PAID")).toBe(2);
    expect(getOrderProgress("DELIVERED")).toBe(3);
  });
});
