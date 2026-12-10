"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-5">
      <div className="w-full max-w-md rounded-2xl border border-red-500/20 bg-card/70 p-8 text-center">
        <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10 text-red-300">
          <AlertTriangle className="h-6 w-6" />
        </span>
        <h1 className="font-display text-xl font-semibold">
          Terjadi kesalahan
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Sistem gagal memuat halaman ini. Coba muat ulang; jika masih gagal,
          hubungi admin toko.
        </p>
        {error.digest && (
          <p className="mt-2 font-mono text-xs text-muted-foreground/70">
            Ref: {error.digest}
          </p>
        )}
        <Button onClick={reset} variant="gradient" className="mt-6">
          Coba Lagi
        </Button>
      </div>
    </div>
  );
}
