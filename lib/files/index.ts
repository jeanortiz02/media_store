import path from "node:path";
import { LocalFileStorage } from "./local-file-storage.ts";
import type { StorageReader, StorageRemover } from "./types.ts";
import { UploadService } from "./upload-service.ts";
import { defaultRules, RuleValidator } from "./validation.ts";

// Único lugar donde se elige qué clases concretas usa la app.
// La carpeta "storage" está en .gitignore.
const storage = new LocalFileStorage(path.join(process.cwd(), "storage"));

export const fileReader: StorageReader = storage;
export const fileRemover: StorageRemover = storage;
export const uploadService = new UploadService(new RuleValidator(defaultRules), storage);
