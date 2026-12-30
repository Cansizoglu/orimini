import { formatPrice, splitLine } from "./site";
import type { Product, Site } from "./types";

// "Siparişinize ek" ürünleri. Ayarda her satır: Ad | fiyat | görsel | gösterilmeyeceği kategoriler (virgülle) | müşteriye sorulacak yazı
export type Extra = { name: string; price: number; image: string; hiddenIn: string[]; question: string };
// answer: müşterinin yazdığı cevap (ör. askıya işlenecek isim)
export type PickedExtra = Extra & { answer?: string };

export function parseExtras(text: string | undefined): Extra[] {
  return (text ?? "")
    .split("\n")
    .map((line) => {
      const [name = "", price = "", image = "", hidden = "", question = ""] = splitLine(line);
      return {
        name,
        price: Number(price.replace(",", ".")) || 0,
        image,
        hiddenIn: hidden.split(",").map((s) => s.trim()).filter(Boolean),
        question,
      };
    })
    .filter((e) => e.name);
}

export function formatExtras(list: Extra[]) {
  const clean = (s: string) => s.replace(/[|\n]/g, " ").trim();
  return list
    .map((e) => [clean(e.name), e.price, clean(e.image), e.hiddenIn.join(", "), clean(e.question)].join(" | ").replace(/[ |]+$/, ""))
    .join("\n");
}

export function extrasFor(site: Site, product: Product) {
  return parseExtras(site.raw.order_extras).filter((e) => !e.hiddenIn.includes(product.category));
}

// Seçilen adları güncel fiyatlarıyla eşler; panelden kaldırılan ek ürün sepetten de düşer.
export function pickExtras(site: Site, product: Product, names: string[] = [], answers: Record<string, string> = {}): PickedExtra[] {
  return extrasFor(site, product)
    .filter((e) => names.includes(e.name))
    .map((e) => (e.question ? { ...e, answer: answers[e.name]?.trim() } : e));
}

export const extraText = (e: PickedExtra) => `${e.name}${e.answer ? `: ${e.answer}` : ""} (${formatPrice(e.price)})`;

export const extrasTotal = (list: Extra[]) => list.reduce((sum, e) => sum + e.price, 0);
