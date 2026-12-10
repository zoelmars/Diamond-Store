"use client";

import { useActionState } from "react";
import { AlertCircle, CheckCircle2, PackageCheck } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SubmitButton } from "@/components/forms/submit-button";
import { initialActionState } from "@/lib/action-types";
import { deliverOrderAction } from "@/server/actions/admin-actions";

export function DeliverOrderForm({ orderId }: { orderId: string }) {
  const [state, formAction] = useActionState(deliverOrderAction, initialActionState);

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (
          !window.confirm(
            "Tandai pesanan ini sebagai terkirim? Pastikan diamond sudah dikirim ke akun customer.",
          )
        ) {
          event.preventDefault();
        }
      }}
      className="space-y-3"
    >
      <input type="hidden" name="orderId" value={orderId} />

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
        <Label htmlFor={`delivery-note-${orderId}`}>
          Catatan pengiriman (opsional)
        </Label>
        <Textarea
          id={`delivery-note-${orderId}`}
          name="note"
          placeholder="Contoh: diamond sudah dikirim, ID tujuan sudah dicek"
          maxLength={300}
        />
      </div>

      <SubmitButton
        variant="gradient"
        className="w-full"
        pendingText="Menyimpan..."
      >
        <PackageCheck className="h-4 w-4" /> Tandai Sudah Dikirim
      </SubmitButton>
    </form>
  );
}
