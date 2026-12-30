import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/content";
import { pageMetadata } from "@/lib/seo";
import { fill, t } from "@/lib/site";
import { Breadcrumbs } from "./Breadcrumbs";
import { RichText } from "./RichText";

export function legalMetadata(slug: string): Promise<Metadata> {
  return pageMetadata(slug);
}

export async function LegalPage({ slug }: { slug: string }) {
  const { site, pages } = await getContent();
  const page = pages.find((p) => p.slug === slug);
  if (!page) notFound();
  return (
    <div className="container prose legal">
      <Breadcrumbs items={[{ name: page.title, href: `/${slug}` }]} />
      <h1>{fill(page.title, site)}</h1>
      <p className="field-hint">{t(site, "txt_last_updated")}: {site.legal.updatedAt}</p>
      <RichText html={page.content} site={site} />
    </div>
  );
}
