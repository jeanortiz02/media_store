import path from "node:path";
import type { MediaCategory } from "./types.ts";

type FileKind = {
  mime: string;
  category: MediaCategory;
  extension: string; // extensión con la que se guarda en disco
  aliases: string[]; // extensiones que el usuario puede traer en el nombre
};

// Tipos de archivo permitidos. Para aceptar uno nuevo se agrega aquí y su firma en content-type.ts.
export const KINDS = {
  jpeg: { mime: "image/jpeg", category: "Imagen", extension: ".jpg", aliases: [".jpg", ".jpeg"] },
  png: { mime: "image/png", category: "Imagen", extension: ".png", aliases: [".png"] },
  gif: { mime: "image/gif", category: "Imagen", extension: ".gif", aliases: [".gif"] },
  webp: { mime: "image/webp", category: "Imagen", extension: ".webp", aliases: [".webp"] },
  mp4: { mime: "video/mp4", category: "Video", extension: ".mp4", aliases: [".mp4"] },
  webm: { mime: "video/webm", category: "Video", extension: ".webm", aliases: [".webm"] },
  mp3: { mime: "audio/mpeg", category: "Audio", extension: ".mp3", aliases: [".mp3"] },
  wav: { mime: "audio/wav", category: "Audio", extension: ".wav", aliases: [".wav"] },
  pdf: { mime: "application/pdf", category: "Documento", extension: ".pdf", aliases: [".pdf"] },
  txt: {
    mime: "text/plain; charset=utf-8",
    category: "Documento",
    extension: ".txt",
    aliases: [".txt"],
  },
} satisfies Record<string, FileKind>;

export type KindName = keyof typeof KINDS;

// Lista para el atributo "accept" del formulario
export const ACCEPTED_EXTENSIONS = Object.values(KINDS)
  .flatMap((kind) => kind.aliases)
  .join(",");

// Busca el tipo según la extensión del nombre (solo es una primera pista, no se confía en ella)
export function getKindByName(name: string): KindName | null {
  const extension = path.extname(name).toLowerCase();
  const found = (Object.keys(KINDS) as KindName[]).find((kind) =>
    (KINDS[kind].aliases as string[]).includes(extension),
  );
  return found ?? null;
}
