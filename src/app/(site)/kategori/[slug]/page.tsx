import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { JsonLd } from "@/components/JsonLd";
import { ProductListing } from "@/components/ProductListing";
import { cardProduct, getContent } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const { categories } = await getContent();
  return categories.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { site, categories, products } = await getContent();
  const category = categories.find((c) => c.slug === slug);
  if (!category) return {};
  return {
    ...buildMetadata(site, {
      title: category.seoTitle,
      description: category.seoDescription,
      path: `/kategori/${category.slug}`,
      images: category.image ? [{ url: category.image, alt: category.name }] : undefined,
    }),
    // Boş kategori arama sonuçlarında çıkmasın.
    ...(products.some((p) => p.category === slug) ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const { site, categories, products } = await getContent();
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();
  const items = products.filter((p) => p.category === category.slug);

  return (
    <div className="container">
      <Breadcrumbs items={[{ name: category.name, href: `/kategori/${category.slug}` }]} />
      <header className="page-hero">
        <h1>{category.name}</h1>
        <p className="lead">{category.description}</p>
        <ul className="category-chips" aria-label="Diğer kategoriler">
          {categories.map((c) => (
            <li key={c.slug}>
              <Link href={`/kategori/${c.slug}`} aria-current={c.slug === category.slug ? "page" : undefined}>
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </header>

      <ProductListing products={items.map(cardProduct)} />

      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: category.name,
          description: category.seoDescription,
          url: `${site.url}/kategori/${category.slug}`,
          mainEntity: {
            "@type": "ItemList",
            itemListElement: items.map((p, i) => ({
              "@type": "ListItem",
              position: i + 1,
              url: `${site.url}/urun/${p.slug}`,
              name: p.name,
            })),
          },
        }}
      />
    </div>
  );
}
