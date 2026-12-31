"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { useCatalog } from "@/lib/catalog";
import { extrasFor, extrasTotal, pickExtras } from "@/lib/extras";
import { formatPrice, t } from "@/lib/site";
import type { Product } from "@/lib/types";
import { childComplete, questionMessage, singleOrderMessage, whatsappUrl, type ChildInfo, type Customer } from "@/lib/whatsapp";
import { ChildFields } from "./ChildFields";
import { DeliveryFields } from "./DeliveryFields";
import { BagIcon, WhatsAppIcon } from "./icons";
import { NoReturnNotice } from "./NoReturnNotice";
import { OrderConsent } from "./OrderConsent";

export function ProductOrderPanel({ product }: { product: Product }) {
  const { site, categories, sizes } = useCatalog();
  const searchParams = useSearchParams();
  const initialSize = searchParams.get("beden");
  const [size, setSize] = useState<string | null>(
    initialSize && product.sizes.includes(initialSize) ? initialSize : null,
  );
  const [quantity, setQuantity] = useState(1);
  const [personalization, setPersonalization] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const [consent, setConsent] = useState(false);
  const [consentError, setConsentError] = useState(false);
  const [customer, setCustomer] = useState<Customer>({});
  const [chosen, setChosen] = useState<string[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [answerError, setAnswerError] = useState(false);
  const [child, setChild] = useState<ChildInfo>({});
  const [childError, setChildError] = useState(false);
  const { add } = useCart();
  const extras = extrasFor(site, product);
  const picked = pickExtras(site, product, chosen, answers);
  const missing = picked.find((e) => e.question && !e.answer);

  const selectSize = (id: string) => {
    setSize(id);
    setError(null);
    // Seçilen bedeni adres çubuğuna yaz, link paylaşılınca aynı beden açılsın.
    const url = new URL(window.location.href);
    url.searchParams.set("beden", id);
    window.history.replaceState(null, "", url);
  };

  const checkForm = () => {
    if (!size) {
      setError(t(site, "txt_size_required"));
      document.getElementById("beden-secimi")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    }
    if (!childComplete(child)) {
      setChildError(true);
      document.getElementById("cocuk-bilgileri")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    }
    if (missing) {
      setAnswerError(true);
      document.getElementById("ek-urunler")?.scrollIntoView({ behavior: "smooth", block: "center" });
      return false;
    }
    return true;
  };

  const orderHref = size && consent && !missing && childComplete(child)
    ? whatsappUrl(site, singleOrderMessage(site, { categories, sizes }, { product, size, quantity, child, personalization, note, extras: picked }, customer))
    : undefined;

  return (
    <div className="order-panel">
      <fieldset id="beden-secimi" className="size-picker" aria-describedby={error ? "beden-hata" : undefined}>
        <legend>
          {t(site, "txt_size_label")} <Link href="/beden-rehberi">{t(site, "txt_size_guide_link")}</Link>
        </legend>
        <div className="size-options">
          {sizes.map((s) => {
            const available = product.sizes.includes(s.id);
            return (
              <label key={s.id} className={`size-option${available ? "" : " is-disabled"}`}>
                <input
                  type="radio"
                  name="beden"
                  value={s.id}
                  checked={size === s.id}
                  disabled={!available}
                  onChange={() => selectSize(s.id)}
                />
                <span>{s.label}</span>
              </label>
            );
          })}
        </div>
        {error && (
          <p id="beden-hata" className="form-error" role="alert">
            {error}
          </p>
        )}
      </fieldset>

      <ChildFields value={child} onChange={setChild} error={childError && !childComplete(child)} />

      {extras.length > 0 && (
        <fieldset id="ek-urunler" className="size-picker">
          <legend>{t(site, "txt_extras_title")}</legend>
          <div className="extras-grid">
            {extras.map((e) => (
              <label key={e.name} className="extra-option">
                <input
                  type="checkbox"
                  checked={chosen.includes(e.name)}
                  onChange={(ev) =>
                    setChosen((prev) => (ev.target.checked ? [...prev, e.name] : prev.filter((n) => n !== e.name)))
                  }
                />
                <span className="extra-card">
                  {e.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={e.image} alt="" width={96} height={96} loading="lazy" decoding="async" />
                  )}
                  <span className="extra-name">{e.name}</span>
                  <span className="extra-price">+ {formatPrice(e.price)}</span>
                </span>
              </label>
            ))}
          </div>
          {picked.filter((e) => e.question).map((e, i) => (
            <div key={e.name} className="field extra-question">
              <label htmlFor={`ek-${i}`}>{e.question}</label>
              <input
                id={`ek-${i}`}
                type="text"
                maxLength={60}
                aria-invalid={answerError && !e.answer}
                value={answers[e.name] ?? ""}
                onChange={(ev) => setAnswers((prev) => ({ ...prev, [e.name]: ev.target.value }))}
              />
              {answerError && !e.answer && <p className="form-error" role="alert">{t(site, "txt_extras_required")}</p>}
            </div>
          ))}
          <p className="field-hint">{t(site, "txt_extras_note")}</p>
        </fieldset>
      )}

      {product.personalization && (
        <div className="field">
          <label htmlFor="nakis">{product.personalization.label}</label>
          <input
            id="nakis"
            type="text"
            maxLength={60}
            placeholder={product.personalization.placeholder}
            value={personalization}
            onChange={(e) => setPersonalization(e.target.value)}
          />
          <p className="field-hint">{product.personalization.note}</p>
        </div>
      )}

      <div className="field">
        <label htmlFor="not">{t(site, "txt_order_note_label")}</label>
        <textarea
          id="not"
          rows={2}
          maxLength={300}
          placeholder={site.raw.order_note_placeholder}
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>

      {picked.length > 0 && (
        <p className="order-total" role="status">
          <span>{t(site, "txt_order_total")}</span>
          <strong>{formatPrice((product.price + extrasTotal(picked)) * quantity)}</strong>
        </p>
      )}

      <div className="order-row">
        <div className="qty" aria-label="Adet">
          <button type="button" aria-label="Adedi azalt" onClick={() => setQuantity((q) => Math.max(1, q - 1))}>
            −
          </button>
          <span aria-live="polite">{quantity}</span>
          <button type="button" aria-label="Adedi artır" onClick={() => setQuantity((q) => Math.min(20, q + 1))}>
            +
          </button>
        </div>
        <button
          type="button"
          className="btn btn-outline"
          onClick={() => {
            if (!checkForm() || !size) return;
            add({ slug: product.slug, size, quantity, child, personalization, extras: picked.map((e) => e.name), extraAnswers: answers });
            setAdded(true);
          }}
        >
          <BagIcon size={20} /> {t(site, "txt_add_to_cart")}
        </button>
      </div>

      <details className="delivery-box">
        <summary>{t(site, "txt_delivery_title")}</summary>
        <DeliveryFields value={customer} onChange={setCustomer} />
      </details>

      {product.personalization && <NoReturnNotice />}

      <OrderConsent
        checked={consent}
        error={consentError && !consent}
        onChange={(v) => {
          setConsent(v);
          if (v) setConsentError(false);
        }}
      />

      <a
        className="btn btn-whatsapp btn-block btn-large"
        href={orderHref ?? "#beden-secimi"}
        target={orderHref ? "_blank" : undefined}
        rel="noopener noreferrer"
        onClick={(e) => {
          if (!orderHref) {
            e.preventDefault();
            if (!checkForm()) return;
            if (!consent) setConsentError(true);
          }
        }}
      >
        <WhatsAppIcon size={22} /> {t(site, "txt_order_whatsapp")}
      </a>

      {added && (
        <p className="form-success" role="status">
          {t(site, "txt_added_to_cart")} <Link href="/sepet">{t(site, "txt_go_to_cart")}</Link> {t(site, "txt_added_to_cart_suffix")}
        </p>
      )}

      <a
        className="text-link ask-link"
        href={whatsappUrl(site, questionMessage(site, product))}
        target="_blank"
        rel="noopener noreferrer"
      >
        {t(site, "txt_ask_product")}
      </a>
    </div>
  );
}
