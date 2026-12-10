import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Copy,
  Gamepad2,
  Gem,
  Mail,
  ShieldCheck,
  UserRound,
  Wallet,
} from "lucide-react";
import { DeliverOrderForm } from "@/components/forms/deliver-order-form";
import { RejectPaymentForm } from "@/components/forms/reject-payment-form";
import { VerifyPaymentForm } from "@/components/forms/verify-payment-form";
import { CopyButton } from "@/components/orders/copy-button";
import {
  OrderStatusBadge,
  PaymentStatusBadge,
} from "@/components/orders/order-status-badge";
import { OrderTimeline } from "@/components/orders/order-timeline";
import { ProofPreview } from "@/components/orders/proof-preview";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import {
  MLBB_GAME,
  ORDER_STATUS_META,
  PAYMENT_METHOD_LABEL,
} from "@/lib/constants";
import { cn, formatDateTime, formatIDR, formatNumber } from "@/lib/utils";
import { requireAdmin } from "@/server/guards";
import { getAdminOrder } from "@/server/services/order-service";

export const metadata: Metadata = { title: "Detail Pesanan Admin" };

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const order = await getAdminOrder(id);
  if (!order) notFound();

  const meta = ORDER_STATUS_META[order.status];
  const pendingPayment = order.payments.find(
    (payment) => payment.status === "PENDING",
  );
  const latestPayment = order.payments[0];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            href="/admin/orders"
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
            Dibuat {formatDateTime(order.createdAt)} · Customer{" "}
            {order.user.name}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <CopyButton value={order.orderNumber} label="Salin No. Pesanan" />
          <div className="rounded-lg border border-primary/25 bg-primary/10 px-4 py-2 text-right">
            <p className="text-[10px] uppercase tracking-wider text-primary">
              Total
            </p>
            <p className="font-display text-lg font-bold">
              {formatIDR(order.totalPrice)}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Gamepad2 className="h-4 w-4 text-primary" /> Data Tujuan
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-border/70 bg-secondary/20 p-3">
                <p className="text-xs text-muted-foreground">Game</p>
                <p className="mt-1 text-sm font-semibold">{MLBB_GAME.name}</p>
              </div>
              <div className="rounded-lg border border-border/70 bg-secondary/20 p-3">
                <p className="text-xs text-muted-foreground">Nominal Diamond</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold">
                  <Gem className="h-4 w-4 text-primary" />
                  {formatNumber(order.diamondAmount)}
                </p>
              </div>
              <div className="rounded-lg border border-border/70 bg-secondary/20 p-3">
                <p className="text-xs text-muted-foreground">User ID</p>
                <p className="mt-1 font-mono text-sm font-bold">
                  {order.gameUserId}
                </p>
              </div>
              <div className="rounded-lg border border-border/70 bg-secondary/20 p-3">
                <p className="text-xs text-muted-foreground">Server ID</p>
                <p className="mt-1 font-mono text-sm font-bold">
                  {order.gameServerId}
                </p>
              </div>
              <div className="rounded-lg border border-border/70 bg-secondary/20 p-3">
                <p className="text-xs text-muted-foreground">Harga / diamond</p>
                <p className="mt-1 text-sm font-semibold">
                  {formatIDR(order.pricePerDiamond)}
                </p>
              </div>
              <div className="rounded-lg border border-border/70 bg-secondary/20 p-3">
                <p className="text-xs text-muted-foreground">Total Bayar</p>
                <p className="mt-1 text-sm font-semibold">
                  {formatIDR(order.totalPrice)}
                </p>
              </div>
              {order.customerNote && (
                <div className="rounded-lg border border-border/70 bg-secondary/20 p-3 sm:col-span-2">
                  <p className="text-xs text-muted-foreground">
                    Catatan customer
                  </p>
                  <p className="mt-1 text-sm">{order.customerNote}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <UserRound className="h-4 w-4 text-primary" /> Informasi
                Customer
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <p className="flex items-center gap-2 font-medium">
                <UserRound className="h-4 w-4 text-muted-foreground" />
                {order.user.name}
              </p>
              <p className="flex items-center gap-2 text-muted-foreground">
                <Mail className="h-4 w-4" />
                {order.user.email}
              </p>
              <p className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock3 className="h-3.5 w-3.5" />
                Terdaftar sebagai customer · pesanan dibuat{" "}
                {formatDateTime(order.createdAt)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Bukti Pembayaran</CardTitle>
              <p className="text-sm text-muted-foreground">
                {order.payments.length} bukti diunggah untuk pesanan ini.
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              {order.payments.length === 0 && (
                <div className="rounded-xl border border-dashed border-border/80 bg-card/40 px-4 py-8 text-center text-sm text-muted-foreground">
                  Customer belum mengunggah bukti pembayaran.
                </div>
              )}

              {order.payments.map((payment) => (
                <div
                  key={payment.id}
                  className="rounded-xl border border-border/70 bg-secondary/20 p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">
                        {PAYMENT_METHOD_LABEL[payment.method]} ·{" "}
                        {formatIDR(payment.amount)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Diunggah {formatDateTime(payment.createdAt)}
                      </p>
                    </div>
                    <PaymentStatusBadge status={payment.status} />
                  </div>

                  <div className="mt-3">
                    <ProofPreview payment={payment} />
                  </div>

                  {payment.note && (
                    <p className="mt-3 rounded-lg bg-black/20 px-3 py-2 text-xs text-muted-foreground">
                      Catatan: {payment.note}
                    </p>
                  )}
                  {payment.verifiedBy && payment.verifiedAt && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      Diproses oleh {payment.verifiedBy.name} pada{" "}
                      {formatDateTime(payment.verifiedAt)}
                    </p>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Riwayat Status</CardTitle>
            </CardHeader>
            <CardContent>
              <OrderTimeline history={order.history} />
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card
            className={cn(
              "border-primary/25",
              order.status === "AWAITING_VERIFICATION" && "border-amber-500/30",
            )}
          >
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldCheck className="h-4 w-4 text-primary" /> Panel Aksi Admin
              </CardTitle>
              <p className="text-sm text-muted-foreground">{meta.description}</p>
            </CardHeader>
            <CardContent className="space-y-4">
              {order.status === "AWAITING_VERIFICATION" && pendingPayment && (
                <>
                  <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3 text-xs leading-relaxed text-amber-100/90">
                    Periksa bukti transfer dengan teliti. Pastikan nominal dan
                    tujuan transfer sesuai sebelum memverifikasi.
                  </div>
                  <VerifyPaymentForm
                    orderId={order.id}
                    paymentId={pendingPayment.id}
                  />
                  <Separator />
                  <RejectPaymentForm
                    orderId={order.id}
                    paymentId={pendingPayment.id}
                  />
                </>
              )}

              {order.status === "AWAITING_VERIFICATION" && !pendingPayment && (
                <Alert variant="warning">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Data pembayaran tidak ditemukan</AlertTitle>
                  <AlertDescription>
                    Status pesanan menunggu verifikasi tetapi tidak ada
                    pembayaran berstatus pending. Periksa riwayat pembayaran.
                  </AlertDescription>
                </Alert>
              )}

              {order.status === "PAID" && (
                <>
                  <div className="rounded-lg border border-primary/25 bg-primary/10 p-3">
                    <p className="text-xs uppercase tracking-wider text-primary">
                      Kirim diamond manual
                    </p>
                    <p className="mt-1 text-sm font-semibold">
                      {formatNumber(order.diamondAmount)} diamond
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Tujuan: ID {order.gameUserId} · Server {order.gameServerId}
                    </p>
                    <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
                      <Copy className="h-3 w-3" /> Salin data di panel Data
                      Tujuan sebelum mengirim.
                    </p>
                  </div>
                  <DeliverOrderForm orderId={order.id} />
                </>
              )}

              {order.status === "DELIVERED" && order.delivery && (
                <Alert variant="success">
                  <CheckCircle2 className="h-4 w-4" />
                  <AlertTitle>Pesanan selesai</AlertTitle>
                  <AlertDescription>
                    Dikirim {formatDateTime(order.delivery.createdAt)} oleh{" "}
                    {order.delivery.deliveredBy.name}.
                    {order.delivery.note
                      ? ` Catatan: ${order.delivery.note}`
                      : ""}
                  </AlertDescription>
                </Alert>
              )}

              {order.status === "PENDING_PAYMENT" && (
                <Alert variant="info">
                  <Clock3 className="h-4 w-4" />
                  <AlertTitle>Menunggu pembayaran customer</AlertTitle>
                  <AlertDescription>
                    Customer belum mengunggah bukti pembayaran. Tidak ada aksi
                    admin yang diperlukan saat ini.
                  </AlertDescription>
                </Alert>
              )}

              {order.status === "PAYMENT_REJECTED" && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Menunggu bukti ulang</AlertTitle>
                  <AlertDescription>
                    Pembayaran ditolak. Customer dapat mengunggah bukti baru.
                    {order.adminNote ? ` Alasan: ${order.adminNote}` : ""}
                  </AlertDescription>
                </Alert>
              )}

              {order.status === "CANCELLED" && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Pesanan dibatalkan</AlertTitle>
                  <AlertDescription>
                    Tidak ada aksi lebih lanjut untuk pesanan ini.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Wallet className="h-4 w-4 text-primary" /> Ringkasan
                Pembayaran
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Status pesanan</span>
                <OrderStatusBadge status={order.status} short />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Status bukti terbaru</span>
                {latestPayment ? (
                  <PaymentStatusBadge status={latestPayment.status} />
                ) : (
                  <Badge variant="muted">Belum ada</Badge>
                )}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Dibayar pada</span>
                <span className="text-xs font-medium">
                  {order.paidAt ? formatDateTime(order.paidAt) : "—"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Dikirim pada</span>
                <span className="text-xs font-medium">
                  {order.deliveredAt ? formatDateTime(order.deliveredAt) : "—"}
                </span>
              </div>
            </CardContent>
          </Card>

          <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 text-xs leading-relaxed text-amber-100/90">
            Pengiriman diamond dilakukan manual di luar sistem. Tandai pesanan
            terkirim hanya setelah diamond benar-benar dikirim ke akun customer.
          </div>
        </div>
      </div>
    </div>
  );
}
