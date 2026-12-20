"use client";

import { useState } from "react";
import { deleteFile } from "@/app/actions";

// Pide confirmación en la misma tarjeta antes de borrar
export function DeleteButton({ id }: { id: string }) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="rounded-lg px-3 py-1.5 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
      >
        Eliminar
      </button>
    );
  }

  return (
    <form action={deleteFile} className="flex items-center gap-1">
      <input type="hidden" name="id" value={id} />
      <span className="text-stone-500 dark:text-stone-400">¿Seguro?</span>
      <button
        type="submit"
        className="rounded-lg bg-red-600 px-3 py-1.5 font-medium text-white hover:bg-red-700"
      >
        Sí, eliminar
      </button>
      <button
        type="button"
        onClick={() => setConfirming(false)}
        className="rounded-lg px-3 py-1.5 text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
      >
        Cancelar
      </button>
    </form>
  );
}
