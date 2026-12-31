"use client";

import { useCatalog } from "@/lib/catalog";
import { t } from "@/lib/site";

// Kişiye özel ürünlerde iade olmadığını sipariş vermeden önce söyler.
export function NoReturnNotice() {
  const { site } = useCatalog();
  return (
    <p className="no-return">
      <strong>{t(site, "txt_no_return_title")}</strong>
      {t(site, "txt_no_return_text")}
    </p>
  );
}
