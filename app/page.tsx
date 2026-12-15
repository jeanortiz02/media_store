import { Suspense } from "react";
import { FileList } from "@/app/components/file-list";
import { UploadForm } from "@/app/components/upload-form";
import { ACCEPTED_EXTENSIONS } from "@/lib/files/file-types";

export default function Home() {
  return (
    <div className="flex flex-1 justify-center bg-zinc-50 font-sans text-zinc-900">
      <main className="flex w-full max-w-4xl flex-col gap-8 px-6 py-12">
        <header>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900">MediaStore</h1>
          <p className="mt-1 text-zinc-600">
            Gestión de archivos: sube, visualiza, descarga y elimina tus archivos multimedia.
          </p>
        </header>

        <UploadForm accept={ACCEPTED_EXTENSIONS} />

        <section aria-labelledby="titulo-archivos" className="flex flex-col gap-4">
          <h2 id="titulo-archivos" className="text-xl font-semibold text-zinc-900">
            Mis archivos
          </h2>
          <Suspense fallback={<p className="text-zinc-500">Cargando archivos...</p>}>
            <FileList />
          </Suspense>
        </section>
      </main>
    </div>
  );
}
