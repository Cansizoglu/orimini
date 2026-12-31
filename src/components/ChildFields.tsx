"use client";

import { useCatalog } from "@/lib/catalog";
import { t } from "@/lib/site";
import { childKeys, type ChildInfo } from "@/lib/whatsapp";

// Çocuğun yaşı, boyu, kilosu (zorunlu) ve isteğe bağlı ölçüleri.
export function ChildFields({ value, onChange, error }: { value: ChildInfo; onChange: (v: ChildInfo) => void; error: boolean }) {
  const { site } = useCatalog();
  const field = (k: (typeof childKeys)[number], required: boolean) => (
    <div key={k} className="field">
      <label htmlFor={`cocuk-${k}`}>{t(site, `txt_child_${k}`)}</label>
      <input
        id={`cocuk-${k}`}
        type="text"
        inputMode={k === "age" ? "text" : "decimal"}
        maxLength={20}
        autoComplete="off"
        placeholder={required ? t(site, `txt_child_${k}_placeholder`) : undefined}
        aria-required={required}
        aria-invalid={required && error && !value[k]?.trim()}
        value={value[k] ?? ""}
        onChange={(e) => onChange({ ...value, [k]: e.target.value })}
      />
    </div>
  );
  return (
    <fieldset id="cocuk-bilgileri" className="size-picker child-fields">
      <legend>{t(site, "txt_child_title")}</legend>
      <p className="field-hint">{t(site, "txt_child_note")}</p>
      <div className="child-grid">{childKeys.slice(0, 3).map((k) => field(k, true))}</div>
      {error && (
        <p className="form-error" role="alert">
          {t(site, "txt_child_required")}
        </p>
      )}
      <p className="field-hint">{t(site, "txt_child_more")}</p>
      <div className="child-grid">{childKeys.slice(3).map((k) => field(k, false))}</div>
    </fieldset>
  );
}
