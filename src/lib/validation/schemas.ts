import { z } from "zod";
import { MAX_DIAMONDS, MIN_DIAMONDS } from "@/lib/constants";

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Email wajib diisi")
  .max(191, "Email terlalu panjang")
  .email("Format email tidak valid");

export const passwordSchema = z
  .string()
  .min(8, "Password minimal 8 karakter")
  .max(72, "Password maksimal 72 karakter")
  .regex(/[A-Za-z]/, "Password harus mengandung huruf")
  .regex(/[0-9]/, "Password harus mengandung angka");

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Nama minimal 2 karakter")
      .max(80, "Nama maksimal 80 karakter"),
    email: emailSchema,
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Konfirmasi password tidak sama",
  });

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "Password wajib diisi").max(72),
});

export const topupSchema = z.object({
  gameUserId: z
    .string()
    .trim()
    .regex(/^\d{6,20}$/, "User ID Mobile Legends harus 6-20 digit angka"),
  gameServerId: z
    .string()
    .trim()
    .regex(/^\d{4,6}$/, "Server ID harus 4-6 digit angka"),
  diamondAmount: z.coerce
    .number({ invalid_type_error: "Nominal diamond harus berupa angka" })
    .int("Nominal diamond harus bilangan bulat")
    .min(MIN_DIAMONDS, `Minimal ${MIN_DIAMONDS} diamond`)
    .max(MAX_DIAMONDS, `Maksimal ${MAX_DIAMONDS} diamond per pesanan`),
  customerNote: z
    .string()
    .trim()
    .max(300, "Catatan maksimal 300 karakter")
    .optional()
    .transform((value) => (value ? value : undefined)),
});

export type TopupInput = z.infer<typeof topupSchema>;

export const paymentMethodSchema = z.enum(["BANK_TRANSFER", "EWALLET"], {
  errorMap: () => ({ message: "Metode pembayaran tidak valid" }),
});

export const uploadProofSchema = z.object({
  orderId: z.string().trim().min(1, "Pesanan tidak valid").max(64),
  method: paymentMethodSchema,
});

export const cancelOrderSchema = z.object({
  orderId: z.string().trim().min(1, "Pesanan tidak valid").max(64),
});

export const orderIdSchema = z.object({
  orderId: z.string().trim().min(1, "Pesanan tidak valid").max(64),
});

export const verifyPaymentSchema = z.object({
  orderId: z.string().trim().min(1, "Pesanan tidak valid").max(64),
  paymentId: z.string().trim().min(1, "Pembayaran tidak valid").max(64),
  note: z
    .string()
    .trim()
    .max(300, "Catatan maksimal 300 karakter")
    .optional()
    .transform((value) => (value ? value : undefined)),
});

export const rejectPaymentSchema = z.object({
  orderId: z.string().trim().min(1, "Pesanan tidak valid").max(64),
  paymentId: z.string().trim().min(1, "Pembayaran tidak valid").max(64),
  reason: z
    .string()
    .trim()
    .min(5, "Alasan penolakan minimal 5 karakter")
    .max(300, "Alasan maksimal 300 karakter"),
});

export const deliverOrderSchema = z.object({
  orderId: z.string().trim().min(1, "Pesanan tidak valid").max(64),
  note: z
    .string()
    .trim()
    .max(300, "Catatan maksimal 300 karakter")
    .optional()
    .transform((value) => (value ? value : undefined)),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type PaymentMethodValue = z.infer<typeof paymentMethodSchema>;
