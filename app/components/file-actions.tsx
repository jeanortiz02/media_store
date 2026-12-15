import { deleteFile } from "@/app/actions";

const LINK_STYLE = "rounded-lg border border-zinc-300 px-3 py-1.5 hover:bg-zinc-50";

// Botones de la tarjeta: ver, descargar y eliminar
export function FileActions({ id, url }: { id: string; url: string }) {
  return (
    <div className="flex gap-2 text-sm">
      <a href={url} target="_blank" rel="noopener noreferrer" className={LINK_STYLE}>
        Ver
      </a>
      <a href={`${url}?download=1`} className={LINK_STYLE}>
        Descargar
      </a>
      <form action={deleteFile} className="ml-auto">
        <input type="hidden" name="id" value={id} />
        <button
          type="submit"
          className="rounded-lg border border-red-200 px-3 py-1.5 text-red-700 hover:bg-red-50"
        >
          Eliminar
        </button>
      </form>
    </div>
  );
}
