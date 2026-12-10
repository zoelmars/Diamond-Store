"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, ShieldCheck } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/forms/submit-button";
import { initialActionState } from "@/lib/action-types";
import { verifyPaymentAction } from "@/server/actions/admin-actions";

export function VerifyPaymentForm({
  orderId,
  paymentId,
}: {
  orderId: string;
  paymentId: string;
}) {
  const [state, formAction] = useActionState(verifyPaymentAction, initialActionState);

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (
          !window.confirm(
            "Verifikasi pembayaran ini? Pastikan dana sudah benar-benar masuk.",
          )
        ) {
          event.preventDefault();
        }
      }}
      className="space-y-3"
    >
      <input type="hidden" name="orderId" value={orderId} />
      <input type="hidden" name="paymentId" value={paymentId} />

      {state?.error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}
      {state?.ok && state.message && (
        <Alert variant="success">
          <CheckCircle2 className="h-4 w-4" />
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        <Label htmlFor={`verify-note-${paymentId}`}>Catatan verifikasi (opsional)</Label>
        <Input
          id={`verify-note-${paymentId}`}
          name="note"
          placeholder="Contoh: dana masuk sesuai nominal"
          maxLength={300}
        />
      </div>

      <SubmitButton
        variant="gradient"
        className="w-full"
        pendingText="Memverifikasi..."
      >
        <ShieldCheck className="h-4 w-4" /> Verifikasi Pembayaran
      </SubmitButton>
    </form>
  );
}
