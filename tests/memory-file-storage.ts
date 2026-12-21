import { detectKind } from "../lib/files/content-type.ts";
import { cleanName, createFileId } from "../lib/files/file-id.ts";
import { KINDS, type KindName } from "../lib/files/file-types.ts";
import type {
  StorageReader,
  StorageRemover,
  StorageWriter,
  OpenedFile,
  StoredFile,
} from "../lib/files/types.ts";

type Saved = { file: File; name: string; kind: KindName };

// Almacenamiento falso para las pruebas: cumple los mismos contratos, pero sin tocar el disco
export class MemoryFileStorage implements StorageReader, StorageWriter, StorageRemover {
  private readonly files = new Map<string, Saved>();

  async save(file: File): Promise<void> {
    const kind = detectKind(new Uint8Array(await file.arrayBuffer()));
    if (!kind) throw new Error("Tipo de archivo no permitido");
    this.files.set(createFileId(), { file, name: cleanName(file.name), kind });
  }

  async list(): Promise<StoredFile[]> {
    return [...this.files].map(([id, saved]) => ({
      id,
      name: saved.name,
      size: saved.file.size,
      uploadedAt: new Date(saved.file.lastModified),
      ...KINDS[saved.kind],
    }));
  }

  async open(id: string): Promise<OpenedFile | null> {
    const saved = this.files.get(id);
    if (!saved) return null;
    return {
      name: saved.name,
      mime: KINDS[saved.kind].mime,
      size: saved.file.size,
      content: saved.file.stream(),
    };
  }

  async remove(id: string): Promise<boolean> {
    return this.files.delete(id);
  }
}
