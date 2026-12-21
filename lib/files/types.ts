// Tipos y contratos que comparten las demás partes de la app

export type MediaCategory = "Imagen" | "Video" | "Audio" | "Documento";

export type StoredFile = {
  id: string; // nombre real en disco
  name: string; // nombre original que verá el usuario
  size: number;
  uploadedAt: Date;
  mime: string;
  category: MediaCategory;
};

export type OpenedFile = {
  name: string;
  size: number;
  mime: string;
  content: ReadableStream;
};

export type UploadResult = { ok: boolean; message: string };

// Interfaces pequeñas: cada parte de la app pide solo lo que necesita
export interface StorageReader {
  list(): Promise<StoredFile[]>;
  open(id: string): Promise<OpenedFile | null>;
}

export interface StorageWriter {
  save(file: File): Promise<void>;
}

export interface StorageRemover {
  remove(id: string): Promise<boolean>;
}

export interface FileValidator {
  validate(file: File): Promise<string | null>;
}

// Revisa el contenido del archivo. Devuelve el nombre de la amenaza, o null si está limpio.
// Si no puede revisar (por ejemplo, el antivirus no responde) lanza un error: nunca se asume "limpio".
export interface FileScanner {
  scan(file: File): Promise<string | null>;
}
