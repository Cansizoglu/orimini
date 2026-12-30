import type { Metadata } from "next";
import { getContent } from "./content";
import { fill } from "./site";
import type { Site } from "./types";

type MetaInput = {
  title: string;
  description?: string;
  path: string;
  images?: { url: string; alt: string }[];
  // Başlığın sonuna site adı eklenmesin (anasayfa)
  absolute?: boolean;
};

// Her sayfa kendi başlığı, açıklaması, asıl adresi ve paylaşım görseliyle yayınlanır.
export function buildMetadata(site: Site, { title, description, path, images, absolute }: MetaInput): Metadata {
  const pictures = images?.length ? images : [{ url: site.ogImage || "/opengraph-image.jpg", alt: site.name }];
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", locale: "tr_TR", siteName: site.name, title, description, url: path, images: pictures },
    twitter: { card: "summary_large_image", title, description, images: pictures.map((i) => i.url) },
  };
}

// Panelde girilen sayfa SEO başlık/açıklamasından metadata üretir.
export async function pageMetadata(slug: string, extra: Metadata = {}, path = `/${slug}`): Promise<Metadata> {
  const { site, pages } = await getContent();
  const page = pages.find((p) => p.slug === slug);
  if (!page) return extra;
  return {
    ...buildMetadata(site, {
      title: fill(page.seoTitle || page.title, site),
      description: fill(page.seoDescription || page.lead, site) || undefined,
      path,
      images: page.image ? [{ url: page.image, alt: page.imageAlt || page.title }] : undefined,
    }),
    ...extra,
  };
}
