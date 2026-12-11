import { randomUUID } from "node:crypto";
import { mkdir, readdir, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

// Carpeta donde se guardan los archivos subidos (está en .gitignore)
const STORAGE_DIR = path.join(process.cwd(), "storage");

// Tamaño máximo por archivo: 10 MB
export const MAX_FILE_SIZE = 10 * 1024 * 1024;

// Tipos de archivo permitidos (extensión -> tipo MIME) y su categoría
const ALLOWED_TYPES: Record<string, { mime: string; category: MediaCategory }> = {
  ".jpg": { mime: "image/jpeg", category: "Imagen" },
  ".jpeg": { mime: "image/jpeg", category: "Imagen" },
  ".png": { mime: "image/png", category: "Imagen" },
  ".gif": { mime: "image/gif", category: "Imagen" },
  ".webp": { mime: "image/webp", category: "Imagen" },
  ".mp4": { mime: "video/mp4", category: "Video" },
  ".webm": { mime: "video/webm", category: "Video" },
  ".mp3": { mime: "audio/mpeg", category: "Audio" },
  ".wav": { mime: "audio/wav", category: "Audio" },
  ".pdf": { mime: "application/pdf", category: "Documento" },
  ".txt": { mime: "text/plain; charset=utf-8", category: "Documento" },
};

export type MediaCategory = "Imagen" | "Video" | "Audio" | "Documento";

export type StoredFile = {
  id: string; // nombre real en disco
  name: string; // nombre original que verá el usuario
  size: number;
  uploadedAt: Date;
  mime: string;
  category: MediaCategory;
};

// Quita caracteres raros del nombre para que no se pueda escribir fuera de la carpeta
function cleanName(name: string): string {
  const base = path.basename(name).replace(/[^\w.\- ()áéíóúñÁÉÍÓÚÑ]/g, "_");
  return base.slice(-120) || "archivo";
}

// El id tiene la forma "<uuid>__<nombre>". Se valida antes de tocar el disco.
function isValidId(id: string): boolean {
  return /^[0-9a-f-]{36}__[^/\\]+$/.test(id) && !id.includes("..");
}

function describe(id: string): { name: string; mime: string; category: MediaCategory } | null {
  const name = id.slice(id.indexOf("__") + 2);
  const type = ALLOWED_TYPES[path.extname(name).toLowerCase()];
  if (!type) return null;
  return { name, mime: type.mime, category: type.category };
}

export function validateFile(file: File): string | null {
  if (file.size === 0) return `"${file.name}" está vacío.`;
  if (file.size > MAX_FILE_SIZE) return `"${file.name}" pesa más de 10 MB.`;
  if (!ALLOWED_TYPES[path.extname(file.name).toLowerCase()]) {
    return `"${file.name}" tiene un tipo de archivo no permitido.`;
  }
  return null;
}

export async function saveFile(file: File): Promise<void> {
  await mkdir(STORAGE_DIR, { recursive: true });
  const id = `${randomUUID()}__${cleanName(file.name)}`;
  await writeFile(path.join(STORAGE_DIR, id), Buffer.from(await file.arrayBuffer()));
}

export async function listFiles(): Promise<StoredFile[]> {
  await mkdir(STORAGE_DIR, { recursive: true });
  const names = await readdir(STORAGE_DIR);
  const files: StoredFile[] = [];
  for (const id of names) {
    const info = isValidId(id) ? describe(id) : null;
    if (!info) continue;
    const stats = await stat(path.join(STORAGE_DIR, id));
    files.push({ id, size: stats.size, uploadedAt: stats.mtime, ...info });
  }
  // Los más nuevos primero
  return files.sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime());
}

export async function getFileInfo(id: string) {
  if (!isValidId(id)) return null;
  const info = describe(id);
  if (!info) return null;
  try {
    const stats = await stat(path.join(STORAGE_DIR, id));
    return { path: path.join(STORAGE_DIR, id), size: stats.size, ...info };
  } catch {
    return null;
  }
}

export async function removeFile(id: string): Promise<boolean> {
  if (!isValidId(id)) return false;
  try {
    await unlink(path.join(STORAGE_DIR, id));
    return true;
  } catch {
    return false;
  }
}

export function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
