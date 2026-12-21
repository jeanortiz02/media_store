import type { KindName } from "./file-types.ts";

// Detecta el tipo REAL de un archivo mirando sus primeros bytes ("magic bytes"),
// sin fiarse de la extensión ni del tipo que manda el navegador (los dos se pueden falsificar).

function startsWith(bytes: Uint8Array, signature: number[], offset = 0): boolean {
  return signature.every((value, i) => bytes[offset + i] === value);
}

function asciiAt(bytes: Uint8Array, text: string, offset = 0): boolean {
  return startsWith(
    bytes,
    [...text].map((c) => c.charCodeAt(0)),
    offset,
  );
}

// Un .txt válido es texto UTF-8 sin bytes nulos ni caracteres de control raros
function looksLikeText(bytes: Uint8Array): boolean {
  for (const byte of bytes) {
    const isControl = byte < 32 && ![9, 10, 12, 13].includes(byte);
    if (isControl || byte === 127) return false;
  }
  try {
    new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    return true;
  } catch {
    return false;
  }
}

export function detectKind(bytes: Uint8Array): KindName | null {
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return "jpeg";
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return "png";
  if (asciiAt(bytes, "GIF87a") || asciiAt(bytes, "GIF89a")) return "gif";
  if (asciiAt(bytes, "RIFF") && asciiAt(bytes, "WEBP", 8)) return "webp";
  if (asciiAt(bytes, "RIFF") && asciiAt(bytes, "WAVE", 8)) return "wav";
  if (asciiAt(bytes, "ftyp", 4)) return "mp4";
  if (startsWith(bytes, [0x1a, 0x45, 0xdf, 0xa3])) return "webm";
  if (asciiAt(bytes, "%PDF-")) return "pdf";
  if (asciiAt(bytes, "ID3") || isMp3Frame(bytes)) return "mp3";
  if (bytes.length > 0 && looksLikeText(bytes)) return "txt";
  return null;
}

// Cabecera de un frame MPEG audio capa III: 11 bits en 1 y la capa en "01"
function isMp3Frame(bytes: Uint8Array): boolean {
  return bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0 && ((bytes[1] >> 1) & 0x03) === 1;
}
