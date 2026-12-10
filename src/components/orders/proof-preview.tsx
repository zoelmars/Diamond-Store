import Link from "next/link";
import { FileText, ExternalLink } from "lucide-react";
import { formatDateTime } from "@/lib/utils";

export type ProofData = {
  id: string;
  proofMimeType: string;
  proofOriginalName: string | null;
  createdAt: Date;
};

export function ProofPreview({
  payment,
  compact = false,
}: {
  payment: ProofData;
  compact?: boolean;
}) {
  const isImage = payment.proofMimeType.startsWith("image/");
  const url = `/api/proofs/${payment.id}`;

  if (!isImage) {
    return (
      <Link
        href={url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-3 rounded-lg border border-border/70 bg-secondary/40 p-3 text-sm hover:border-primary/40"
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-500/10 text-red-300">
          <FileText className="h-5 w-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">
            {payment.proofOriginalName ?? "Bukti pembayaran.pdf"}
          </span>
          <span className="block text-xs text-muted-foreground">
            Diunggah {formatDateTime(payment.createdAt)}
          </span>
        </span>
        <ExternalLink className="h-4 w-4 text-muted-foreground" />
      </Link>
    );
  }

  return (
    <Link
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="group block overflow-hidden rounded-lg border border-border/70 bg-black/30"
      title="Buka bukti pembayaran di tab baru"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={url}
        alt={`Bukti pembayaran ${payment.proofOriginalName ?? ""}`}
        className={
          compact
            ? "h-16 w-24 object-cover transition-transform group-hover:scale-105"
            : "max-h-80 w-full object-contain transition-transform group-hover:scale-[1.01]"
        }
        loading="lazy"
      />
    </Link>
  );
}
