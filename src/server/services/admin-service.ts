import type { Prisma } from "@prisma/client";
import { ServiceError } from "@/lib/errors";
import {
  deliverOrderSchema,
  rejectPaymentSchema,
  verifyPaymentSchema,
} from "@/lib/validation/schemas";
import { prisma } from "@/server/db";

function firstZodMessage(error: { issues: { message: string }[] }): string {
  return error.issues[0]?.message ?? "Data tidak valid";
}

async function assertAdmin(tx: Prisma.TransactionClient, actorId: string) {
  const actor = await tx.user.findUnique({
    where: { id: actorId },
    select: { id: true, role: true },
  });
  if (!actor || actor.role !== "ADMIN") {
    throw new ServiceError(
      "FORBIDDEN",
      "Akses ditolak. Aksi ini hanya untuk admin.",
    );
  }
  return actor;
}

export async function verifyPayment(
  actorId: string,
  input: unknown,
): Promise<{ orderId: string }> {
  const parsed = verifyPaymentSchema.safeParse(input);
  if (!parsed.success) {
    throw new ServiceError("VALIDATION", firstZodMessage(parsed.error));
  }
  const { orderId, paymentId, note } = parsed.data;

  await prisma.$transaction(async (tx) => {
    await assertAdmin(tx, actorId);

    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: {
        payments: { where: { id: paymentId } },
      },
    });
    if (!order) throw new ServiceError("NOT_FOUND", "Pesanan tidak ditemukan");
    const payment = order.payments[0];
    if (!payment) {
      throw new ServiceError("NOT_FOUND", "Data pembayaran tidak ditemukan");
    }
    if (order.status !== "AWAITING_VERIFICATION" || payment.status !== "PENDING") {
      throw new ServiceError(
        "CONFLICT",
        "Pembayaran ini sudah diproses atau status pesanan tidak sesuai",
      );
    }

    const verifiedAt = new Date();
    const paymentUpdated = await tx.payment.updateMany({
      where: { id: paymentId, status: "PENDING", orderId },
      data: {
        status: "VERIFIED",
        verifiedById: actorId,
        verifiedAt,
        note: note ?? null,
      },
    });
    if (paymentUpdated.count !== 1) {
      throw new ServiceError(
        "CONFLICT",
        "Pembayaran sudah diproses oleh admin lain",
      );
    }

    const orderUpdated = await tx.order.updateMany({
      where: { id: orderId, status: "AWAITING_VERIFICATION" },
      data: { status: "PAID", paidAt: verifiedAt, adminNote: note ?? null },
    });
    if (orderUpdated.count !== 1) {
      throw new ServiceError(
        "CONFLICT",
        "Status pesanan berubah, silakan muat ulang halaman",
      );
    }

    await tx.orderStatusHistory.create({
      data: {
        orderId,
        status: "PAID",
        note: note
          ? `Pembayaran diverifikasi admin. Catatan: ${note}`
          : "Pembayaran diverifikasi admin. Diamond siap dikirim manual.",
        actorId,
        actorRole: "ADMIN",
      },
    });
  });

  return { orderId };
}

export async function rejectPayment(
  actorId: string,
  input: unknown,
): Promise<{ orderId: string }> {
  const parsed = rejectPaymentSchema.safeParse(input);
  if (!parsed.success) {
    throw new ServiceError("VALIDATION", firstZodMessage(parsed.error));
  }
  const { orderId, paymentId, reason } = parsed.data;

  await prisma.$transaction(async (tx) => {
    await assertAdmin(tx, actorId);

    const order = await tx.order.findUnique({
      where: { id: orderId },
      include: {
        payments: { where: { id: paymentId } },
      },
    });
    if (!order) throw new ServiceError("NOT_FOUND", "Pesanan tidak ditemukan");
    const payment = order.payments[0];
    if (!payment) {
      throw new ServiceError("NOT_FOUND", "Data pembayaran tidak ditemukan");
    }
    if (order.status !== "AWAITING_VERIFICATION" || payment.status !== "PENDING") {
      throw new ServiceError(
        "CONFLICT",
        "Pembayaran ini sudah diproses atau status pesanan tidak sesuai",
      );
    }

    const paymentUpdated = await tx.payment.updateMany({
      where: { id: paymentId, status: "PENDING", orderId },
      data: {
        status: "REJECTED",
        verifiedById: actorId,
        verifiedAt: new Date(),
        note: reason,
      },
    });
    if (paymentUpdated.count !== 1) {
      throw new ServiceError(
        "CONFLICT",
        "Pembayaran sudah diproses oleh admin lain",
      );
    }

    const orderUpdated = await tx.order.updateMany({
      where: { id: orderId, status: "AWAITING_VERIFICATION" },
      data: { status: "PAYMENT_REJECTED", adminNote: reason },
    });
    if (orderUpdated.count !== 1) {
      throw new ServiceError(
        "CONFLICT",
        "Status pesanan berubah, silakan muat ulang halaman",
      );
    }

    await tx.orderStatusHistory.create({
      data: {
        orderId,
        status: "PAYMENT_REJECTED",
        note: `Pembayaran ditolak admin. Alasan: ${reason}`,
        actorId,
        actorRole: "ADMIN",
      },
    });
  });

  return { orderId };
}

export async function deliverOrder(
  actorId: string,
  input: unknown,
): Promise<{ orderId: string }> {
  const parsed = deliverOrderSchema.safeParse(input);
  if (!parsed.success) {
    throw new ServiceError("VALIDATION", firstZodMessage(parsed.error));
  }
  const { orderId, note } = parsed.data;

  await prisma.$transaction(async (tx) => {
    await assertAdmin(tx, actorId);

    const order = await tx.order.findUnique({
      where: { id: orderId },
      select: { id: true, status: true, diamondAmount: true, gameUserId: true, gameServerId: true },
    });
    if (!order) throw new ServiceError("NOT_FOUND", "Pesanan tidak ditemukan");
    if (order.status !== "PAID") {
      throw new ServiceError(
        "CONFLICT",
        "Hanya pesanan dengan pembayaran terverifikasi yang dapat dikirim",
      );
    }

    const deliveredAt = new Date();
    const updated = await tx.order.updateMany({
      where: { id: orderId, status: "PAID" },
      data: { status: "DELIVERED", deliveredAt, adminNote: note ?? null },
    });
    if (updated.count !== 1) {
      throw new ServiceError(
        "CONFLICT",
        "Status pesanan berubah, silakan muat ulang halaman",
      );
    }

    await tx.delivery.create({
      data: {
        orderId,
        deliveredById: actorId,
        note: note ?? null,
        createdAt: deliveredAt,
      },
    });

    await tx.orderStatusHistory.create({
      data: {
        orderId,
        status: "DELIVERED",
        note: note
          ? `Diamond dikirim manual oleh admin. Catatan: ${note}`
          : `Diamond sebanyak ${order.diamondAmount} dikirim manual ke ID ${order.gameUserId} (${order.gameServerId}).`,
        actorId,
        actorRole: "ADMIN",
      },
    });
  });

  return { orderId };
}
