import { createFileId, getOriginalName } from "../lib/files/file-id.ts";
import { getFileType } from "../lib/files/file-types.ts";
import type {
  StorageReader,
  StorageRemover,
  StorageWriter,
  OpenedFile,
  StoredFile,
} from "../lib/files/types.ts";

// Almacenamiento falso para las pruebas: cumple los mismos contratos, pero sin tocar el disco
export class MemoryFileStorage implements StorageReader, StorageWriter, StorageRemover {
  private readonly files = new Map<string, File>();

  async save(file: File): Promise<void> {
    this.files.set(createFileId(file.name), file);
  }

  async list(): Promise<StoredFile[]> {
    return [...this.files].map(([id, file]) => ({
      id,
      size: file.size,
      uploadedAt: new Date(file.lastModified),
      ...this.info(id),
    }));
  }

  async open(id: string): Promise<OpenedFile | null> {
    const file = this.files.get(id);
    if (!file) return null;
    const { name, mime } = this.info(id);
    return { name, mime, size: file.size, content: file.stream() };
  }

  async remove(id: string): Promise<boolean> {
    return this.files.delete(id);
  }

  private info(id: string) {
    const name = getOriginalName(id);
    const type = getFileType(name);
    if (!type) throw new Error(`Tipo no permitido: ${name}`);
    return { name, ...type };
  }
}
