import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";
import { absoluteUrl } from "@/lib/site";

const noIndex = new Set(["anasayfa", "sepet", "favoriler"]);

// lastModified yalnızca gerçek güncelleme tarihi biliniyorsa yazılır.
const changed = (date?: string) => (date ? { lastModified: new Date(date) } : {});
const latest = (dates: (string | undefined)[]) => dates.filter(Boolean).sort().at(-1);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { site, pages, categories, products } = await getContent();
  const newest = latest(products.map((p) => p.updatedAt));
  return [
    { url: site.url, ...changed(newest) },
    { url: `${site.url}/urunler`, ...changed(newest) },
    ...categories
      .filter((c) => products.some((p) => p.category === c.slug))
      .map((c) => ({
        url: `${site.url}/kategori/${c.slug}`,
        ...changed(latest([c.updatedAt, ...products.filter((p) => p.category === c.slug).map((p) => p.updatedAt)])),
      })),
    ...products.map((p) => ({
      url: `${site.url}/urun/${p.slug}`,
      ...changed(p.updatedAt),
      images: p.images.map((i) => absoluteUrl(site, i.src)),
    })),
    ...pages
      .filter((p) => !noIndex.has(p.slug) && p.slug !== "urunler")
      .map((p) => ({ url: `${site.url}${p.system ? "" : "/sayfa"}/${p.slug}`, ...changed(p.updatedAt) })),
  ];
}
