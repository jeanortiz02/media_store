import { FileActions } from "@/app/components/file-actions";
import { FilePreview } from "@/app/components/file-preview";
import type { MediaCategory, StoredFile } from "@/lib/files/types";
import { formatSize } from "@/lib/format";

const BADGE: Record<MediaCategory, string> = {
  Imagen: "bg-sky-100 text-sky-800",
  Video: "bg-purple-100 text-purple-800",
  Audio: "bg-amber-100 text-amber-800",
  Documento: "bg-emerald-100 text-emerald-800",
};

// Tarjeta con los datos de un archivo
export function FileCard({ file }: { file: StoredFile }) {
  const url = `/api/files/${encodeURIComponent(file.id)}`;

  return (
    <li className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
      <FilePreview category={file.category} url={url} name={file.name} />
      <div className="flex items-start justify-between gap-2">
        <p className="break-all text-sm font-semibold text-zinc-900">{file.name}</p>
        <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs ${BADGE[file.category]}`}>
          {file.category}
        </span>
      </div>
      <p className="text-xs text-zinc-500">
        {formatSize(file.size)} · {file.uploadedAt.toLocaleString("es-DO")}
      </p>
      <FileActions id={file.id} url={url} />
    </li>
  );
}
