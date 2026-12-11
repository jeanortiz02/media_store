"use client";

import { useActionState, useRef } from "react";
import { uploadFiles, type UploadState } from "@/app/actions";

const initialState: UploadState = { ok: false, message: "" };

export function UploadForm() {
  const formRef = useRef<HTMLFormElement>(null);

  // Después de subir, limpio el formulario
  const [state, action, pending] = useActionState(async (prev: UploadState, data: FormData) => {
    const result = await uploadFiles(prev, data);
    if (result.ok) formRef.current?.reset();
    return result;
  }, initialState);

  return (
    <form
      ref={formRef}
      action={action}
      className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-5 shadow-sm"
    >
      <label htmlFor="files" className="text-sm font-medium text-zinc-700">
        Selecciona archivos (imágenes, video, audio, PDF o TXT, máximo 10 MB cada uno)
      </label>
      <input
        id="files"
        name="files"
        type="file"
        multiple
        accept=".jpg,.jpeg,.png,.gif,.webp,.mp4,.webm,.mp3,.wav,.pdf,.txt"
        className="block w-full cursor-pointer rounded-lg border border-zinc-300 text-sm file:mr-4 file:cursor-pointer file:border-0 file:bg-indigo-600 file:px-4 file:py-2 file:text-white hover:file:bg-indigo-700"
      />
      <div className="flex items-center gap-4">
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
        >
          {pending ? "Subiendo..." : "Subir archivos"}
        </button>
        {state.message && (
          <p role="status" className={`text-sm ${state.ok ? "text-emerald-700" : "text-red-600"}`}>
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}
