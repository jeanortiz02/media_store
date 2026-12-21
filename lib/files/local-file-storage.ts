import { createReadStream } from "node:fs";
import { mkdir, readdir, readFile, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { detectKind } from "./content-type.ts";
import { cleanName, createFileId, isValidFileId } from "./file-id.ts";
import { KINDS, type KindName } from "./file-types.ts";
import type {
  StorageReader,
  StorageRemover,
  StorageWriter,
  OpenedFile,
  StoredFile,
} from "./types.ts";

// Datos que se guardan junto al archivo (el archivo en sí no lleva el nombre del usuario)
type Metadata = { name: string; kind: KindName; uploadedAt: string };

// Guarda los archivos en una carpeta de la computadora.
// En disco cada archivo es "<uuid>.<ext>" y sus datos van en "<uuid>.json".
export class LocalFileStorage implements StorageReader, StorageWriter, StorageRemover {
  private readonly folder: string;

  constructor(folder: string) {
    this.folder = folder;
  }

  async save(file: File): Promise<void> {
    await this.ensureFolder();
    const content = Buffer.from(await file.arrayBuffer());

    // La extensión sale del contenido detectado, no del nombre que mandó el usuario
    const kind = detectKind(content);
    if (!kind) throw new Error("Tipo de archivo no permitido");

    const id = createFileId();
    const meta: Metadata = {
      name: cleanName(file.name),
      kind,
      uploadedAt: new Date().toISOString(),
    };

    // "wx" = nunca sobrescribe; modo 0o600 = sin permiso de ejecución y solo para este usuario
    await writeFile(this.contentPath(id, kind), content, { flag: "wx", mode: 0o600 });
    await writeFile(this.metaPath(id), JSON.stringify(meta), { flag: "wx", mode: 0o600 });
  }

  async list(): Promise<StoredFile[]> {
    await this.ensureFolder();
    const names = await readdir(this.folder);
    const ids = names.filter((n) => n.endsWith(".json")).map((n) => n.slice(0, -".json".length));
    const files = await Promise.all(ids.map((id) => this.describe(id)));
    return files.filter((file) => file !== null).sort(newestFirst);
  }

  async open(id: string): Promise<OpenedFile | null> {
    try {
      const file = await this.describe(id);
      if (!file) return null;
      const kind = (await this.readMeta(id))!.kind;
      const content = Readable.toWeb(
        createReadStream(this.contentPath(id, kind)),
      ) as ReadableStream;
      return { name: file.name, size: file.size, mime: file.mime, content };
    } catch {
      return null;
    }
  }

  async remove(id: string): Promise<boolean> {
    const meta = await this.readMeta(id);
    if (!meta) return false;
    try {
      await unlink(this.contentPath(id, meta.kind));
      await unlink(this.metaPath(id));
      return true;
    } catch {
      return false;
    }
  }

  // Junta los datos de un archivo. Devuelve null si el id o los datos no son válidos.
  private async describe(id: string): Promise<StoredFile | null> {
    const meta = await this.readMeta(id);
    if (!meta) return null;
    try {
      const stats = await stat(this.contentPath(id, meta.kind));
      const { mime, category } = KINDS[meta.kind];
      return {
        id,
        name: meta.name,
        size: stats.size,
        uploadedAt: new Date(meta.uploadedAt),
        mime,
        category,
      };
    } catch {
      return null;
    }
  }

  private async readMeta(id: string): Promise<Metadata | null> {
    if (!isValidFileId(id)) return null;
    try {
      const meta = JSON.parse(await readFile(this.metaPath(id), "utf8")) as Metadata;
      return meta.kind in KINDS ? meta : null;
    } catch {
      return null;
    }
  }

  private async ensureFolder(): Promise<void> {
    await mkdir(this.folder, { recursive: true, mode: 0o700 });
  }

  private contentPath(id: string, kind: KindName): string {
    return path.join(this.folder, `${id}${KINDS[kind].extension}`);
  }

  private metaPath(id: string): string {
    return path.join(this.folder, `${id}.json`);
  }
}

function newestFirst(a: StoredFile, b: StoredFile): number {
  return b.uploadedAt.getTime() - a.uploadedAt.getTime();
}
