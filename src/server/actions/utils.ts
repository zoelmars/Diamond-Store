import { ZodError } from "zod";
import type { ActionState } from "@/lib/action-types";
import { isServiceError } from "@/lib/errors";

export function toActionError(error: unknown): ActionState {
  if (isServiceError(error)) {
    return { ok: false, error: error.message };
  }
  if (error instanceof ZodError) {
    return {
      ok: false,
      error: error.issues[0]?.message ?? "Data tidak valid",
      fieldErrors: error.flatten().fieldErrors,
    };
  }
  console.error("[action] unexpected error:", error);
  return {
    ok: false,
    error: "Terjadi kesalahan pada server. Silakan coba lagi.",
  };
}
