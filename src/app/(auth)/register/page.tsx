import type { Metadata } from "next";
import { RegisterForm } from "@/components/forms/register-form";

export const metadata: Metadata = {
  title: "Daftar",
  description:
    "Buat akun customer Diamond Store untuk top up diamond Mobile Legends.",
};

export default function RegisterPage() {
  return (
    <div className="space-y-7">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Buat akun customer
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Akun diperlukan untuk membuat pesanan dan melacak status transaksi.
        </p>
      </div>

      <RegisterForm />
    </div>
  );
}
