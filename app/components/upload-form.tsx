"use client";

import { useActionState, useRef, useState } from "react";
import { uploadFiles } from "@/app/actions";
import type { UploadResult } from "@/lib/files/types";
import { formatSize } from "@/lib/format";

const initialState: UploadResult = { ok: false, message: "" };

export function UploadForm({ accept }: { accept: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);

  const [state, action, pending] = useActionState(async (prev: UploadResult, data: FormData) => {
    const result = await uploadFiles(prev, data);
    if (result.ok) {
      if (inputRef.current) inputRef.current.value = "";
      setSelected([]);
    }
    return result;
  }, initialState);

  // Sincroniza la lista visible con lo que hay en el input
  function syncSelected() {
    setSelected(Array.from(inputRef.current?.files ?? []));
  }

  function onDrop(e: React.DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setDragging(false);
    if (inputRef.current && e.dataTransfer.files.length > 0) {
      inputRef.current.files = e.dataTransfer.files;
      syncSelected();
    }
  }

  return (
    <form action={action} className="flex flex-col gap-4">
      <label
        htmlFor="files"
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors focus-within:ring-2 focus-within:ring-indigo-500 ${
          dragging
            ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40"
            : "border-stone-300 bg-white hover:border-indigo-400 dark:border-stone-700 dark:bg-stone-900"
        }`}
      >
        <span className="text-3xl" aria-hidden>
          ⬆️
        </span>
        <span className="font-medium">Arrastra tus archivos aquí o haz clic para elegirlos</span>
        <span className="text-sm text-stone-500 dark:text-stone-400">
          Imágenes, video, audio, PDF o TXT · hasta 10 MB cada uno
        </span>
        <input
          ref={inputRef}
          id="files"
          name="files"
          type="file"
          multiple
          accept={accept}
          onChange={syncSelected}
          className="sr-only"
        />
      </label>

      {selected.length > 0 && (
        <ul className="flex flex-col gap-1 text-sm text-stone-600 dark:text-stone-300">
          {selected.map((f, i) => (
            <li key={`${f.name}-${i}`} className="flex justify-between gap-4">
              <span className="truncate">{f.name}</span>
              <span className="shrink-0 text-stone-400">{formatSize(f.size)}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={pending || selected.length === 0}
          className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {pending
            ? "Subiendo..."
            : selected.length > 1
              ? `Subir ${selected.length} archivos`
              : "Subir archivo"}
        </button>
        {state.message && (
          <p
            role="status"
            className={`text-sm ${state.ok ? "text-emerald-600" : "text-red-600 dark:text-red-400"}`}
          >
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}
