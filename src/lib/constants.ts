import type { OrderStatus, PaymentMethod, PaymentStatus } from "@prisma/client";

export const PRICE_PER_DIAMOND = 1000;
export const MIN_DIAMONDS = 1;
export const MAX_DIAMONDS = 100_000;

export const QUICK_AMOUNTS = [100, 500, 1000, 2000, 5000] as const;

export const ORDER_PAGE_SIZE = 10;
export const ADMIN_PAGE_SIZE = 15;

export const MAX_PROOF_SIZE_BYTES = 5 * 1024 * 1024;
export const ALLOWED_PROOF_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

export type OrderStatusMeta = {
  label: string;
  shortLabel: string;
  description: string;
  tone: "warning" | "info" | "destructive" | "primary" | "success" | "muted";
  step: number;
};

export const ORDER_STATUS_META: Record<OrderStatus, OrderStatusMeta> = {
  PENDING_PAYMENT: {
    label: "Menunggu Pembayaran",
    shortLabel: "Belum Bayar",
    description:
      "Selesaikan pembayaran manual lalu unggah bukti transfer agar pesanan diproses.",
    tone: "warning",
    step: 0,
  },
  AWAITING_VERIFICATION: {
    label: "Menunggu Verifikasi",
    shortLabel: "Verifikasi",
    description:
      "Bukti pembayaran sudah diterima dan sedang diperiksa manual oleh admin.",
    tone: "info",
    step: 1,
  },
  PAYMENT_REJECTED: {
    label: "Pembayaran Ditolak",
    shortLabel: "Ditolak",
    description:
      "Bukti pembayaran tidak valid. Periksa catatan admin lalu unggah bukti yang benar.",
    tone: "destructive",
    step: 1,
  },
  PAID: {
    label: "Pembayaran Terverifikasi",
    shortLabel: "Diproses",
    description:
      "Pembayaran sudah diverifikasi. Diamond akan dikirim manual oleh admin.",
    tone: "primary",
    step: 2,
  },
  DELIVERED: {
    label: "Diamond Terkirim",
    shortLabel: "Selesai",
    description: "Diamond sudah dikirim ke akun Mobile Legends kamu.",
    tone: "success",
    step: 3,
  },
  CANCELLED: {
    label: "Dibatalkan",
    shortLabel: "Batal",
    description: "Pesanan dibatalkan dan tidak akan diproses.",
    tone: "muted",
    step: -1,
  },
};

export const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; tone: OrderStatusMeta["tone"] }
> = {
  PENDING: { label: "Menunggu Verifikasi", tone: "info" },
  VERIFIED: { label: "Terverifikasi", tone: "success" },
  REJECTED: { label: "Ditolak", tone: "destructive" },
};

export const PAYMENT_METHOD_LABEL: Record<PaymentMethod, string> = {
  BANK_TRANSFER: "Transfer Bank",
  EWALLET: "E-Wallet",
};

export const ORDER_STATUS_VALUES: OrderStatus[] = [
  "PENDING_PAYMENT",
  "AWAITING_VERIFICATION",
  "PAYMENT_REJECTED",
  "PAID",
  "DELIVERED",
  "CANCELLED",
];

export const ACTIVE_ORDER_STATUSES: OrderStatus[] = [
  "PENDING_PAYMENT",
  "AWAITING_VERIFICATION",
  "PAYMENT_REJECTED",
  "PAID",
];

export const MLBB_GAME = {
  name: "Mobile Legends: Bang Bang",
  shortName: "MLBB",
  publisher: "Moonton",
} as const;
