import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

const MIME_EXTENSIONS: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/gif": ".gif",
  "image/webp": ".webp",
  "application/pdf": ".pdf",
};

export const IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
] as const;

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_REQUEST_SIZE = MAX_FILE_SIZE + 1024 * 1024;

export function hasOversizedUpload(request: Request) {
  const contentLength = Number(request.headers.get("content-length"));
  return Number.isFinite(contentLength) && contentLength > MAX_REQUEST_SIZE;
}

function matchesFileSignature(mimeType: string, bytes: Buffer) {
  switch (mimeType) {
    case "image/jpeg":
      return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
    case "image/png":
      return bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    case "image/gif":
      return bytes.subarray(0, 6).toString("ascii").match(/^GIF8[79]a$/) !== null;
    case "image/webp":
      return bytes.length >= 12 && bytes.toString("ascii", 0, 4) === "RIFF" && bytes.toString("ascii", 8, 12) === "WEBP";
    case "application/pdf":
      return bytes.subarray(0, 5).toString("ascii") === "%PDF-";
    default:
      return false;
  }
}

export async function storePublicUpload(
  file: File,
  allowedMimeTypes: readonly string[] = [...IMAGE_MIME_TYPES, "application/pdf"]
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const extension = MIME_EXTENSIONS[file.type];
  if (!extension || !allowedMimeTypes.includes(file.type)) {
    return { ok: false, error: "Type de fichier non autorisé." };
  }

  if (file.size <= 0 || file.size > MAX_FILE_SIZE) {
    return { ok: false, error: "Le fichier doit peser moins de 5 Mo." };
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  if (!matchesFileSignature(file.type, bytes)) {
    return { ok: false, error: "Le contenu du fichier ne correspond pas à son type." };
  }

  const filename = `${randomUUID()}${extension}`;
  const persistentUploadDir = process.env.UPLOADS_DIR;
  const uploadDir = persistentUploadDir || path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, filename), bytes, { flag: "wx" });

  return { ok: true, url: persistentUploadDir ? `/api/uploads/${filename}` : `/uploads/${filename}` };
}
