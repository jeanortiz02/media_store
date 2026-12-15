import { createReadStream } from "node:fs";
import { mkdir, readdir, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { createFileId, getOriginalName, isValidFileId } from "./file-id.ts";
import { getFileType } from "./file-types.ts";
import type {
  StorageReader,
  StorageRemover,
  StorageWriter,
  OpenedFile,
  StoredFile,
} from "./types.ts";

// Guarda los archivos en una carpeta de la computadora
export class LocalFileStorage implements StorageReader, StorageWriter, StorageRemover {
  private readonly folder: string;

  constructor(folder: string) {
    this.folder = folder;
  }

  async save(file: File): Promise<void> {
    await this.ensureFolder();
    const content = Buffer.from(await file.arrayBuffer());
    await writeFile(this.pathOf(createFileId(file.name)), content);
  }

  async list(): Promise<StoredFile[]> {
    await this.ensureFolder();
    const ids = await readdir(this.folder);
    const files = await Promise.all(ids.map((id) => this.describe(id)));
    return files.filter((file) => file !== null).sort(newestFirst);
  }

  async open(id: string): Promise<OpenedFile | null> {
    try {
      const file = await this.describe(id);
      if (!file) return null;
      const content = Readable.toWeb(createReadStream(this.pathOf(id))) as ReadableStream;
      return { name: file.name, size: file.size, mime: file.mime, content };
    } catch {
      return null;
    }
  }

  async remove(id: string): Promise<boolean> {
    if (!isValidFileId(id)) return false;
    try {
      await unlink(this.pathOf(id));
      return true;
    } catch {
      return false;
    }
  }

  // Junta los datos de un archivo. Devuelve null si el id o el tipo no son válidos.
  private async describe(id: string): Promise<StoredFile | null> {
    if (!isValidFileId(id)) return null;
    const name = getOriginalName(id);
    const type = getFileType(name);
    if (!type) return null;
    const stats = await stat(this.pathOf(id));
    return { id, name, size: stats.size, uploadedAt: stats.mtime, ...type };
  }

  private async ensureFolder(): Promise<void> {
    await mkdir(this.folder, { recursive: true });
  }

  private pathOf(id: string): string {
    return path.join(this.folder, id);
  }
}

function newestFirst(a: StoredFile, b: StoredFile): number {
  return b.uploadedAt.getTime() - a.uploadedAt.getTime();
}
