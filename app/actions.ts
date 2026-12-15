"use server";

import { revalidatePath } from "next/cache";
import { fileRemover, uploadService } from "@/lib/files";
import type { UploadResult } from "@/lib/files/types";

// Sube uno o varios archivos desde el formulario
export async function uploadFiles(_prev: UploadResult, formData: FormData): Promise<UploadResult> {
  const files = formData.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  const result = await uploadService.upload(files);
  if (result.ok) revalidatePath("/");
  return result;
}

// Elimina un archivo por su id
export async function deleteFile(formData: FormData): Promise<void> {
  const id = formData.get("id");
  if (typeof id === "string") {
    await fileRemover.remove(id);
  }
  revalidatePath("/");
}
