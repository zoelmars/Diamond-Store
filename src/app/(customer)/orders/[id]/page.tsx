import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock3,
  CreditCard,
  Gem,
  Info,
  PackageCheck,
  ShieldCheck,
  Smartphone,
  Wallet,
} from "lucide-react";
import { CancelOrderButton } from "@/components/forms/cancel-order-button";
import { UploadProofForm } from "@/components/forms/upload-proof-form";
import { CopyButton } from "@/components/orders/copy-button";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/orders/order-status-badge";
import { OrderTimeline } from "@/components/orders/order-timeline";
import { ProofPreview } from "@/components/orders/proof-preview";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  MLBB_GAME,
  ORDER_STATUS_META,
  PAYMENT_METHOD_LABEL,
} from "@/lib/constants";
import {
  canCustomerCancel,
  canUploadProof,
  getOrderProgress,
} from "@/lib/order-status";
import { cn, formatDateTime, formatIDR, formatNumber } from "@/lib/utils";
import { paymentInstructions } from "@/server/env";
import { requireCustomer } from "@/server/guards";
import { getCustomerOrder } from "@/server/services/order-service";

export const metadata: Metadata = { title: "Detail Pesanan" };

const progressSteps = [
  "Pesanan dibuat",
  "Verifikasi pembayaran",
  "Pembayaran terverifikasi",
  "Diamond terkirim",
];

export default async function OrderDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  const user = await requireCustomer();
  const { id } = await params;
  const { created } = await searchParams;

  const order = await getCustomerOrder(user.id, id);
  if (!order) notFound();

  const meta = ORDER_STATUS_META[order.status];
  const progress = getOrderProgress(order.status);
  const latestPayment = order.payments[0];
  const canUpload = canUploadProof(order.status);
  const canCancel = canCustomerCancel(order.status);
  const showPaymentInstructions =
    order.status === "PENDING_PAYMENT" || order.status === "PAYMENT_REJECTED";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/orders"
            className="mb-2 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke daftar pesanan
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-mono text-xl font-bold tracking-tight sm:text-2xl">
              {order.orderNumber}
            </h1>
            <OrderStatusBadge status={order.status} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Dibuat {formatDateTime(order.createdAt)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">Total pesanan</p>
          <p className="font-display text-xl font-bold text-gradient-purple">
            {formatIDR(order.totalPrice)}
          </p>
        </div>
      </div>

      {created === "1" && (
        <Alert variant="success">
          <CheckCircle2 className="h-4 w-4" />
          <AlertTitle>Pesanan berhasil dibuat</AlertTitle>
          <AlertDescription>
            Selesaikan pembayaran manual sesuai total, lalu unggah bukti
            pembayaran pada halaman ini.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr]">
        <div className="space-y-6">
          <Card>
            <CardContent className="p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <span
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                    order.status === "DELIVERED"
                      ? "bg-emerald-500/10 text-emerald-300"
                      : order.status === "CANCELLED" ||
                          order.status === "PAYMENT_REJECTED"
                        ? "bg-red-500/10 text-red-300"
                        : "bg-primary/10 text-primary",
                  )}
                >
                  {order.status === "DELIVERED" ? (
                    <CheckCircle2 className="h-5 w-5" />
                  ) : order.status === "CANCELLED" ||
                    order.status === "PAYMENT_REJECTED" ? (
                    <AlertCircle className="h-5 w-5" />
                  ) : (
                    <Clock3 className="h-5 w-5" />
                  )}
                </span>
                <div className="min-w-0">
                  <h2 className="font-display text-lg font-semibold">
                    {meta.label}
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                    {meta.description}
                  </p>
                  {order.status === "PAYMENT_REJECTED" && order.adminNote && (
                    <p className="mt-2 rounded-lg border border-red-500/20 bg-red-500/5 px-3 py-2 text-sm text-red-200">
                      Alasan admin: {order.adminNote}
                    </p>
                  )}
                  {order.status === "DELIVERED" && order.delivery && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Dikirim {formatDateTime(order.delivery.createdAt)} oleh{" "}
                      {order.delivery.deliveredBy.name}
                      {order.delivery.note ? ` · ${order.delivery.note}` : ""}
                    </p>
                  )}
                </div>
              </div>

              {order.status !== "CANCELLED" && (
                <div className="mt-6">
                  <div className="grid grid-cols-4 gap-2">
                    {progressSteps.map((step, index) => {
                      const reached = index <= progress;
                      return (
                        <div key={step} className="text-center">
                          <div className="relative mb-2 flex items-center justify-center">
                            <span
                              className={cn(
                                "z-10 flex h-7 w-7 items-center justify-center rounded-full border text-[11px] font-bold",
                                reached
                                  ? "border-primary bg-primary text-white"
                                  : "border-border bg-background text-muted-foreground",
                              )}
                            >
                              {reached ? "✓" : index + 1}
                            </span>
                            {index < progressSteps.length - 1 && (
                              <span
                                className={cn(
                                  "absolute left-1/2 top-1/2 h-0.5 w-full",
                                  index < progress
                                    ? "bg-primary/70"
                                    : "bg-border",
                                )}
                              />
                            )}
                          </div>
                          <p
                            className={cn(
                              "text-[10px] leading-tight sm:text-xs",
                              reached
                                ? "font-medium text-foreground"
                                : "text-muted-foreground",
                            )}
                          >
                            {step}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pembayaran</CardTitle>
              <p className="text-sm text-muted-foreground">
                Pembayaran diverifikasi manual oleh admin.
              </p>
            </CardHeader>
            <CardContent className="space-y-5">
              {latestPayment ? (
                <div className="rounded-xl border border-border/70 bg-secondary/20 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-muted-foreground">
                        Bukti terbaru
                      </p>
                      <p className="mt-1 text-sm font-semibold">
                        {PAYMENT_METHOD_LABEL[latestPayment.method]} ·{" "}
                        {formatIDR(latestPayment.amount)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Diunggah {formatDateTime(latestPayment.createdAt)}
                      </p>
                    </div>
                    <PaymentStatusBadge status={latestPayment.status} />
                  </div>

                  <div className="mt-4">
                    <ProofPreview payment={latestPayment} />
                  </div>

                  {latestPayment.note && (
                    <p className="mt-3 rounded-lg bg-black/20 px-3 py-2 text-xs text-muted-foreground">
                      Catatan admin: {latestPayment.note}
                    </p>
                  )}
                  {latestPayment.verifiedBy && latestPayment.verifiedAt && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Diproses oleh {latestPayment.verifiedBy.name} pada{" "}
                      {formatDateTime(latestPayment.verifiedAt)}
                    </p>
                  )}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-border/80 bg-card/40 px-4 py-6 text-center text-sm text-muted-foreground">
                  Belum ada bukti pembayaran yang diunggah.
                </div>
              )}

              {canUpload && (
                <div className="rounded-xl border border-primary/20 bg-primary/[0.03] p-4">
                  <p className="mb-4 flex items-center gap-2 text-sm font-semibold">
                    <ShieldCheck className="h-4 w-4 text-primary" />
                    {latestPayment?.status === "REJECTED"
                      ? "Unggah ulang bukti pembayaran"
                      : "Unggah bukti pembayaran"}
                  </p>
                  <UploadProofForm
                    orderId={order.id}
                    totalPrice={order.totalPrice}
                  />
                </div>
              )}

              {order.status === "AWAITING_VERIFICATION" && (
                <Alert variant="info">
                  <Clock3 className="h-4 w-4" />
                  <AlertTitle>Menunggu verifikasi admin</AlertTitle>
                  <AlertDescription>
                    Bukti pembayaran sudah diterima. Jangan unggah ulang selama
                    proses verifikasi berlangsung.
                  </AlertDescription>
                </Alert>
              )}
              {order.status === "PAID" && (
                <Alert variant="success">
                  <CheckCircle2 className="h-4 w-4" />
                  <AlertTitle>Pembayaran terverifikasi</AlertTitle>
                  <AlertDescription>
                    Admin sudah memverifikasi pembayaran. Diamond akan dikirim
                    manual ke akun {MLBB_GAME.shortName} kamu.
                  </AlertDescription>
                </Alert>
              )}
              {order.status === "DELIVERED" && (
                <Alert variant="success">
                  <PackageCheck className="h-4 w-4" />
                  <AlertTitle>Pesanan selesai</AlertTitle>
                  <AlertDescription>
                    Diamond sudah dikirim ke User ID {order.gameUserId} (Server{" "}
                    {order.gameServerId}). Cek akun Mobile Legends kamu.
                  </AlertDescription>
                </Alert>
              )}
              {order.status === "CANCELLED" && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Pesanan dibatalkan</AlertTitle>
                  <AlertDescription>
                    Pesanan ini tidak akan diproses. Kamu dapat membuat pesanan
                    baru kapan saja.
                  </AlertDescription>
                </Alert>
              )}

              {order.payments.length > 1 && (
                <div className="space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Riwayat bukti pembayaran
                  </p>
                  {order.payments.map((payment) => (
                    <div
                      key={payment.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-border/60 px-3 py-2 text-xs"
                    >
                      <span className="text-muted-foreground">
                        {formatDateTime(payment.createdAt)} ·{" "}
                        {PAYMENT_METHOD_LABEL[payment.method]}
                      </span>
                      <PaymentStatusBadge status={payment.status} />
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Riwayat Status</CardTitle>
            </CardHeader>
            <CardContent>
              <OrderTimeline history={order.history} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Ringkasan Pesanan</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Game</span>
                <span className="font-medium">{MLBB_GAME.shortName}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">User ID</span>
                <span className="font-mono text-xs font-semibold">
                  {order.gameUserId}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Server ID</span>
                <span className="font-mono text-xs font-semibold">
                  {order.gameServerId}
                </span>
              </div>
              <Separator />
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Nominal</span>
                <span className="flex items-center gap-1 font-medium">
                  <Gem className="h-3.5 w-3.5 text-primary" />
                  {formatNumber(order.diamondAmount)}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-muted-foreground">Harga / diamond</span>
                <span className="font-medium">
                  {formatIDR(order.pricePerDiamond)}
                </span>
              </div>
              <Separator />
              <div className="flex items-center justify-between gap-4">
                <span className="font-semibold">Total</span>
                <span className="font-display text-lg font-bold text-gradient-purple">
                  {formatIDR(order.totalPrice)}
                </span>
              </div>
              {order.customerNote && (
                <div className="rounded-lg bg-secondary/40 p-3 text-xs leading-relaxed text-muted-foreground">
                  Catatan kamu: {order.customerNote}
                </div>
              )}
              {canCancel && (
                <div className="pt-2">
                  <CancelOrderButton orderId={order.id} />
                </div>
              )}
            </CardContent>
          </Card>

          {showPaymentInstructions && (
            <Card className="border-primary/25">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-primary" /> Instruksi
                  Pembayaran
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  Transfer tepat sebesar total pesanan.
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-lg border border-primary/25 bg-primary/10 px-4 py-3">
                  <p className="text-xs uppercase tracking-wider text-primary">
                    Jumlah transfer
                  </p>
                  <p className="font-display text-2xl font-bold">
                    {formatIDR(order.totalPrice)}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Berita transfer: {order.orderNumber}
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="rounded-lg border border-border/70 bg-secondary/20 p-3">
                    <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      <Wallet className="h-3.5 w-3.5" /> Bank{" "}
                      {paymentInstructions.bank.name}
                    </p>
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-mono text-sm font-bold">
                        {paymentInstructions.bank.accountNumber}
                      </p>
                      <CopyButton
                        value={paymentInstructions.bank.accountNumber}
                      />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      a.n. {paymentInstructions.bank.accountName}
                    </p>
                  </div>

                  <div className="rounded-lg border border-border/70 bg-secondary/20 p-3">
                    <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      <Smartphone className="h-3.5 w-3.5" /> E-Wallet{" "}
                      {paymentInstructions.ewallet.name}
                    </p>
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-mono text-sm font-bold">
                        {paymentInstructions.ewallet.accountNumber}
                      </p>
                      <CopyButton
                        value={paymentInstructions.ewallet.accountNumber}
                      />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      a.n. {paymentInstructions.ewallet.accountName}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-xs leading-relaxed text-amber-100/90">
                  <Info className="mt-0.5 h-4 w-4 shrink-0" />
                  Setelah transfer, unggah bukti pembayaran. Status berhasil
                  hanya muncul setelah admin memverifikasi.
                </div>
              </CardContent>
            </Card>
          )}

          <div className="rounded-xl border border-border/70 bg-card/50 p-4 text-xs leading-relaxed text-muted-foreground">
            Simpan nomor pesanan{" "}
            <span className="font-mono font-semibold text-foreground">
              {order.orderNumber}
            </span>{" "}
            untuk memudahkan pengecekan oleh admin.
          </div>
        </div>
      </div>
    </div>
  );
}
