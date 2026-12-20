import { connection } from "next/server";
import { FileCard } from "@/app/components/file-card";
import { fileReader } from "@/lib/files";

export async function FileList() {
  // Los archivos cambian en cada visita, así que se lee el disco en cada petición
  await connection();
  const files = await fileReader.list();

  if (files.length === 0) {
    return (
      <p className="rounded-2xl bg-stone-100 p-10 text-center text-stone-500 dark:bg-stone-900 dark:text-stone-400">
        Aún no tienes archivos. Arrastra el primero arriba para empezar.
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
