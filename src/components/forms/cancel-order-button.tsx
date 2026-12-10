"use client";

import { useActionState } from "react";
import { AlertCircle, XCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { SubmitButton } from "@/components/forms/submit-button";
import { initialActionState } from "@/lib/action-types";
import { cancelOrderAction } from "@/server/actions/order-actions";

export function CancelOrderButton({ orderId }: { orderId: string }) {
  const [state, formAction] = useActionState(cancelOrderAction, initialActionState);

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (!window.confirm("Batalkan pesanan ini? Tindakan ini tidak bisa dibatalkan.")) {
          event.preventDefault();
        }
      }}
      className="space-y-2"
    >
      <input type="hidden" name="orderId" value={orderId} />
      {state?.error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{state.error}</AlertDescription>
        </Alert>
      )}
      <SubmitButton
        variant="outline"
        size="sm"
        pendingText="Membatalkan..."
        className="w-full text-red-300 hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-200"
      >
        <XCircle className="h-4 w-4" /> Batalkan Pesanan
      </SubmitButton>
    </form>
  );
}
