import { getContent } from "@/lib/content";
import { ageGroup } from "@/lib/product-schema";
import { absoluteUrl, discountPercent, findCategory, stripHtml } from "@/lib/site";

export const dynamic = "force-static";
export const revalidate = 3600;

const xml = (v: string) =>
  v.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Google Merchant Center ve Instagram/Facebook kataloğu için ürün listesi. Her beden ayrı satırdır.
export async function GET() {
  const { site, products, categories, sizes } = await getContent();
  const items = products.flatMap((p) => {
    const link = `${site.url}/urun/${p.slug}`;
    const sale = discountPercent(p) > 0;
    const pictures = p.images.map((i) => absoluteUrl(site, i.src));
    return sizes
      .filter((s) => p.sizes.includes(s.id))
      .map((s) => {
        const fields: [string, string | undefined][] = [
          ["id", `${p.code}-${s.id}`],
          ["item_group_id", p.code],
          ["title", `${p.name}, ${s.label}`.slice(0, 150)],
          ["description", (stripHtml(p.description) || p.shortDescription).slice(0, 5000)],
          ["link", `${link}?beden=${s.id}`],
          ["image_link", pictures[0]],
          ...pictures.slice(1, 11).map((u): [string, string] => ["additional_image_link", u]),
          ["availability", "in_stock"],
          ["condition", "new"],
          ["price", `${sale ? p.oldPrice : p.price}.00 TRY`],
          ["sale_price", sale ? `${p.price}.00 TRY` : undefined],
          ["brand", site.name],
          ["identifier_exists", "no"],
          ["google_product_category", "182"],
          ["product_type", findCategory(categories, p.category)?.name],
          ["color", p.color.split("/").map((c) => c.trim()).filter(Boolean).slice(0, 3).join("/")],
          ["size", s.label],
          ["age_group", ageGroup(s.id)],
          ["gender", "unisex"],
        ];
        return `<item>${fields
          .filter((f) => f[1])
          .map(([k, v]) => `<g:${k}>${xml(v as string)}</g:${k}>`)
          .join("")}</item>`;
      });
  });
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0"><channel><title>${xml(site.name)}</title><link>${xml(site.url)}</link><description>${xml(site.description)}</description>\n${items.join("\n")}\n</channel></rss>`;
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
