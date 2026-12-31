import { findCategory, fill, formatPrice, sizeLabel, t } from "./site";
import { extrasTotal, extraText, type PickedExtra } from "./extras";
import type { Category, Product, Site, Size } from "./types";

export const childKeys = ["age", "height", "weight", "chest", "arm", "leg"] as const;
// Çocuğun yaşı ve ölçüleri; ilk üçü siparişte zorunludur.
export type ChildInfo = Partial<Record<(typeof childKeys)[number], string>>;
export const childComplete = (c: ChildInfo) => childKeys.slice(0, 3).every((k) => c[k]?.trim());

export type OrderLine = {
  product: Product;
  size: string;
  quantity: number;
  child?: ChildInfo;
  personalization?: string;
  note?: string;
  extras?: PickedExtra[];
};

export type Customer = {
  name?: string;
  address?: string;
  province?: string;
  district?: string;
  phone?: string;
  note?: string;
};

const lineTotal = (l: OrderLine) => (l.product.price + extrasTotal(l.extras ?? [])) * l.quantity;

type Catalog = { categories: Category[]; sizes: Size[] };

export function whatsappUrl(site: Site, text: string) {
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

// Admin panelinde buton linki olarak "whatsapp" ya da "whatsapp:Mesaj" yazılabilir.
export function resolveLink(site: Site, link: string) {
  const value = link.trim();
  if (value === "whatsapp") return { href: whatsappUrl(site, questionMessage(site)), external: true };
  if (value.startsWith("whatsapp:")) return { href: whatsappUrl(site, fill(value.slice(9), site)), external: true };
  if (value.startsWith("tel:")) return { href: value, external: false };
  const external = /^https?:\/\//.test(value);
  return { href: value || "/", external };
}

// Müşterinin isim yazdırdığı ürün: kol manşetine ya da ek ürüne (askıya) isim.
export const isPersonalized = (l: Pick<OrderLine, "personalization" | "extras">) =>
  Boolean(l.personalization?.trim() || l.extras?.some((e) => ISIM.test(e.name)));
const ISIM = /isim|nakış/i;

function describeLine(site: Site, catalog: Catalog, line: OrderLine, index?: number) {
  const { product, size, quantity, child, personalization, note, extras = [] } = line;
  const prefix = index === undefined ? "" : `${index + 1}) `;
  const rows = [
    `${prefix}${t(site, "wa_lbl_product")}: ${product.name}`,
    `${t(site, "wa_lbl_code")}: ${product.code}`,
    `${t(site, "wa_lbl_category")}: ${findCategory(catalog.categories, product.category)?.name ?? product.category}`,
    `${t(site, "wa_lbl_size")}: ${sizeLabel(catalog.sizes, size)}`,
    `${t(site, "wa_lbl_qty")}: ${quantity}`,
  ];
  for (const k of childKeys) if (child?.[k]?.trim()) rows.push(`${t(site, `wa_lbl_child_${k}`)}: ${child[k].trim()}`);
  if (personalization?.trim()) rows.push(`${t(site, "wa_lbl_embroidery")}: ${personalization.trim()}`);
  if (extras.length)
    rows.push(`${t(site, "wa_lbl_extras")}: ${extras.map(extraText).join(", ")}`);
  if (note?.trim()) rows.push(`${t(site, "wa_lbl_note")}: ${note.trim()}`);
  if (isPersonalized(line)) rows.push(t(site, "wa_no_return"));
  rows.push(`${t(site, "wa_lbl_price")}: ${formatPrice(lineTotal(line))}`);
  rows.push(`${t(site, "wa_lbl_link")}: ${site.url}/urun/${product.slug}?beden=${size}`);
  return rows.join("\n");
}

function customerRows(site: Site, customer: Customer) {
  const rows: [string, string | undefined][] = [
    ["wa_lbl_name", customer.name],
    ["wa_lbl_address", customer.address],
    ["wa_lbl_province", customer.province],
    ["wa_lbl_district", customer.district],
    ["wa_lbl_phone", customer.phone],
    ["wa_lbl_order_note", customer.note],
  ];
  return rows.flatMap(([label, value]) => (value?.trim() ? [`${t(site, label)}: ${value.trim()}`] : []));
}

export function singleOrderMessage(site: Site, catalog: Catalog, line: OrderLine, customer: Customer = {}) {
  const rows = customerRows(site, customer);
  return [t(site, "wa_single_order"), "", describeLine(site, catalog, line), ...(rows.length ? ["", ...rows] : [])].join("\n");
}

export function cartOrderMessage(
  site: Site,
  catalog: Catalog,
  lines: OrderLine[],
  customer: Customer = {},
) {
  const total = lines.reduce((sum, l) => sum + lineTotal(l), 0);
  const parts = [
    t(site, "wa_cart_order"),
    "",
    ...lines.map((l, i) => describeLine(site, catalog, l, i) + "\n"),
    `${t(site, "wa_lbl_total")}: ${formatPrice(total)}`,
  ];
  parts.push(...customerRows(site, customer));
  return parts.join("\n");
}

export function questionMessage(site: Site, product?: Product) {
  return product
    ? t(site, "wa_product_question", { urun: product.name, kod: product.code })
    : t(site, "wa_question");
}
