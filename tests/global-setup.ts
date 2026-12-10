import { execSync } from "node:child_process";
import path from "node:path";
import dotenv from "dotenv";

export default function globalSetup() {
  dotenv.config({ path: ".env" });

  const testDatabaseUrl =
    process.env.TEST_DATABASE_URL ??
    "mysql://user:password@localhost:3306/diamond_store_test";

  execSync("npx prisma db push --force-reset --skip-generate", {
    cwd: path.resolve(process.cwd()),
    env: { ...process.env, DATABASE_URL: testDatabaseUrl },
    stdio: "inherit",
  });
}
