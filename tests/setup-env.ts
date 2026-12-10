import dotenv from "dotenv";

dotenv.config({ path: ".env" });

process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ??
  "mysql://user:password@localhost:3306/diamond_store_test";
process.env.UPLOAD_DIR = "./storage/test-proofs";
