"use client";

import { useActionState, useState } from "react";
import { AlertCircle, Calculator, Gamepad2, Sparkles } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { SubmitButton } from "@/components/forms/submit-button";
import { initialActionState } from "@/lib/action-types";
import {
  MAX_DIAMONDS,
  MIN_DIAMONDS,
  PRICE_PER_DIAMOND,
  QUICK_AMOUNTS,
} from "@/lib/constants";
import { cn, formatIDR, formatNumber } from "@/lib/utils";
import { createOrderAction } from "@/server/actions/order-actions";

export function TopupForm({ defaultAmount }: { defaultAmount?: number }) {
  const [state, formAction] = useActionState(createOrderAction, initialActionState);
  const [amount, setAmount] = useState(
    defaultAmount ? String(defaultAmount) : "",
  );

  const parsedAmount = Number(amount);
  const isValidAmount =
    Number.isInteger(parsedAmount) &&
    parsedAmount >= MIN_DIAMONDS &&
    parsedAmount <= MAX_DIAMONDS;
  const total = isValidAmount ? parsedAmount * PRICE_PER_DIAMOND : 0;

  return (
    <form action={formAction} className="space-y-6">
      {state?.error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-primary/15 text-xs text-primary">
            1
          </span>
          Akun Mobile Legends
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="gameUserId">User ID</Label>
            <div className="relative">
              <Gamepad2 className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="gameUserId"
                name="gameUserId"
                inputMode="numeric"
                pattern="\d*"
                placeholder="Contoh: 123456789"
                minLength={6}
                maxLength={20}
                required
                className="pl-10"
              />
            </div>
            {state?.fieldErrors?.gameUserId && (
              <p className="text-xs text-red-300">
                {state.fieldErrors.gameUserId[0]}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="gameServerId">Server ID</Label>
            <Input
              id="gameServerId"
              name="gameServerId"
              inputMode="numeric"
              pattern="\d*"
              placeholder="Contoh: 2001"
              minLength={4}
              maxLength={6}
              required
            />
            {state?.fieldErrors?.gameServerId && (
              <p className="text-xs text-red-300">
                {state.fieldErrors.gameServerId[0]}
              </p>
            )}
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          User ID dan Server ID bisa dilihat di halaman profil Mobile Legends.
          Pastikan sudah benar sebelum membuat pesanan.
        </p>
      </div>

      <Separator />

      <div className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <span className="flex h-6 w-6 items-center justify-center rounded-md bg-primary/15 text-xs text-primary">
            2
          </span>
          Nominal Diamond
        </div>

        <div className="flex flex-wrap gap-2">
          {QUICK_AMOUNTS.map((quickAmount) => (
            <Button
              key={quickAmount}
              type="button"
              variant={parsedAmount === quickAmount ? "default" : "outline"}
              size="sm"
              onClick={() => setAmount(String(quickAmount))}
              className={cn(
                parsedAmount === quickAmount && "ring-1 ring-primary/50",
              )}
            >
              {formatNumber(quickAmount)}
            </Button>
          ))}
        </div>

        <div className="space-y-2">
          <Label htmlFor="diamondAmount">Jumlah diamond (bilangan bulat)</Label>
          <div className="relative">
            <Sparkles className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="diamondAmount"
              name="diamondAmount"
              type="number"
              inputMode="numeric"
              min={MIN_DIAMONDS}
              max={MAX_DIAMONDS}
              step={1}
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="Masukkan jumlah diamond"
              required
              className="pl-10"
            />
          </div>
          {amount !== "" && !isValidAmount && (
            <p className="text-xs text-amber-300">
              Nominal harus bilangan bulat antara {MIN_DIAMONDS} dan{" "}
              {formatNumber(MAX_DIAMONDS)} diamond.
            </p>
          )}
          {state?.fieldErrors?.diamondAmount && (
            <p className="text-xs text-red-300">
              {state.fieldErrors.diamondAmount[0]}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="customerNote">Catatan (opsional)</Label>
        <Textarea
          id="customerNote"
          name="customerNote"
          placeholder="Contoh: tolong proses setelah jam 20.00 WIB"
          maxLength={300}
        />
        {state?.fieldErrors?.customerNote && (
          <p className="text-xs text-red-300">
            {state.fieldErrors.customerNote[0]}
          </p>
        )}
      </div>

      <div className="rounded-xl border border-primary/25 bg-primary/5 p-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-primary">
          <Calculator className="h-4 w-4" /> Ringkasan Harga
        </div>
        <dl className="mt-3 space-y-2 text-sm">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-muted-foreground">Nominal</dt>
            <dd className="font-medium">
              {isValidAmount ? `${formatNumber(parsedAmount)} diamond` : "—"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-4">
            <dt className="text-muted-foreground">Harga per diamond</dt>
            <dd className="font-medium">{formatIDR(PRICE_PER_DIAMOND)}</dd>
          </div>
          <Separator className="bg-primary/15" />
          <div className="flex items-center justify-between gap-4">
            <dt className="font-semibold">Total pembayaran</dt>
            <dd className="font-display text-lg font-bold text-gradient-purple">
              {isValidAmount ? formatIDR(total) : "—"}
            </dd>
          </div>
        </dl>
        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
          Total di atas adalah estimasi tampilan. Harga final dihitung ulang dan
          divalidasi di server saat pesanan dibuat.
        </p>
      </div>

      <SubmitButton
        variant="gradient"
        size="lg"
        className="w-full"
        pendingText="Membuat pesanan..."
        disabled={!isValidAmount}
      >
        Buat Pesanan
      </SubmitButton>
    </form>
  );
}
