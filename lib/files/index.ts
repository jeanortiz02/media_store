import os from "node:os";
import path from "node:path";
import { LocalFileStorage } from "./local-file-storage.ts";
import { ClamAvScanner, CompositeScanner, LocalSignatureScanner } from "./scanners.ts";
import type { FileScanner, StorageReader, StorageRemover } from "./types.ts";
import { UploadService } from "./upload-service.ts";
import { defaultRules, RuleValidator } from "./validation.ts";

// Único lugar donde se elige qué clases concretas usa la app.

// Los archivos subidos se guardan FUERA del proyecto (y por tanto fuera de "public", que es el
// webroot de Next). Se puede cambiar con la variable UPLOAD_DIR.
const uploadDir = process.env.UPLOAD_DIR ?? path.join(os.homedir(), ".media_store", "uploads");
const storage = new LocalFileStorage(uploadDir);

// Siempre se usa el escáner local. Si hay ClamAV configurado (CLAMAV_HOST), también se usa.
function createScanner(): FileScanner {
  const scanners: FileScanner[] = [];
  const host = process.env.CLAMAV_HOST;
  // ClamAV va primero: es el antivirus de verdad. El escáner local queda como segunda capa.
  if (host) scanners.push(new ClamAvScanner(host, Number(process.env.CLAMAV_PORT ?? 3310)));
  scanners.push(new LocalSignatureScanner());
  return new CompositeScanner(scanners);
}

export const fileReader: StorageReader = storage;
export const fileRemover: StorageRemover = storage;
export const uploadService = new UploadService(
  new RuleValidator(defaultRules),
  createScanner(),
  storage,
);
