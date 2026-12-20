import { DeleteButton } from "@/app/components/delete-button";

const LINK_STYLE =
  "rounded-lg px-3 py-1.5 text-stone-700 hover:bg-stone-100 dark:text-stone-200 dark:hover:bg-stone-800";

// Acciones de la tarjeta: abrir, descargar y eliminar
export function FileActions({ id, url }: { id: string; url: string }) {
  return (
    <div className="-mx-1 flex flex-wrap items-center gap-1 text-sm">
      <a href={url} target="_blank" rel="noopener noreferrer" className={LINK_STYLE}>
        Abrir
      </a>
      <a href={`${url}?download=1`} className={LINK_STYLE}>
        Descargar
      </a>
      <div className="ml-auto">
        <DeleteButton id={id} />
      </div>
    </div>
  );
}
