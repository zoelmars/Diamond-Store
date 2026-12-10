import { describe, expect, it } from "vitest";
import {
  cancelOrderSchema,
  deliverOrderSchema,
  loginSchema,
  registerSchema,
  rejectPaymentSchema,
  topupSchema,
  uploadProofSchema,
} from "@/lib/validation/schemas";

describe("topupSchema", () => {
  it("menerima input valid dan mengubah nominal menjadi angka", () => {
    const parsed = topupSchema.parse({
      gameUserId: "123456789",
      gameServerId: "2001",
      diamondAmount: "500",
      customerNote: "",
    });
    expect(parsed.diamondAmount).toBe(500);
    expect(parsed.customerNote).toBeUndefined();
  });

  it("menolak nominal pecahan dan nol", () => {
    expect(
      topupSchema.safeParse({
        gameUserId: "123456789",
        gameServerId: "2001",
        diamondAmount: "10.5",
      }).success,
    ).toBe(false);
    expect(
      topupSchema.safeParse({
        gameUserId: "123456789",
        gameServerId: "2001",
        diamondAmount: "0",
      }).success,
    ).toBe(false);
  });

  it("menolak User ID dan Server ID yang tidak valid", () => {
    expect(
      topupSchema.safeParse({
        gameUserId: "abc123",
        gameServerId: "2001",
        diamondAmount: "100",
      }).success,
    ).toBe(false);
    expect(
      topupSchema.safeParse({
        gameUserId: "123456789",
        gameServerId: "20",
        diamondAmount: "100",
      }).success,
    ).toBe(false);
  });

  it("mengabaikan field tambahan seperti totalPrice dari client", () => {
    const parsed = topupSchema.parse({
      gameUserId: "123456789",
      gameServerId: "2001",
      diamondAmount: "100",
      totalPrice: 1,
    });
    expect(parsed).not.toHaveProperty("totalPrice");
  });
});

describe("auth schemas", () => {
  it("menormalkan email menjadi huruf kecil", () => {
    const parsed = loginSchema.parse({
      email: "  User@Example.COM ",
      password: "rahasia123",
    });
    expect(parsed.email).toBe("user@example.com");
  });

  it("menolak password lemah", () => {
    const result = registerSchema.safeParse({
      name: "Budi",
      email: "budi@example.com",
      password: "abcdefgh",
      confirmPassword: "abcdefgh",
    });
    expect(result.success).toBe(false);
  });

  it("menolak konfirmasi password yang berbeda", () => {
    const result = registerSchema.safeParse({
      name: "Budi",
      email: "budi@example.com",
      password: "abcdef123",
      confirmPassword: "abcdef124",
    });
    expect(result.success).toBe(false);
  });
});

describe("admin action schemas", () => {
  it("mewajibkan alasan penolakan minimal 5 karakter", () => {
    expect(
      rejectPaymentSchema.safeParse({
        orderId: "o1",
        paymentId: "p1",
        reason: "no",
      }).success,
    ).toBe(false);
  });

  it("menerima catatan pengiriman opsional", () => {
    const parsed = deliverOrderSchema.parse({ orderId: "o1", note: "" });
    expect(parsed.note).toBeUndefined();
  });

  it("memvalidasi metode pembayaran", () => {
    expect(
      uploadProofSchema.safeParse({ orderId: "o1", method: "CRYPTO" }).success,
    ).toBe(false);
    expect(
      cancelOrderSchema.safeParse({ orderId: "" }).success,
    ).toBe(false);
  });
});
