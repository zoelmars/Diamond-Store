"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, XCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SubmitButton } from "@/components/forms/submit-button";
import { initialActionState } from "@/lib/action-types";
import { rejectPaymentAction } from "@/server/actions/admin-actions";

export function RejectPaymentForm({
  orderId,
  paymentId,
}: {
  orderId: string;
  paymentId: string;
}) {
  const [state, formAction] = useActionState(rejectPaymentAction, initialActionState);

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (!window.confirm("Tolak bukti pembayaran ini?")) {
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
        <Label htmlFor={`reject-reason-${paymentId}`}>Alasan penolakan</Label>
        <Textarea
          id={`reject-reason-${paymentId}`}
          name="reason"
          placeholder="Contoh: nominal transfer tidak sesuai dengan total pesanan"
          minLength={5}
          maxLength={300}
          required
        />
      </div>

      <SubmitButton
        variant="destructive"
        className="w-full"
        pendingText="Menolak..."
      >
        <XCircle className="h-4 w-4" /> Tolak Pembayaran
      </SubmitButton>
    </form>
  );
}
