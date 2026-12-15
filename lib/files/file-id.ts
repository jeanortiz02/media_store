import { randomUUID } from "node:crypto";
import path from "node:path";

// Quita caracteres raros del nombre para que no se pueda escribir fuera de la carpeta
function cleanName(name: string): string {
  const base = path.basename(name).replace(/[^\w.\- ()áéíóúñÁÉÍÓÚÑ]/g, "_");
  return base.slice(-120) || "archivo";
}

// El id tiene la forma "<uuid>__<nombre>"
export function createFileId(name: string): string {
  return `${randomUUID()}__${cleanName(name)}`;
}

export function isValidFileId(id: string): boolean {
  return /^[0-9a-f-]{36}__[^/\\]+$/.test(id) && !id.includes("..");
}

export function getOriginalName(id: string): string {
  return id.slice(id.indexOf("__") + 2);
}
