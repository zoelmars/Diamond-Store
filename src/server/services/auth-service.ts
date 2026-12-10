import { Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";
import { ServiceError } from "@/lib/errors";
import { registerSchema } from "@/lib/validation/schemas";
import { prisma } from "@/server/db";

export type RegisteredUser = {
  id: string;
  name: string;
  email: string;
};

export async function registerUser(input: unknown): Promise<RegisteredUser> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    throw new ServiceError(
      "VALIDATION",
      parsed.error.issues[0]?.message ?? "Data pendaftaran tidak valid",
    );
  }

  const { name, email, password } = parsed.data;
  const passwordHash = await bcrypt.hash(password, 10);

  try {
    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: "CUSTOMER",
      },
      select: { id: true, name: true, email: true },
    });
    return user;
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      throw new ServiceError(
        "CONFLICT",
        "Email sudah terdaftar. Silakan masuk dengan akun tersebut.",
      );
    }
    throw error;
  }
}
