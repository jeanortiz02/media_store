import { fileReader } from "@/lib/files";

// Devuelve el archivo para verlo en el navegador o descargarlo (?download=1)
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const file = await fileReader.open(decodeURIComponent(id));

  if (!file) {
    return new Response("Archivo no encontrado", { status: 404 });
  }

  const download = new URL(request.url).searchParams.get("download") === "1";

  return new Response(file.content, {
    headers: {
      "Content-Type": file.mime,
      "Content-Length": String(file.size),
      "Content-Disposition": getDisposition(file.name, download),
      // El navegador no debe adivinar el tipo ni ejecutar nada de lo que se sirve
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    },
  });
}

function getDisposition(name: string, download: boolean): string {
  return `${download ? "attachment" : "inline"}; filename*=UTF-8''${encodeURIComponent(name)}`;
}
