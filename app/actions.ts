"use server";

import { revalidatePath } from "next/cache";
import { removeFile, saveFile, validateFile } from "@/lib/storage";

export type UploadState = { ok: boolean; message: string };

// Sube uno o varios archivos desde el formulario
export async function uploadFiles(_prev: UploadState, formData: FormData): Promise<UploadState> {
  const files = formData.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);

  if (files.length === 0) {
    return { ok: false, message: "Elige al menos un archivo." };
  }

  // Primero reviso todos; si uno falla no se guarda ninguno
  for (const file of files) {
    const error = validateFile(file);
    if (error) return { ok: false, message: error };
  }

  for (const file of files) {
    await saveFile(file);
  }

  revalidatePath("/");
  return { ok: true, message: `Se subieron ${files.length} archivo(s) correctamente.` };
}

// Elimina un archivo por su id
export async function deleteFile(formData: FormData): Promise<void> {
  const id = formData.get("id");
  if (typeof id === "string") {
    await removeFile(id);
  }
  revalidatePath("/");
}
