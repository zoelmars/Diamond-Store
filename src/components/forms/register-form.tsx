"use client";

import Link from "next/link";
import { useActionState } from "react";
import { AlertCircle, Lock, Mail, User } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/forms/submit-button";
import { initialActionState } from "@/lib/action-types";
import { registerAction } from "@/server/actions/auth-actions";

export function RegisterForm() {
  const [state, formAction] = useActionState(registerAction, initialActionState);

  return (
    <form action={formAction} className="space-y-5">
      {state?.error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        <Label htmlFor="name">Nama Lengkap</Label>
        <div className="relative">
          <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="name"
            name="name"
            type="text"
            placeholder="Nama kamu"
            autoComplete="name"
            required
            minLength={2}
            maxLength={80}
            className="pl-10"
          />
        </div>
        {state?.fieldErrors?.name && (
          <p className="text-xs text-red-300">{state.fieldErrors.name[0]}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <div className="relative">
          <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="nama@email.com"
            autoComplete="email"
            required
            className="pl-10"
          />
        </div>
        {state?.fieldErrors?.email && (
          <p className="text-xs text-red-300">{state.fieldErrors.email[0]}</p>
        )}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="password"
              name="password"
              type="password"
              placeholder="Min. 8 karakter"
              autoComplete="new-password"
              required
              minLength={8}
              className="pl-10"
            />
          </div>
          {state?.fieldErrors?.password && (
            <p className="text-xs text-red-300">
              {state.fieldErrors.password[0]}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Konfirmasi</Label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              placeholder="Ulangi password"
              autoComplete="new-password"
              required
              minLength={8}
              className="pl-10"
            />
          </div>
          {state?.fieldErrors?.confirmPassword && (
            <p className="text-xs text-red-300">
              {state.fieldErrors.confirmPassword[0]}
            </p>
          )}
        </div>
      </div>

      <p className="text-xs leading-relaxed text-muted-foreground">
        Password harus minimal 8 karakter dan mengandung huruf serta angka.
      </p>

      <SubmitButton
        variant="gradient"
        size="lg"
        className="w-full"
        pendingText="Membuat akun..."
      >
        Buat Akun Customer
      </SubmitButton>

      <p className="text-center text-sm text-muted-foreground">
        Sudah punya akun?{" "}
        <Link href="/login" className="font-semibold text-primary hover:underline">
          Masuk di sini
        </Link>
      </p>
    </form>
  );
}
