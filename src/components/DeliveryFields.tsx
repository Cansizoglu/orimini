"use client";

import { useCatalog } from "@/lib/catalog";
import { t } from "@/lib/site";
import type { Customer } from "@/lib/whatsapp";

const fields: { key: keyof Customer; label: string; auto: string; type?: string; rows?: number; placeholder?: string }[] = [
  { key: "name", label: "txt_cart_name", auto: "name" },
  { key: "address", label: "txt_cart_address", auto: "street-address", rows: 2, placeholder: "txt_cart_address_placeholder" },
  { key: "province", label: "txt_cart_province", auto: "address-level1" },
  { key: "district", label: "txt_cart_district", auto: "address-level2" },
  { key: "phone", label: "txt_cart_phone", auto: "tel", type: "tel", placeholder: "txt_cart_phone_placeholder" },
];

// Teslimat bilgileri: ad soyad, açık adres, il, ilçe, telefon.
export function DeliveryFields({ value, onChange }: { value: Customer; onChange: (v: Customer) => void }) {
  const { site } = useCatalog();
  return (
    <div className="delivery-fields">
      {fields.map((f) => {
        const props = {
          id: `teslimat-${f.key}`,
          autoComplete: f.auto,
          placeholder: f.placeholder ? t(site, f.placeholder) : undefined,
          value: value[f.key] ?? "",
          onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
            onChange({ ...value, [f.key]: e.target.value }),
        };
        return (
          <div key={f.key} className={`field field-${f.key}`}>
            <label htmlFor={props.id}>{t(site, f.label)}</label>
            {f.rows ? <textarea rows={f.rows} maxLength={300} {...props} /> : <input type={f.type ?? "text"} maxLength={80} {...props} />}
          </div>
        );
      })}
    </div>
  );
}
