import { randomBytes } from "node:crypto";
import { Prisma, type OrderStatus } from "@prisma/client";
import { ACTIVE_ORDER_STATUSES } from "@/lib/constants";
import { ServiceError } from "@/lib/errors";
import {
  PROOF_UPLOADABLE_STATUSES,
  CUSTOMER_CANCELLABLE_STATUSES,
  canCustomerCancel,
  canUploadProof,
  isOrderStatus,
} from "@/lib/order-status";
import {
  cancelOrderSchema,
  topupSchema,
  uploadProofSchema,
} from "@/lib/validation/schemas";
import { prisma } from "@/server/db";
import { calculateOrderPrice } from "@/server/services/pricing";
import { deleteProof, storeProof } from "@/server/services/storage";

export const orderDetailInclude = Prisma.validator<Prisma.OrderInclude>()({
  user: { select: { id: true, name: true, email: true } },
  payments: {
    orderBy: { createdAt: "desc" },
    include: { verifiedBy: { select: { name: true } } },
  },
  delivery: {
    include: { deliveredBy: { select: { name: true } } },
  },
  history: {
    orderBy: { createdAt: "asc" },
    include: { actor: { select: { name: true } } },
  },
});

export const orderListInclude = Prisma.validator<Prisma.OrderInclude>()({
  user: { select: { id: true, name: true, email: true } },
  payments: { orderBy: { createdAt: "desc" }, take: 1 },
});

export type OrderDetail = Prisma.OrderGetPayload<{
  include: typeof orderDetailInclude;
}>;

export type OrderListItem = Prisma.OrderGetPayload<{
  include: typeof orderListInclude;
}>;

function isUniqueConstraintError(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

function generateOrderNumber(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randomPart = randomBytes(3).toString("hex").toUpperCase();
  return `DS-${datePart}-${randomPart}`;
}

function firstZodMessage(error: { issues: { message: string }[] }): string {
  return error.issues[0]?.message ?? "Data tidak valid";
}

export async function createOrder(
  userId: string,
  input: unknown,
): Promise<OrderDetail> {
  const parsed = topupSchema.safeParse(input);
  if (!parsed.success) {
    throw new ServiceError("VALIDATION", firstZodMessage(parsed.error));
  }

  const price = calculateOrderPrice(parsed.data.diamondAmount);

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true },
    });
    if (!user) throw new ServiceError("NOT_FOUND", "Akun tidak ditemukan");
    if (user.role !== "CUSTOMER") {
      throw new ServiceError(
        "FORBIDDEN",
        "Hanya akun customer yang dapat membuat pesanan",
      );
    }

    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        return await tx.order.create({
          data: {
            orderNumber: generateOrderNumber(),
            userId,
            gameUserId: parsed.data.gameUserId,
            gameServerId: parsed.data.gameServerId,
            diamondAmount: price.diamondAmount,
            pricePerDiamond: price.pricePerDiamond,
            totalPrice: price.totalPrice,
            customerNote: parsed.data.customerNote ?? null,
            status: "PENDING_PAYMENT",
            history: {
              create: {
                status: "PENDING_PAYMENT",
                note: "Pesanan dibuat dan menunggu pembayaran manual.",
                actorId: userId,
                actorRole: "CUSTOMER",
              },
            },
          },
          include: orderDetailInclude,
        });
      } catch (error) {
        if (isUniqueConstraintError(error)) continue;
        throw error;
      }
    }

    throw new ServiceError(
      "INTERNAL",
      "Gagal membuat nomor pesanan, silakan coba lagi",
    );
  });
}

export async function uploadPaymentProof(
  userId: string,
  input: { orderId: string; method: unknown; file: unknown },
): Promise<{ paymentId: string }> {
  const parsed = uploadProofSchema.safeParse({
    orderId: input.orderId,
    method: input.method,
  });
  if (!parsed.success) {
    throw new ServiceError("VALIDATION", firstZodMessage(parsed.error));
  }

  const order = await prisma.order.findFirst({
    where: { id: parsed.data.orderId, userId },
    select: {
      id: true,
      userId: true,
      status: true,
      totalPrice: true,
    },
  });
  if (!order) {
    throw new ServiceError("NOT_FOUND", "Pesanan tidak ditemukan");
  }
  if (!canUploadProof(order.status)) {
    throw new ServiceError(
      "CONFLICT",
      "Pesanan ini tidak dapat menerima bukti pembayaran saat ini",
    );
  }

  const stored = await storeProof(order.id, input.file);

  let createdPaymentId = "";

  try {
    await prisma.$transaction(async (tx) => {
      const updated = await tx.order.updateMany({
        where: {
          id: order.id,
          userId,
          status: { in: PROOF_UPLOADABLE_STATUSES },
        },
        data: { status: "AWAITING_VERIFICATION", adminNote: null },
      });
      if (updated.count !== 1) {
        throw new ServiceError(
          "CONFLICT",
          "Status pesanan berubah, silakan muat ulang halaman",
        );
      }

      const pendingPayment = await tx.payment.findFirst({
        where: { orderId: order.id, status: "PENDING" },
        select: { id: true },
      });
      if (pendingPayment) {
        throw new ServiceError(
          "CONFLICT",
          "Masih ada bukti pembayaran yang menunggu verifikasi",
        );
      }

      const payment = await tx.payment.create({
        data: {
          orderId: order.id,
          method: parsed.data.method,
          amount: order.totalPrice,
          proofPath: stored.path,
          proofMimeType: stored.mime,
          proofOriginalName: stored.originalName,
          status: "PENDING",
        },
        select: { id: true },
      });
      createdPaymentId = payment.id;

      await tx.orderStatusHistory.create({
        data: {
          orderId: order.id,
          status: "AWAITING_VERIFICATION",
          note: "Bukti pembayaran diunggah customer dan menunggu verifikasi admin.",
          actorId: userId,
          actorRole: "CUSTOMER",
        },
      });
    });
  } catch (error) {
    await deleteProof(stored.path);
    throw error;
  }

  return { paymentId: createdPaymentId };
}

export async function cancelOrder(
  userId: string,
  input: unknown,
): Promise<void> {
  const parsed = cancelOrderSchema.safeParse(input);
  if (!parsed.success) {
    throw new ServiceError("VALIDATION", firstZodMessage(parsed.error));
  }

  await prisma.$transaction(async (tx) => {
    const order = await tx.order.findFirst({
      where: { id: parsed.data.orderId, userId },
      select: { id: true, status: true },
    });
    if (!order) {
      throw new ServiceError("NOT_FOUND", "Pesanan tidak ditemukan");
    }
    if (!canCustomerCancel(order.status)) {
      throw new ServiceError(
        "CONFLICT",
        "Pesanan tidak dapat dibatalkan pada status ini",
      );
    }

    const updated = await tx.order.updateMany({
      where: {
        id: order.id,
        userId,
        status: { in: CUSTOMER_CANCELLABLE_STATUSES },
      },
      data: { status: "CANCELLED" },
    });
    if (updated.count !== 1) {
      throw new ServiceError(
        "CONFLICT",
        "Status pesanan berubah, silakan muat ulang halaman",
      );
    }

    await tx.orderStatusHistory.create({
      data: {
        orderId: order.id,
        status: "CANCELLED",
        note: "Pesanan dibatalkan oleh customer.",
        actorId: userId,
        actorRole: "CUSTOMER",
      },
    });
  });
}

export async function getCustomerOrder(
  userId: string,
  orderId: string,
): Promise<OrderDetail | null> {
  return prisma.order.findFirst({
    where: { id: orderId, userId },
    include: orderDetailInclude,
  });
}

export async function listCustomerOrders(
  userId: string,
  options: { status?: string; page?: number; pageSize?: number } = {},
): Promise<{
  orders: OrderListItem[];
  total: number;
  page: number;
  totalPages: number;
  status?: OrderStatus;
}> {
  const pageSize = options.pageSize ?? 10;
  const page = Math.max(options.page ?? 1, 1);
  const where: Prisma.OrderWhereInput = { userId };
  const status =
    options.status && isOrderStatus(options.status) ? options.status : undefined;

  if (status) {
    where.status = status;
  }

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: orderListInclude,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.order.count({ where }),
  ]);

  return {
    orders,
    total,
    page,
    totalPages: Math.max(Math.ceil(total / pageSize), 1),
    status,
  };
}

export async function getCustomerDashboard(userId: string) {
  const [totalOrders, activeOrders, delivered, spend, recentOrders] =
    await Promise.all([
      prisma.order.count({ where: { userId } }),
      prisma.order.count({
        where: { userId, status: { in: ACTIVE_ORDER_STATUSES } },
      }),
      prisma.order.aggregate({
        where: { userId, status: "DELIVERED" },
        _sum: { diamondAmount: true },
      }),
      prisma.order.aggregate({
        where: { userId, status: { in: ["PAID", "DELIVERED"] } },
        _sum: { totalPrice: true },
      }),
      prisma.order.findMany({
        where: { userId },
        include: orderListInclude,
        orderBy: { createdAt: "desc" },
        take: 5,
      }),
    ]);

  return {
    totalOrders,
    activeOrders,
    deliveredDiamonds: delivered._sum.diamondAmount ?? 0,
    totalSpent: spend._sum.totalPrice ?? 0,
    recentOrders,
  };
}

export type AdminOrderFilters = {
  status?: string;
  q?: string;
  page?: number;
  pageSize?: number;
};

export async function listAdminOrders(filters: AdminOrderFilters = {}): Promise<{
  orders: OrderListItem[];
  total: number;
  page: number;
  totalPages: number;
  status?: OrderStatus;
  q?: string;
}> {
  const pageSize = filters.pageSize ?? 15;
  const page = Math.max(filters.page ?? 1, 1);
  const where: Prisma.OrderWhereInput = {};
  const status = filters.status && isOrderStatus(filters.status)
    ? filters.status
    : undefined;
  const q = filters.q?.trim() || undefined;

  if (status) where.status = status;
  if (q) {
    where.OR = [
      { orderNumber: { contains: q } },
      { gameUserId: { contains: q } },
      { user: { is: { email: { contains: q } } } },
      { user: { is: { name: { contains: q } } } },
    ];
  }

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: orderListInclude,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.order.count({ where }),
  ]);

  return {
    orders,
    total,
    page,
    totalPages: Math.max(Math.ceil(total / pageSize), 1),
    status,
    q,
  };
}

export async function getAdminOrder(orderId: string): Promise<OrderDetail | null> {
  return prisma.order.findUnique({
    where: { id: orderId },
    include: orderDetailInclude,
  });
}

export async function getAdminDashboard() {
  const [
    awaitingVerification,
    readyToDeliver,
    pendingPayment,
    revenue,
    delivered,
    totalCustomers,
    verificationQueue,
    deliveryQueue,
    recentOrders,
  ] = await Promise.all([
    prisma.order.count({ where: { status: "AWAITING_VERIFICATION" } }),
    prisma.order.count({ where: { status: "PAID" } }),
    prisma.order.count({ where: { status: "PENDING_PAYMENT" } }),
    prisma.order.aggregate({
      where: { status: { in: ["PAID", "DELIVERED"] } },
      _sum: { totalPrice: true },
    }),
    prisma.order.aggregate({
      where: { status: "DELIVERED" },
      _sum: { diamondAmount: true },
    }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.order.findMany({
      where: { status: "AWAITING_VERIFICATION" },
      include: orderListInclude,
      orderBy: { updatedAt: "asc" },
      take: 5,
    }),
    prisma.order.findMany({
      where: { status: "PAID" },
      include: orderListInclude,
      orderBy: { paidAt: "asc" },
      take: 5,
    }),
    prisma.order.findMany({
      include: orderListInclude,
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
  ]);

  return {
    awaitingVerification,
    readyToDeliver,
    pendingPayment,
    revenue: revenue._sum.totalPrice ?? 0,
    deliveredDiamonds: delivered._sum.diamondAmount ?? 0,
    totalCustomers,
    verificationQueue,
    deliveryQueue,
    recentOrders,
  };
}

export async function listCustomers(
  options: { q?: string; page?: number; pageSize?: number } = {},
) {
  const pageSize = options.pageSize ?? 20;
  const page = Math.max(options.page ?? 1, 1);
  const q = options.q?.trim() || undefined;

  const where: Prisma.UserWhereInput = { role: "CUSTOMER" };
  if (q) {
    where.OR = [{ email: { contains: q } }, { name: { contains: q } }];
  }

  const [customers, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        createdAt: true,
        _count: { select: { orders: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.user.count({ where }),
  ]);

  return {
    customers,
    total,
    page,
    totalPages: Math.max(Math.ceil(total / pageSize), 1),
    q,
  };
}
