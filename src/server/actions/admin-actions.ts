"use server";

import { revalidatePath } from "next/cache";
import type { ActionState } from "@/lib/action-types";
import { requireAdmin } from "@/server/guards";
import {
  deliverOrder,
  rejectPayment,
  verifyPayment,
} from "@/server/services/admin-service";
import { toActionError } from "@/server/actions/utils";

function revalidateOrder(orderId: string) {
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);
  revalidatePath("/dashboard");
  revalidatePath("/orders");
  revalidatePath(`/orders/${orderId}`);
}

export async function verifyPaymentAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const admin = await requireAdmin();
  const orderId = String(formData.get("orderId") ?? "");
  const paymentId = String(formData.get("paymentId") ?? "");

  try {
    await verifyPayment(admin.id, {
      orderId,
      paymentId,
      note: String(formData.get("note") ?? ""),
    });
  } catch (error) {
    return toActionError(error);
  }

  revalidateOrder(orderId);
  return {
    ok: true,
    message:
      "Pembayaran terverifikasi. Pesanan sekarang siap untuk pengiriman diamond.",
  };
}

export async function rejectPaymentAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const admin = await requireAdmin();
  const orderId = String(formData.get("orderId") ?? "");
  const paymentId = String(formData.get("paymentId") ?? "");

  try {
    await rejectPayment(admin.id, {
      orderId,
      paymentId,
      reason: String(formData.get("reason") ?? ""),
    });
  } catch (error) {
    return toActionError(error);
  }

  revalidateOrder(orderId);
  return {
    ok: true,
    message:
      "Pembayaran ditolak. Customer dapat mengunggah ulang bukti pembayaran.",
  };
}

export async function deliverOrderAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const admin = await requireAdmin();
  const orderId = String(formData.get("orderId") ?? "");

  try {
    await deliverOrder(admin.id, {
      orderId,
      note: String(formData.get("note") ?? ""),
    });
  } catch (error) {
    return toActionError(error);
  }

  revalidateOrder(orderId);
  return {
    ok: true,
    message: "Pesanan ditandai sebagai terkirim. Customer dapat melihat statusnya.",
  };
}
