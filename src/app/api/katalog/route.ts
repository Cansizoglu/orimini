import { NextResponse } from "next/server";
import { cardProduct, getContent } from "@/lib/content";

export const dynamic = "force-static";
export const revalidate = 3600;

// Arama, sepet ve favorilerin kullandığı hafif ürün listesi.
export async function GET() {
  const { products } = await getContent();
  return NextResponse.json(products.map((p) => ({ ...cardProduct(p), setContents: p.setContents })));
}
