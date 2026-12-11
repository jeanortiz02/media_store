import { createReadStream } from "node:fs";
import { Readable } from "node:stream";
import { getFileInfo } from "@/lib/storage";

// Devuelve el archivo para verlo en el navegador o descargarlo (?download=1)
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const file = await getFileInfo(decodeURIComponent(id));

  if (!file) {
    return new Response("Archivo no encontrado", { status: 404 });
  }

  const download = new URL(request.url).searchParams.get("download") === "1";
  const disposition = `${download ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(file.name)}`;
  const stream = Readable.toWeb(createReadStream(file.path)) as ReadableStream;

  return new Response(stream, {
    headers: {
      "Content-Type": file.mime,
      "Content-Length": String(file.size),
      "Content-Disposition": disposition,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
