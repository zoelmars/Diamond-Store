"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ActionState } from "@/lib/action-types";
import { requireUser } from "@/server/guards";
import {
  cancelOrder,
  createOrder,
  uploadPaymentProof,
} from "@/server/services/order-service";
import { toActionError } from "@/server/actions/utils";

export async function createOrderAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();

  const input = {
    gameUserId: String(formData.get("gameUserId") ?? ""),
    gameServerId: String(formData.get("gameServerId") ?? ""),
    diamondAmount: formData.get("diamondAmount"),
    customerNote: String(formData.get("customerNote") ?? ""),
  };

  let orderId: string;
  try {
    const order = await createOrder(user.id, input);
    orderId = order.id;
  } catch (error) {
    return toActionError(error);
  }

  revalidatePath("/dashboard");
  revalidatePath("/orders");
  revalidatePath("/admin");
  redirect(`/orders/${orderId}?created=1`);
}

export async function uploadProofAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const orderId = String(formData.get("orderId") ?? "");

  try {
    await uploadPaymentProof(user.id, {
      orderId,
      method: formData.get("method"),
      file: formData.get("proof"),
    });
  } catch (error) {
    return toActionError(error);
  }

  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/dashboard");
  revalidatePath("/orders");
  revalidatePath("/admin");
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${orderId}`);

  return {
    ok: true,
    message:
      "Bukti pembayaran berhasil diunggah. Pesanan menunggu verifikasi admin.",
  };
}

export async function cancelOrderAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const orderId = String(formData.get("orderId") ?? "");

  try {
    await cancelOrder(user.id, { orderId });
  } catch (error) {
    return toActionError(error);
  }

  revalidatePath(`/orders/${orderId}`);
  revalidatePath("/dashboard");
  revalidatePath("/orders");
  revalidatePath("/admin");
  revalidatePath("/admin/orders");

  return { ok: true, message: "Pesanan berhasil dibatalkan." };
}
