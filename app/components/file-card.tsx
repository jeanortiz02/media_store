import { FileActions } from "@/app/components/file-actions";
import { FilePreview } from "@/app/components/file-preview";
import type { StoredFile } from "@/lib/files/types";
import { formatSize } from "@/lib/format";

const dateFormat = new Intl.DateTimeFormat("es-DO", { dateStyle: "medium", timeStyle: "short" });

// Tarjeta con los datos de un archivo
export function FileCard({ file }: { file: StoredFile }) {
  const url = `/api/files/${encodeURIComponent(file.id)}`;

  return (
    <li className="flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-3 dark:border-stone-800 dark:bg-stone-900">
      <FilePreview category={file.category} url={url} name={file.name} />
      <div className="px-1">
        <p className="break-all font-medium leading-snug">{file.name}</p>
        <p className="mt-0.5 text-sm text-stone-500 dark:text-stone-400">
          {file.category} · {formatSize(file.size)} · {dateFormat.format(file.uploadedAt)}
        </p>
      </div>
      <FileActions id={file.id} url={url} />
    </li>
  );
}
