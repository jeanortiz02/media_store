import { Suspense } from "react";
import { FileList } from "@/app/components/file-list";
import { UploadForm } from "@/app/components/upload-form";
import { ACCEPTED_EXTENSIONS } from "@/lib/files/file-types";

export default function Home() {
  return (
    <div className="flex flex-1 justify-center">
      <main className="flex w-full max-w-4xl flex-col gap-10 px-5 py-10 sm:py-14">
        <header>
          <h1 className="text-2xl font-semibold tracking-tight">MediaStore</h1>
          <p className="mt-1 text-stone-500 dark:text-stone-400">
            Guarda tus fotos, videos, audios y documentos en un solo lugar.
          </p>
        </header>

        <UploadForm accept={ACCEPTED_EXTENSIONS} />

        <section aria-labelledby="titulo-archivos" className="flex flex-col gap-4">
          <h2 id="titulo-archivos" className="text-lg font-semibold">
            Tus archivos
          </h2>
          <Suspense fallback={<p className="text-stone-500">Cargando archivos...</p>}>
            <FileList />
          </Suspense>
        </section>
      </main>
    </div>
  );
}
