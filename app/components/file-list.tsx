import { connection } from "next/server";
import { deleteFile } from "@/app/actions";
import { formatSize, listFiles, type MediaCategory } from "@/lib/storage";

const BADGE: Record<MediaCategory, string> = {
  Imagen: "bg-sky-100 text-sky-800",
  Video: "bg-purple-100 text-purple-800",
  Audio: "bg-amber-100 text-amber-800",
  Documento: "bg-emerald-100 text-emerald-800",
};

export async function FileList() {
  // Los archivos cambian en cada visita, así que se lee el disco en cada petición
  await connection();
  const files = await listFiles();

  if (files.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-zinc-300 p-10 text-center text-zinc-500">
        Todavía no hay archivos. Sube el primero con el formulario de arriba.
      </p>
    );
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {files.map((file) => {
        const url = `/api/files/${encodeURIComponent(file.id)}`;
        return (
          <li
            key={file.id}
            className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm"
          >
            {file.category === "Imagen" && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={url}
                alt={file.name}
                className="h-40 w-full rounded-lg bg-zinc-100 object-cover"
              />
            )}
            {file.category === "Video" && (
              <video src={url} controls className="h-40 w-full rounded-lg bg-black" />
            )}
            {file.category === "Audio" && <audio src={url} controls className="w-full" />}
            <div className="flex items-start justify-between gap-2">
              <p className="break-all text-sm font-semibold text-zinc-900">{file.name}</p>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${BADGE[file.category]}`}>
                {file.category}
              </span>
            </div>
            <p className="text-xs text-zinc-500">
              {formatSize(file.size)} · {file.uploadedAt.toLocaleString("es-DO")}
            </p>
            <div className="flex gap-2 text-sm">
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-zinc-300 px-3 py-1.5 hover:bg-zinc-50"
              >
                Ver
              </a>
              <a
                href={`${url}?download=1`}
                className="rounded-lg border border-zinc-300 px-3 py-1.5 hover:bg-zinc-50"
              >
                Descargar
              </a>
              <form action={deleteFile} className="ml-auto">
                <input type="hidden" name="id" value={file.id} />
                <button
                  type="submit"
                  className="rounded-lg border border-red-200 px-3 py-1.5 text-red-700 hover:bg-red-50"
                >
                  Eliminar
                </button>
              </form>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
