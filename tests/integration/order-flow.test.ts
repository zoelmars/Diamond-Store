import { rm } from "node:fs/promises";
import path from "node:path";
import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/server/db";
import { registerUser } from "@/server/services/auth-service";
import {
  cancelOrder,
  createOrder,
  getAdminDashboard,
  getCustomerDashboard,
  getCustomerOrder,
  uploadPaymentProof,
} from "@/server/services/order-service";
import {
  deliverOrder,
  rejectPayment,
  verifyPayment,
} from "@/server/services/admin-service";

const uploadDir = path.resolve(process.cwd(), "storage/test-proofs");

let customerId: string;
let otherCustomerId: string;
let adminId: string;

function pngProof(name = "bukti.png") {
  const bytes = Buffer.from([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
  ]);
  return new File([bytes], name, { type: "image/png" });
}

async function createCustomer(email: string, name = "Customer") {
  return prisma.user.create({
    data: {
      name,
      email,
      passwordHash: "not-used-in-test",
      role: "CUSTOMER",
    },
  });
}

async function createAdmin(email = "admin-test@example.com") {
  return prisma.user.create({
    data: {
      name: "Admin Test",
      email,
      passwordHash: "not-used-in-test",
      role: "ADMIN",
    },
  });
}

async function createTestOrder(amount = 500) {
  return createOrder(customerId, {
    gameUserId: "123456789",
    gameServerId: "2001",
    diamondAmount: amount,
  });
}

beforeEach(async () => {
  await prisma.orderStatusHistory.deleteMany();
  await prisma.delivery.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.order.deleteMany();
  await prisma.user.deleteMany();

  const customer = await createCustomer("customer@example.com");
  const other = await createCustomer("other@example.com", "Customer Lain");
  const admin = await createAdmin();
  customerId = customer.id;
  otherCustomerId = other.id;
  adminId = admin.id;
});

afterAll(async () => {
  await rm(uploadDir, { recursive: true, force: true });
  await prisma.$disconnect();
});

describe("order creation", () => {
  it("menghitung total di server dan mengabaikan total dari client", async () => {
    const order = await createOrder(customerId, {
      gameUserId: "123456789",
      gameServerId: "2001",
      diamondAmount: 250,
      totalPrice: 1,
      pricePerDiamond: 1,
    });

    expect(order.diamondAmount).toBe(250);
    expect(order.pricePerDiamond).toBe(1000);
    expect(order.totalPrice).toBe(250_000);
    expect(order.status).toBe("PENDING_PAYMENT");
    expect(order.history).toHaveLength(1);
    expect(order.orderNumber).toMatch(/^DS-\d{8}-[A-F0-9]{6}$/);
  });

  it("menolak nominal tidak valid tanpa menyimpan pesanan", async () => {
    await expect(
      createOrder(customerId, {
        gameUserId: "123456789",
        gameServerId: "2001",
        diamondAmount: 1.5,
      }),
    ).rejects.toMatchObject({ code: "VALIDATION" });

    expect(await prisma.order.count()).toBe(0);
  });

  it("menolak admin membuat pesanan customer", async () => {
    await expect(
      createOrder(adminId, {
        gameUserId: "123456789",
        gameServerId: "2001",
        diamondAmount: 100,
      }),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
  });

  it("membatasi akses detail pesanan hanya untuk pemilik", async () => {
    const order = await createTestOrder(100);
    expect(await getCustomerOrder(customerId, order.id)).not.toBeNull();
    expect(await getCustomerOrder(otherCustomerId, order.id)).toBeNull();
  });
});

describe("payment proof and verification", () => {
  it("menyimpan bukti, memverifikasi sebagai admin, lalu mengirim diamond", async () => {
    const order = await createTestOrder(500);

    const { paymentId } = await uploadPaymentProof(customerId, {
      orderId: order.id,
      method: "BANK_TRANSFER",
      file: pngProof(),
    });

    const afterUpload = await prisma.order.findUniqueOrThrow({
      where: { id: order.id },
    });
    expect(afterUpload.status).toBe("AWAITING_VERIFICATION");

    const payment = await prisma.payment.findUniqueOrThrow({
      where: { id: paymentId },
    });
    expect(payment.amount).toBe(order.totalPrice);
    expect(payment.status).toBe("PENDING");

    await expect(
      verifyPayment(customerId, { orderId: order.id, paymentId }),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });

    const stillPending = await prisma.order.findUniqueOrThrow({
      where: { id: order.id },
    });
    expect(stillPending.status).toBe("AWAITING_VERIFICATION");

    await verifyPayment(adminId, {
      orderId: order.id,
      paymentId,
      note: "Dana masuk",
    });

    const paidOrder = await prisma.order.findUniqueOrThrow({
      where: { id: order.id },
      include: { payments: true },
    });
    expect(paidOrder.status).toBe("PAID");
    expect(paidOrder.paidAt).not.toBeNull();
    expect(paidOrder.payments[0]?.status).toBe("VERIFIED");
    expect(paidOrder.payments[0]?.verifiedById).toBe(adminId);

    await expect(
      verifyPayment(adminId, { orderId: order.id, paymentId }),
    ).rejects.toMatchObject({ code: "CONFLICT" });

    await expect(
      deliverOrder(customerId, { orderId: order.id }),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });

    await deliverOrder(adminId, {
      orderId: order.id,
      note: "Dikirim via game",
    });

    const delivered = await prisma.order.findUniqueOrThrow({
      where: { id: order.id },
      include: { delivery: true, history: true },
    });
    expect(delivered.status).toBe("DELIVERED");
    expect(delivered.deliveredAt).not.toBeNull();
    expect(delivered.delivery?.deliveredById).toBe(adminId);
    expect(delivered.history.map((entry) => entry.status)).toEqual([
      "PENDING_PAYMENT",
      "AWAITING_VERIFICATION",
      "PAID",
      "DELIVERED",
    ]);

    await expect(
      deliverOrder(adminId, { orderId: order.id }),
    ).rejects.toMatchObject({ code: "CONFLICT" });
  });

  it("menolak bukti dengan tipe file atau isi yang tidak valid", async () => {
    const order = await createTestOrder(100);

    await expect(
      uploadPaymentProof(customerId, {
        orderId: order.id,
        method: "BANK_TRANSFER",
        file: new File(["hello"], "bukti.txt", { type: "text/plain" }),
      }),
    ).rejects.toMatchObject({ code: "VALIDATION" });

    await expect(
      uploadPaymentProof(customerId, {
        orderId: order.id,
        method: "BANK_TRANSFER",
        file: new File(["bukan gambar"], "bukti.png", { type: "image/png" }),
      }),
    ).rejects.toMatchObject({ code: "VALIDATION" });

    expect(await prisma.payment.count()).toBe(0);
    const unchanged = await prisma.order.findUniqueOrThrow({
      where: { id: order.id },
    });
    expect(unchanged.status).toBe("PENDING_PAYMENT");
  });

  it("tidak mengizinkan customer mengunggah bukti untuk pesanan orang lain", async () => {
    const order = await createTestOrder(100);
    await expect(
      uploadPaymentProof(otherCustomerId, {
        orderId: order.id,
        method: "EWALLET",
        file: pngProof(),
      }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("menolak pembayaran lalu mengizinkan unggah ulang bukti", async () => {
    const order = await createTestOrder(300);
    const first = await uploadPaymentProof(customerId, {
      orderId: order.id,
      method: "EWALLET",
      file: pngProof("pertama.png"),
    });

    await expect(
      rejectPayment(adminId, {
        orderId: order.id,
        paymentId: first.paymentId,
        reason: "Nominal transfer tidak sesuai",
      }),
    ).resolves.toBeTruthy();

    const rejected = await prisma.order.findUniqueOrThrow({
      where: { id: order.id },
    });
    expect(rejected.status).toBe("PAYMENT_REJECTED");
    expect(rejected.adminNote).toBe("Nominal transfer tidak sesuai");

    await uploadPaymentProof(customerId, {
      orderId: order.id,
      method: "BANK_TRANSFER",
      file: pngProof("kedua.png"),
    });

    const reuploaded = await prisma.order.findUniqueOrThrow({
      where: { id: order.id },
      include: { payments: { orderBy: { createdAt: "asc" } } },
    });
    expect(reuploaded.status).toBe("AWAITING_VERIFICATION");
    expect(reuploaded.payments).toHaveLength(2);
    expect(reuploaded.payments[0]?.status).toBe("REJECTED");
    expect(reuploaded.payments[1]?.status).toBe("PENDING");
  });

  it("menolak unggahan kedua saat bukti masih menunggu verifikasi", async () => {
    const order = await createTestOrder(100);
    await uploadPaymentProof(customerId, {
      orderId: order.id,
      method: "BANK_TRANSFER",
      file: pngProof(),
    });

    await expect(
      uploadPaymentProof(customerId, {
        orderId: order.id,
        method: "BANK_TRANSFER",
        file: pngProof("lagi.png"),
      }),
    ).rejects.toMatchObject({ code: "CONFLICT" });
  });
});

describe("cancellation and guards", () => {
  it("membatalkan pesanan yang belum dibayar dan menolak aksi lanjutan", async () => {
    const order = await createTestOrder(200);

    await cancelOrder(customerId, { orderId: order.id });

    const cancelled = await prisma.order.findUniqueOrThrow({
      where: { id: order.id },
    });
    expect(cancelled.status).toBe("CANCELLED");

    await expect(
      uploadPaymentProof(customerId, {
        orderId: order.id,
        method: "BANK_TRANSFER",
        file: pngProof(),
      }),
    ).rejects.toMatchObject({ code: "CONFLICT" });

    await expect(
      cancelOrder(otherCustomerId, { orderId: order.id }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("tidak dapat mengirim pesanan yang belum diverifikasi", async () => {
    const order = await createTestOrder(100);
    await uploadPaymentProof(customerId, {
      orderId: order.id,
      method: "BANK_TRANSFER",
      file: pngProof(),
    });

    await expect(
      deliverOrder(adminId, { orderId: order.id }),
    ).rejects.toMatchObject({ code: "CONFLICT" });
  });
});

describe("registration and dashboard aggregates", () => {
  it("mendaftar customer dengan password ter-hash dan email unik", async () => {
    const user = await registerUser({
      name: "Siti",
      email: "Siti@Example.com",
      password: "rahasia123",
      confirmPassword: "rahasia123",
    });

    expect(user.email).toBe("siti@example.com");
    const stored = await prisma.user.findUniqueOrThrow({
      where: { id: user.id },
    });
    expect(stored.role).toBe("CUSTOMER");
    expect(stored.passwordHash).not.toBe("rahasia123");
    expect(stored.passwordHash.startsWith("$2")).toBe(true);

    await expect(
      registerUser({
        name: "Siti Lain",
        email: "siti@example.com",
        password: "rahasia123",
        confirmPassword: "rahasia123",
      }),
    ).rejects.toMatchObject({ code: "CONFLICT" });
  });

  it("menghitung statistik customer dan admin dari data nyata", async () => {
    const first = await createTestOrder(500);
    await uploadPaymentProof(customerId, {
      orderId: first.id,
      method: "BANK_TRANSFER",
      file: pngProof(),
    });
    const pending = await prisma.payment.findFirstOrThrow({
      where: { orderId: first.id },
    });
    await verifyPayment(adminId, {
      orderId: first.id,
      paymentId: pending.id,
    });
    await deliverOrder(adminId, { orderId: first.id });

    await createTestOrder(100);

    const customerStats = await getCustomerDashboard(customerId);
    expect(customerStats.totalOrders).toBe(2);
    expect(customerStats.activeOrders).toBe(1);
    expect(customerStats.deliveredDiamonds).toBe(500);
    expect(customerStats.totalSpent).toBe(500_000);

    const adminStats = await getAdminDashboard();
    expect(adminStats.awaitingVerification).toBe(0);
    expect(adminStats.readyToDeliver).toBe(0);
    expect(adminStats.pendingPayment).toBe(1);
    expect(adminStats.revenue).toBe(500_000);
    expect(adminStats.deliveredDiamonds).toBe(500);
    expect(adminStats.totalCustomers).toBe(2);
  });
});
