import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().min(1, "DATABASE_URL wajib diisi"),
  AUTH_SECRET: z.string().min(16, "AUTH_SECRET minimal 16 karakter"),
  AUTH_TRUST_HOST: z.string().optional(),
  NEXTAUTH_URL: z.string().url().optional(),
  ADMIN_NAME: z.string().min(1).default("Store Admin"),
  ADMIN_EMAIL: z.string().email(),
  ADMIN_PASSWORD: z.string().min(8),
  PAYMENT_BANK_NAME: z.string().min(1),
  PAYMENT_BANK_ACCOUNT_NUMBER: z.string().min(1),
  PAYMENT_BANK_ACCOUNT_NAME: z.string().min(1),
  PAYMENT_EWALLET_NAME: z.string().min(1),
  PAYMENT_EWALLET_NUMBER: z.string().min(1),
  PAYMENT_EWALLET_ACCOUNT_NAME: z.string().min(1),
  UPLOAD_DIR: z.string().min(1).default("./storage/proofs"),
  APP_NAME: z.string().min(1).default("Diamond Store"),
  APP_URL: z.string().url().default("http://localhost:3000"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join(", ");
  throw new Error(`Konfigurasi environment tidak valid -> ${details}`);
}

export const env = parsed.data;

export const paymentInstructions = {
  bank: {
    name: env.PAYMENT_BANK_NAME,
    accountNumber: env.PAYMENT_BANK_ACCOUNT_NUMBER,
    accountName: env.PAYMENT_BANK_ACCOUNT_NAME,
  },
  ewallet: {
    name: env.PAYMENT_EWALLET_NAME,
    accountNumber: env.PAYMENT_EWALLET_NUMBER,
    accountName: env.PAYMENT_EWALLET_ACCOUNT_NAME,
  },
} as const;
