import { randomUUID } from "node:crypto";
import path from "node:path";

// El nombre en disco es 100 % aleatorio (un UUID). Lo que escribe el usuario nunca llega al disco.
export function createFileId(): string {
  return randomUUID();
}

export function isValidFileId(id: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id);
}

// Nombre original solo para mostrarlo (y para el nombre de descarga). Quita rutas y caracteres raros.
export function cleanName(name: string): string {
  const base = path.basename(name.replaceAll("\\", "/")).replace(/[^\w.\- ()áéíóúñÁÉÍÓÚÑ]/g, "_");
  return base.slice(-120) || "archivo";
}
