import { detectKind } from "./content-type.ts";
import { getKindByName, KINDS } from "./file-types.ts";
import type { FileValidator } from "./types.ts";

// Tamaño máximo por archivo: 10 MB
export const MAX_FILE_SIZE = 10 * 1024 * 1024;

// Una regla revisa el archivo y devuelve el error, o null si todo está bien
export type FileRule = (file: File) => string | null | Promise<string | null>;

const notEmpty: FileRule = (file) => (file.size === 0 ? `"${file.name}" está vacío.` : null);

const maxSize: FileRule = (file) =>
  file.size > MAX_FILE_SIZE ? `"${file.name}" pesa más de 10 MB.` : null;

const allowedExtension: FileRule = (file) =>
  getKindByName(file.name) ? null : `"${file.name}" tiene un tipo de archivo no permitido.`;

// Regla clave: el contenido real (magic bytes) tiene que coincidir con la extensión.
// Así un "virus.php" renombrado a "foto.png" se rechaza, porque por dentro no es un PNG.
const contentMatchesExtension: FileRule = async (file) => {
  const claimed = getKindByName(file.name);
  if (!claimed) return null;
  const bytes = new Uint8Array(await file.arrayBuffer());
  const real = detectKind(bytes);
  if (real === claimed) return null;
  if (!real) {
    return `"${file.name}" no se pudo reconocer: su contenido no corresponde a ningún tipo permitido.`;
  }
  return `"${file.name}" dice ser ${KINDS[claimed].extension} pero por dentro es ${KINDS[real].extension}.`;
};

// El orden importa: primero lo barato (tamaño, extensión) y al final lo que lee el contenido
export const defaultRules: FileRule[] = [
  notEmpty,
  maxSize,
  allowedExtension,
  contentMatchesExtension,
];

// Recorre las reglas. Para validar algo más se agrega otra regla a la lista.
export class RuleValidator implements FileValidator {
  private readonly rules: FileRule[];

  constructor(rules: FileRule[]) {
    this.rules = rules;
  }

  async validate(file: File): Promise<string | null> {
    for (const rule of this.rules) {
      const error = await rule(file);
      if (error) return error;
    }
    return null;
  }
}
