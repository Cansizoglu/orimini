"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useCatalog } from "./catalog";
import { extrasTotal, pickExtras, type PickedExtra } from "./extras";
import type { Product } from "./types";
import { childKeys, type ChildInfo } from "./whatsapp";

export type CartItem = {
  id: string;
  slug: string;
  size: string;
  quantity: number;
  child?: ChildInfo;
  personalization?: string;
  // Seçilen ek ürünlerin adları
  extras?: string[];
  // Ek ürün adı -> müşterinin yazdığı (ör. askıya işlenecek isim)
  extraAnswers?: Record<string, string>;
};

// unitPrice: ürün ve seçilen ek ürünler, tek adet
export type CartLine = Omit<CartItem, "extras"> & { product: Product; extras: PickedExtra[]; unitPrice: number };

type CartContextValue = {
  items: CartItem[];
  lines: CartLine[];
  count: number;
  total: number;
  ready: boolean;
  add: (item: Omit<CartItem, "id">) => void;
  update: (id: string, quantity: number) => void;
  remove: (id: string) => void;
  clear: () => void;
};

const STORAGE_KEY = "orimini-sepet";
const CartContext = createContext<CartContextValue | null>(null);

function readStorage(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as CartItem[]) : [];
    return Array.isArray(parsed) ? parsed.filter((i) => i?.slug && i.quantity > 0) : [];
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [restored, setRestored] = useState(false);
  const { site, getProduct, loaded, loadProducts } = useCatalog();
  // Sepette ürün varsa ad ve fiyatları için ürün listesi beklenir.
  const ready = restored && (items.length === 0 || loaded);

  useEffect(() => {
    // Sepet yalnızca tarayıcıda tutulur; sunucu render'ında boş başlar.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setItems(readStorage());
    setRestored(true);
  }, []);

  useEffect(() => {
    if (items.length > 0) loadProducts();
  }, [items, loadProducts]);

  useEffect(() => {
    if (!restored) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Gizli sekme vb. durumlarda sepet sadece bu oturumda kalır.
    }
  }, [items, restored]);

  const add = useCallback((item: Omit<CartItem, "id">) => {
    setItems((prev) => {
      const extras = item.extras?.length ? `|${item.extras.map((n) => `${n}:${item.extraAnswers?.[n] ?? ""}`).join("+")}` : "";
      const key = `${item.slug}|${item.size}|${item.personalization?.trim() ?? ""}${extras}|${childKeys.map((k) => item.child?.[k]?.trim() ?? "").join("/")}`;
      const existing = prev.find((i) => i.id === key);
      if (existing) {
        return prev.map((i) => (i.id === key ? { ...i, quantity: i.quantity + item.quantity } : i));
      }
      return [...prev, { ...item, id: key }];
    });
  }, []);

  const update = useCallback((id: string, quantity: number) => {
    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, quantity: Math.max(1, Math.min(20, quantity)) } : i)),
    );
  }, []);

  const remove = useCallback((id: string) => {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(() => {
    const lines = items.flatMap((i) => {
      const product = getProduct(i.slug);
      if (!product) return [];
      const extras = pickExtras(site, product, i.extras, i.extraAnswers);
      return [{ ...i, product, extras, unitPrice: product.price + extrasTotal(extras) }];
    });
    return {
      items,
      lines,
      count: lines.reduce((s, l) => s + l.quantity, 0),
      total: lines.reduce((s, l) => s + l.quantity * l.unitPrice, 0),
      ready,
      add,
      update,
      remove,
      clear,
    };
  }, [items, ready, add, update, remove, clear, getProduct, site]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}
