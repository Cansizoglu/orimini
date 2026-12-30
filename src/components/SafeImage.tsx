"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

// Uzak (Unsplash) görsel yüklenemezse logolu pastel bir yer tutucu gösterir.
export function SafeImage(props: ImageProps) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span className="image-fallback" role="img" aria-label={props.alt}>
        <Image src="/images/orimini-logo-yazi.webp" alt="" width={140} height={43} />
      </span>
    );
  }
  // Ürün fotoğrafları zaten küçük webp olarak hazırlandı; yeniden işlenmeden sunulur.
  const ready = typeof props.src === "string" && props.src.startsWith("/images/urunler/ady/");
  return <Image unoptimized={ready} {...props} alt={props.alt} onError={() => setFailed(true)} />;
}
