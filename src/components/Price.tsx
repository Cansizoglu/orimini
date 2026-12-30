import { discountPercent, formatPrice } from "@/lib/site";
import type { Product } from "@/lib/types";

export function Price({ product, className = "price" }: { product: Product; className?: string }) {
  const discount = discountPercent(product);
  return (
    <p className={`${className}${discount ? " indirimli" : ""}`}>
      {discount > 0 && (
        <>
          <strong className="indirim">%{discount}</strong>
          <del>{formatPrice(product.oldPrice ?? 0)}</del>
        </>
      )}
      <span>{formatPrice(product.price)}</span>
    </p>
  );
}
