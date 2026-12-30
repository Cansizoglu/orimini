"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import type { Category, Product, Site, Size } from "./types";

export type Rating = { count: number; average: number };

type CatalogData = {
  site: Site;
  categories: Category[];
  sizes: Size[];
  ratings: Record<string, Rating>;
  legalTitles: Record<string, string>;
};

type CatalogValue = CatalogData & {
  products: Product[];
  // Ürün listesi sayfayla gelmez; arama, sepet ve favoriler ihtiyaç duyunca loadProducts ile iner.
  loaded: boolean;
  loadProducts: () => void;
  getProduct: (slug: string) => Product | undefined;
};

const CatalogContext = createContext<CatalogValue | null>(null);

export function CatalogProvider({ children, ...data }: CatalogData & { children: React.ReactNode }) {
  const [products, setProducts] = useState<Product[] | null>(null);
  const request = useRef<Promise<void> | null>(null);

  const loadProducts = useCallback(() => {
    request.current ??= fetch("/api/katalog")
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<Product[]>;
      })
      .then(setProducts)
      .catch(() => {
        // Bağlantı hatasında bir sonraki istekte yeniden denenir.
        request.current = null;
      });
  }, []);

  const value = useMemo(() => {
    const list = products ?? [];
    const map = new Map(list.map((p) => [p.slug, p]));
    return {
      ...data,
      products: list,
      loaded: products !== null,
      loadProducts,
      getProduct: (slug: string) => map.get(slug),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products, loadProducts, data.site, data.categories, data.sizes, data.ratings, data.legalTitles]);
  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error("useCatalog must be used inside CatalogProvider");
  return ctx;
}

export function useSite() {
  return useCatalog().site;
}
