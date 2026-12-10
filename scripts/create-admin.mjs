import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function fail(message) {
  console.error(message);
  process.exitCode = 1;
}

async function main() {
  const email = (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD ?? "";
  const name = (process.env.ADMIN_NAME ?? "Store Admin").trim();

  if (!email || !password) {
    return fail("ADMIN_EMAIL dan ADMIN_PASSWORD wajib diisi.");
  }
  if (password.length < 8) {
    return fail("ADMIN_PASSWORD minimal 8 karakter.");
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    if (existing.role !== "ADMIN") {
      return fail(
        `Email ${email} sudah dipakai akun non-admin. Gunakan email lain.`,
      );
    }
    await prisma.user.update({ where: { email }, data: { name, role: "ADMIN" } });
    console.log(`Admin sudah ada, profil diperbarui: ${email}`);
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await prisma.user.create({
    data: { name, email, passwordHash, role: "ADMIN" },
  });
  console.log(`Admin dibuat: ${email}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
