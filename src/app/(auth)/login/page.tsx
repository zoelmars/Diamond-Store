import type { Metadata } from "next";
import { CheckCircle2, Info } from "lucide-react";
import { LoginForm } from "@/components/forms/login-form";
import { Alert, AlertDescription } from "@/components/ui/alert";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke akun Diamond Store untuk top up diamond Mobile Legends.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ registered?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="space-y-7">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
          Masuk ke akun
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Gunakan email dan password yang kamu daftarkan untuk melanjutkan.
        </p>
      </div>

      {params.registered === "1" && (
        <Alert variant="success">
          <CheckCircle2 className="h-4 w-4" />
          <AlertDescription>
            Akun berhasil dibuat. Silakan masuk untuk mulai top up.
          </AlertDescription>
        </Alert>
      )}

      <LoginForm />

      <div className="flex items-start gap-2.5 rounded-xl border border-border/70 bg-secondary/30 p-3.5 text-xs leading-relaxed text-muted-foreground">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
        Akun admin tidak dibuat melalui halaman ini. Admin dikelola oleh pemilik
        toko melalui proses seed server yang aman.
      </div>
    </div>
  );
}
