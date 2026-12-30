"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { responsiveSet } from "@/lib/images";

// Görsel yüklenemezse logolu pastel bir yer tutucu gösterir.
// Sitedeki hazır ürün fotoğraflarının küçük boyu da vardır; tarayıcı ekrana uygun olanı indirir.
export function SafeImage({ priority, ...props }: ImageProps) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    return (
      <span className="image-fallback" role="img" aria-label={props.alt}>
        <Image src="/images/orimini-logo-yuvarlak.webp" alt="" width={140} height={140} />
      </span>
    );
  }
  const srcSet = typeof props.src === "string" ? responsiveSet(props.src) : undefined;
  if (srcSet) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={props.src as string}
        srcSet={srcSet}
        sizes={props.sizes}
        alt={props.alt}
        className="img-fill"
        decoding="async"
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        onError={() => setFailed(true)}
      />
    );
  }
  return (
    <Image
      {...props}
      alt={props.alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      onError={() => setFailed(true)}
    />
  );
}
