import { randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { ALLOWED_PROOF_MIME_TYPES, MAX_PROOF_SIZE_BYTES } from "@/lib/constants";
import { ServiceError } from "@/lib/errors";
import { env } from "@/server/env";

const EXTENSION_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

export type StoredProof = {
  path: string;
  mime: string;
  originalName: string;
};

function uploadRoot(): string {
  return path.resolve(process.cwd(), env.UPLOAD_DIR);
}

function isAllowedMime(mime: string): mime is (typeof ALLOWED_PROOF_MIME_TYPES)[number] {
  return (ALLOWED_PROOF_MIME_TYPES as readonly string[]).includes(mime);
}

function hasValidSignature(mime: string, buffer: Buffer): boolean {
  if (buffer.length < 12) return false;

  switch (mime) {
    case "image/jpeg":
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    case "image/png":
      return (
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a
      );
    case "image/webp":
      return (
        buffer.toString("ascii", 0, 4) === "RIFF" &&
        buffer.toString("ascii", 8, 12) === "WEBP"
      );
    case "application/pdf":
      return buffer.toString("ascii", 0, 5) === "%PDF-";
    default:
      return false;
  }
}

function sanitizeFileName(name: string): string {
  const base = path.basename(name || "bukti-pembayaran");
  return base.replace(/[^\w.\-() ]+/g, "_").slice(0, 120) || "bukti-pembayaran";
}

export async function storeProof(
  orderId: string,
  file: unknown,
): Promise<StoredProof> {
  if (!(file instanceof File) || file.size === 0) {
    throw new ServiceError("VALIDATION", "Bukti pembayaran wajib diunggah");
  }
  if (file.size > MAX_PROOF_SIZE_BYTES) {
    throw new ServiceError(
      "VALIDATION",
      "Ukuran bukti pembayaran maksimal 5 MB",
    );
  }
  if (!isAllowedMime(file.type)) {
    throw new ServiceError(
      "VALIDATION",
      "Format bukti harus JPG, PNG, WEBP, atau PDF",
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!hasValidSignature(file.type, buffer)) {
    throw new ServiceError(
      "VALIDATION",
      "Isi file tidak cocok dengan format yang diizinkan",
    );
  }

  const extension = EXTENSION_BY_MIME[file.type];
  const directory = path.join(uploadRoot(), orderId);
  const filename = `${randomUUID()}.${extension}`;

  await mkdir(directory, { recursive: true });
  await writeFile(path.join(directory, filename), buffer, { mode: 0o600 });

  return {
    path: `${orderId}/${filename}`,
    mime: file.type,
    originalName: sanitizeFileName(file.name),
  };
}

function resolveSafePath(relativePath: string): string | null {
  const root = uploadRoot();
  const resolved = path.resolve(root, relativePath);
  if (resolved !== root && !resolved.startsWith(root + path.sep)) {
    return null;
  }
  return resolved;
}

export async function readProof(relativePath: string): Promise<Buffer | null> {
  const resolved = resolveSafePath(relativePath);
  if (!resolved) return null;
  try {
    return await readFile(resolved);
  } catch {
    return null;
  }
}

export async function deleteProof(relativePath: string): Promise<void> {
  const resolved = resolveSafePath(relativePath);
  if (!resolved) return;
  try {
    await unlink(resolved);
  } catch {
    // File already gone; nothing else to do.
  }
}
