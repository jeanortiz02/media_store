import type { FileValidator, StorageWriter, UploadResult } from "./types.ts";

// Caso de uso "subir archivos". No sabe dónde se guardan ni qué reglas se usan.
export class UploadService {
  private readonly validator: FileValidator;
  private readonly writer: StorageWriter;

  constructor(validator: FileValidator, writer: StorageWriter) {
    this.validator = validator;
    this.writer = writer;
  }

  async upload(files: File[]): Promise<UploadResult> {
    if (files.length === 0) return { ok: false, message: "Elige al menos un archivo." };

    // Primero reviso todos; si uno falla no se guarda ninguno
    const error = this.findError(files);
    if (error) return { ok: false, message: error };

    for (const file of files) await this.writer.save(file);
    return { ok: true, message: `Se subieron ${files.length} archivo(s) correctamente.` };
  }

  private findError(files: File[]): string | null {
    for (const file of files) {
      const error = this.validator.validate(file);
      if (error) return error;
    }
    return null;
  }
}
