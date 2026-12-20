import type { ComponentType } from "react";
import type { MediaCategory } from "@/lib/files/types";

type PreviewProps = { url: string; name: string };

const BOX = "h-44 w-full rounded-xl";

function ImagePreview({ url, name }: PreviewProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={name}
      loading="lazy"
      className={`${BOX} bg-stone-100 object-cover dark:bg-stone-800`}
    />
  );
}

function VideoPreview({ url }: PreviewProps) {
  return <video src={url} controls preload="metadata" className={`${BOX} bg-black`} />;
}

// Audio y documentos no tienen imagen: muestran un icono grande
function IconBox({ icon, children }: { icon: string; children?: React.ReactNode }) {
  return (
    <div
      className={`${BOX} flex flex-col items-center justify-center gap-2 bg-stone-100 px-4 dark:bg-stone-800`}
    >
      <span className="text-4xl" aria-hidden>
        {icon}
      </span>
      {children}
    </div>
  );
}

function AudioPreview({ url }: PreviewProps) {
  return (
    <IconBox icon="🎵">
      <audio src={url} controls preload="none" className="w-full" />
    </IconBox>
  );
}

function DocumentPreview() {
  return <IconBox icon="📄" />;
}

const PREVIEWS: Record<MediaCategory, ComponentType<PreviewProps>> = {
  Imagen: ImagePreview,
  Video: VideoPreview,
  Audio: AudioPreview,
  Documento: DocumentPreview,
};

export function FilePreview({ category, ...props }: PreviewProps & { category: MediaCategory }) {
  const Preview = PREVIEWS[category];
  return <Preview {...props} />;
}
