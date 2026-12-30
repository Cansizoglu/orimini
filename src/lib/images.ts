const READY = "/images/urunler/ady/";

// Hazır ürün fotoğrafının 480 piksellik boyu "k", 828 piksellik boyu "o" klasöründedir.
export function responsiveSet(src: string) {
  if (!src.startsWith(READY)) return undefined;
  const name = src.slice(READY.length);
  return `${READY}k/${name} 480w, ${READY}o/${name} 828w, ${src} 1000w`;
}
