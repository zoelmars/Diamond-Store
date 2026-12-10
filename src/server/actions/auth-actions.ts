"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import type { ActionState } from "@/lib/action-types";
import { isServiceError } from "@/lib/errors";
import { loginSchema, registerSchema } from "@/lib/validation/schemas";
import { signIn, signOut } from "@/auth";
import { registerUser } from "@/server/services/auth-service";

export async function loginAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: "Periksa kembali email dan password kamu.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: "/dashboard",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return { ok: false, error: "Email atau password salah." };
    }
    throw error;
  }

  return { ok: true };
}

export async function registerAction(
  _prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return {
      ok: false,
      error: "Periksa kembali data pendaftaran kamu.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await registerUser(parsed.data);
  } catch (error) {
    if (isServiceError(error)) {
      return { ok: false, error: error.message };
    }
    console.error("[register]", error);
    return {
      ok: false,
      error: "Pendaftaran gagal. Silakan coba lagi.",
    };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: "/dashboard",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      redirect("/login?registered=1");
    }
    throw error;
  }

  return { ok: true };
}

export async function logoutAction(): Promise<void> {
  await signOut({ redirectTo: "/" });
}
