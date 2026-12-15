import type { ComponentType } from "react";
import type { MediaCategory } from "@/lib/files/types";

type PreviewProps = { url: string; name: string };

function ImagePreview({ url, name }: PreviewProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt={name} className="h-40 w-full rounded-lg bg-zinc-100 object-cover" />
  );
}

function VideoPreview({ url }: PreviewProps) {
  return <video src={url} controls className="h-40 w-full rounded-lg bg-black" />;
}

function AudioPreview({ url }: PreviewProps) {
  return <audio src={url} controls className="w-full" />;
}

// Cada categoría tiene su vista previa. Los documentos no muestran ninguna.
const PREVIEWS: Record<MediaCategory, ComponentType<PreviewProps> | null> = {
  Imagen: ImagePreview,
  Video: VideoPreview,
  Audio: AudioPreview,
  Documento: null,
};

export function FilePreview({ category, ...props }: PreviewProps & { category: MediaCategory }) {
  const Preview = PREVIEWS[category];
  return Preview ? <Preview {...props} /> : null;
}
