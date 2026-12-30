import type { Rating } from "./catalog";
import { absoluteUrl, discountPercent, stripHtml } from "./site";
import type { Category, Product, Review, Site, Size } from "./types";

type Input = {
  site: Site;
  sizes: Size[];
  product: Product;
  category?: Category;
  reviews: Review[];
  rating: Rating;
};

const s = (name: string) => `https://schema.org/${name}`;

// Google'ın yaş grupları: beden adresinden (0-3-ay, 5-yas) çıkarılır.
export function ageGroup(sizeId: string) {
  const m = /^(\d+)(?:-(\d+))?-(ay|yas)$/.exec(sizeId);
  if (!m) return "kids";
  const months = Number(m[2] ?? m[1]) * (m[3] === "ay" ? 1 : 12);
  if (months <= 3) return "newborn";
  if (months <= 12) return "infant";
  return months <= 60 ? "toddler" : "kids";
}

// Ürün sayfasının yapısal verisi. Birden çok beden varsa her beden kendi adresiyle varyant olur.
export function productJsonLd({ site, sizes, product, category, reviews, rating }: Input) {
  const url = `${site.url}/urun/${product.slug}`;
  const images = product.images.map((i) => absoluteUrl(site, i.src));
  const description = [product.shortDescription, stripHtml(product.description)].join(" ").trim();
  const shippingFee = Number(site.raw.shipping_fee);
  const hasFee = Boolean(site.raw.shipping_fee?.trim()) && shippingFee >= 0;

  const offer = (offerUrl: string) => ({
    "@type": "Offer",
    url: offerUrl,
    priceCurrency: "TRY",
    price: product.price,
    ...(discountPercent(product) > 0
      ? {
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            priceType: s("StrikethroughPrice"),
            price: product.oldPrice,
            priceCurrency: "TRY",
          },
        }
      : {}),
    availability: s("InStock"),
    itemCondition: s("NewCondition"),
    seller: { "@id": `${site.url}/#store` },
    // Kargo ücreti panelde yazılıysa Google'a bildirilir, yazılı değilse tahmin yürütülmez.
    ...(hasFee
      ? {
          shippingDetails: {
            "@type": "OfferShippingDetails",
            shippingRate: {
              "@type": "MonetaryAmount",
              value: product.price >= site.freeShippingLimit ? 0 : shippingFee,
              currency: "TRY",
            },
            shippingDestination: { "@type": "DefinedRegion", addressCountry: "TR" },
          },
        }
      : {}),
  });

  const shared = {
    description,
    brand: { "@type": "Brand", name: site.name },
    ...(category ? { category: category.name } : {}),
    ...(product.color ? { color: product.color } : {}),
    ...(product.fabric ? { material: product.fabric } : {}),
  };
  const social =
    rating.count > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: rating.average,
            reviewCount: rating.count,
            bestRating: 5,
            worstRating: 1,
          },
          review: reviews.slice(0, 10).map((r) => ({
            "@type": "Review",
            author: { "@type": "Person", name: r.author },
            datePublished: r.date,
            reviewBody: r.comment,
            reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5, worstRating: 1 },
          })),
        }
      : {};

  const available = sizes.filter((x) => product.sizes.includes(x.id));
  if (available.length < 2) {
    return {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.name,
      url,
      sku: product.code,
      image: images,
      ...shared,
      ...(available[0] ? { size: available[0].label } : {}),
      ...social,
      offers: offer(url),
    };
  }
  return {
    "@context": "https://schema.org",
    "@type": "ProductGroup",
    name: product.name,
    url,
    productGroupID: product.code,
    variesBy: [s("size")],
    image: images,
    ...shared,
    ...social,
    hasVariant: available.map((x) => ({
      "@type": "Product",
      name: `${product.name}, ${x.label}`,
      sku: `${product.code}-${x.id}`,
      size: x.label,
      image: images[0],
      ...(product.color ? { color: product.color } : {}),
      description: product.shortDescription || description,
      offers: offer(`${url}?beden=${x.id}`),
    })),
  };
}
