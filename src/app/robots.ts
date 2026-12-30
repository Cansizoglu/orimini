import type { MetadataRoute } from "next";
import { getSite } from "@/lib/content";

// Sepet, favoriler ve arama sayfaları burada engellenmez: Google "noindex" etiketini
// görebilmek için sayfayı okuyabilmelidir. Yalnızca panel ve veri adresleri kapalıdır.
export default async function robots(): Promise<MetadataRoute.Robots> {
  const site = await getSite();
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/"] }],
    sitemap: `${site.url}/sitemap.xml`,
  };
}
