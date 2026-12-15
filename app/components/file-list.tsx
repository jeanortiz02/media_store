import { connection } from "next/server";
import { FileCard } from "@/app/components/file-card";
import { fileReader } from "@/lib/files";

export async function FileList() {
  // Los archivos cambian en cada visita, así que se lee el disco en cada petición
  await connection();
  const files = await fileReader.list();

  if (files.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-zinc-300 p-10 text-center text-zinc-500">
        Todavía no hay archivos. Sube el primero con el formulario de arriba.
      </p>
    );
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {files.map((file) => (
        <FileCard key={file.id} file={file} />
      ))}
    </ul>
  );
}
