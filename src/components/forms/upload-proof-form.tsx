"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ImageUp,
  UploadCloud,
} from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { SubmitButton } from "@/components/forms/submit-button";
import { initialActionState } from "@/lib/action-types";
import {
  ALLOWED_PROOF_MIME_TYPES,
  MAX_PROOF_SIZE_BYTES,
} from "@/lib/constants";
import { formatIDR } from "@/lib/utils";
import { uploadProofAction } from "@/server/actions/order-actions";

export function UploadProofForm({
  orderId,
  totalPrice,
}: {
  orderId: string;
  totalPrice: number;
}) {
  const [state, formAction] = useActionState(uploadProofAction, initialActionState);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [clientError, setClientError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setClientError(null);
    setFileName(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    if (!file) return;

    if (!(ALLOWED_PROOF_MIME_TYPES as readonly string[]).includes(file.type)) {
      setClientError("Format file harus JPG, PNG, WEBP, atau PDF.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }
    if (file.size > MAX_PROOF_SIZE_BYTES) {
      setClientError("Ukuran file maksimal 5 MB.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    setFileName(file.name);
    if (file.type.startsWith("image/")) {
      setPreviewUrl(URL.createObjectURL(file));
    }
  }

  return (
    <form action={formAction} className="space-y-4">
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
      {clientError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{clientError}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="method">Metode Pembayaran</Label>
          <Select id="method" name="method" defaultValue="BANK_TRANSFER" required>
            <option value="BANK_TRANSFER">Transfer Bank</option>
            <option value="EWALLET">E-Wallet</option>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>Jumlah yang harus dibayar</Label>
          <div className="flex h-11 items-center rounded-lg border border-primary/25 bg-primary/10 px-3.5 text-sm font-bold text-primary">
            {formatIDR(totalPrice)}
          </div>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="proof">Bukti Pembayaran</Label>
        <label
          htmlFor="proof"
          className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-secondary/30 px-4 py-7 text-center transition-colors hover:border-primary/50 hover:bg-secondary/50"
        >
          {previewUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt="Pratinjau bukti pembayaran"
              className="max-h-44 rounded-lg border border-border object-contain"
            />
          ) : (
            <>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <UploadCloud className="h-5 w-5" />
              </span>
              <span className="text-sm font-medium">
                Klik untuk memilih file bukti
              </span>
              <span className="text-xs text-muted-foreground">
                JPG, PNG, WEBP, atau PDF · maksimal 5 MB
              </span>
            </>
          )}
          {fileName && (
            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-300">
              <ImageUp className="h-3.5 w-3.5" /> {fileName}
            </span>
          )}
          <input
            ref={inputRef}
            id="proof"
            name="proof"
            type="file"
            accept="image/jpeg,image/png,image/webp,application/pdf"
            required
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>
      </div>

      <p className="text-xs leading-relaxed text-muted-foreground">
        Pastikan nominal transfer sesuai total pesanan dan bukti terlihat jelas.
        Admin akan memverifikasi secara manual.
      </p>

      <SubmitButton
        variant="gradient"
        className="w-full"
        pendingText="Mengunggah bukti..."
        disabled={Boolean(clientError)}
      >
        <UploadCloud className="h-4 w-4" /> Unggah Bukti Pembayaran
      </SubmitButton>
    </form>
  );
}
