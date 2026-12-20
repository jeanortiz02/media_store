import { fileReader } from "@/lib/files";

// Sirve para saber si la app está viva. El proxy o un monitor la puede consultar.
// Devuelve 200 si la app responde y puede leer la carpeta storage, o 503 si no.
export async function GET(request: Request) {
  const url = new URL(request.url);
  try {
    const files = await fileReader.list();
    return Response.json({ status: "ok", files: files.length, path: url.pathname });
  } catch {
    return Response.json({ status: "error" }, { status: 503 });
  }
}
