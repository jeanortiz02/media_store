import { getFileType } from "./file-types.ts";
import type { FileValidator } from "./types.ts";

// Tamaño máximo por archivo: 10 MB
const MAX_FILE_SIZE = 10 * 1024 * 1024;

// Una regla revisa el archivo y devuelve el error, o null si todo está bien
export type FileRule = (file: File) => string | null;

const notEmpty: FileRule = (file) => (file.size === 0 ? `"${file.name}" está vacío.` : null);

const maxSize: FileRule = (file) =>
  file.size > MAX_FILE_SIZE ? `"${file.name}" pesa más de 10 MB.` : null;

const allowedType: FileRule = (file) =>
  getFileType(file.name) ? null : `"${file.name}" tiene un tipo de archivo no permitido.`;

export const defaultRules: FileRule[] = [notEmpty, maxSize, allowedType];

// Recorre las reglas. Para validar algo más se agrega otra regla a la lista.
export class RuleValidator implements FileValidator {
  private readonly rules: FileRule[];

  constructor(rules: FileRule[]) {
    this.rules = rules;
  }

  validate(file: File): string | null {
    for (const rule of this.rules) {
      const error = rule(file);
      if (error) return error;
    }
    return null;
  }
}
