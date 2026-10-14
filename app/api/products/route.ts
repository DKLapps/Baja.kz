import { NextResponse } from "next/server";
import { getProducts } from "@/server/queries/products";

function parseSlugs(param: string | null): string[] {
  if (!param) return [];
  return param.split(",").map((s) => s.trim()).filter(Boolean);
}

function arrOrUndef(arr: string[]): string[] | undefined {
  return arr.length ? arr : undefined;
}

export async function GET(request: Request) {
  const sp = new URL(request.url).searchParams;
  const page = Math.max(1, Number(sp.get("page")) || 1);

  const result = await getProducts({
    modelSlugs: arrOrUndef(parseSlugs(sp.get("model"))),
    categorySlugs: arrOrUndef(parseSlugs(sp.get("category"))),
    productBrandSlugs: arrOrUndef(parseSlugs(sp.get("brand"))),
    subcategorySlugs: arrOrUndef(parseSlugs(sp.get("subcategory"))),
    search: sp.get("search") || undefined,
    page,
  });

  // Decimal price isn't JSON/Client-Component safe — send a plain number
  const products = result.products.map((p) => ({
    ...p,
    price: p.price != null ? Number(p.price) : null,
  }));

  return NextResponse.json(
    {
      products,
      page: result.page,
      totalPages: result.totalPages,
      total: result.total,
    },
    // Same data for every visitor — let the CDN absorb infinite-scroll traffic
    { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=3600" } }
  );
}
