import type { FileScanner, FileValidator, StorageWriter, UploadResult } from "./types.ts";

// Caso de uso "subir archivos". No sabe dónde se guardan, qué reglas se usan ni qué antivirus hay.
export class UploadService {
  private readonly validator: FileValidator;
  private readonly scanner: FileScanner;
  private readonly writer: StorageWriter;

  constructor(validator: FileValidator, scanner: FileScanner, writer: StorageWriter) {
    this.validator = validator;
    this.scanner = scanner;
    this.writer = writer;
  }

  async upload(files: File[]): Promise<UploadResult> {
    if (files.length === 0) return { ok: false, message: "Elige al menos un archivo." };

    // Primero reviso todos (reglas y antivirus); si uno falla no se guarda ninguno
    const error = await this.findError(files);
    if (error) return { ok: false, message: error };

    for (const file of files) await this.writer.save(file);
    return { ok: true, message: `Se subieron ${files.length} archivo(s) correctamente.` };
  }

  private async findError(files: File[]): Promise<string | null> {
    for (const file of files) {
      const error = await this.validator.validate(file);
      if (error) return error;
    }
    for (const file of files) {
      const error = await this.scan(file);
      if (error) return error;
    }
    return null;
  }

  private async scan(file: File): Promise<string | null> {
    try {
      const threat = await this.scanner.scan(file);
      return threat ? `"${file.name}" fue bloqueado por seguridad: ${threat}.` : null;
    } catch {
      // Si el antivirus falla no se deja pasar el archivo (falla "cerrado")
      return `No se pudo revisar "${file.name}" con el antivirus, así que no se guardó.`;
    }
  }
}
