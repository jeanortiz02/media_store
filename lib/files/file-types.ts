import path from "node:path";
import type { MediaCategory } from "./types.ts";

type FileType = { mime: string; category: MediaCategory };

// Tipos de archivo permitidos. Para aceptar uno nuevo solo se agrega una línea aquí.
const ALLOWED_TYPES: Record<string, FileType> = {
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

// Lista para el atributo "accept" del formulario
export const ACCEPTED_EXTENSIONS = Object.keys(ALLOWED_TYPES).join(",");

export function getFileType(name: string): FileType | null {
  return ALLOWED_TYPES[path.extname(name).toLowerCase()] ?? null;
}
