// Kurulum verisi: ürünler, kategoriler, anasayfa, sayfalar ve menüler src/data/katalog.json içindedir.
// - Supabase bağlı değilken site bu satırlarla çalışır (src/lib/content.ts).
// - scripts/generate-seed.ts bu satırlardan supabase/seed.sql üretir.
import { settingDefaults } from "@/lib/settings-schema";
import katalog from "./katalog.json";

export type Row = Record<string, unknown>;

const overrides = Object.fromEntries(katalog.site_settings.map((s) => [s.key, s.value]));

export const seed: Record<string, Row[]> = {
  site_settings: Object.entries({ ...settingDefaults, ...overrides }).map(([key, value]) => ({ key, value })),
  sizes: katalog.sizes,
  categories: katalog.categories,
  products: katalog.products,
  home_sections: katalog.home_sections,
  pages: katalog.pages,
  faqs: katalog.faqs,
  menu_items: katalog.menu_items,
  banners: katalog.banners,
  reviews: [],
};
