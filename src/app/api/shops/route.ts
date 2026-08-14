import { NextRequest, NextResponse } from "next/server";
import { fetchShops } from "@/lib/shops";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;

  const limit = Math.min(Number(searchParams.get("limit")) || 30, 60);
  const offset = Math.max(Number(searchParams.get("offset")) || 0, 0);

  const { shops, hasMore } = await fetchShops(
    {
      category: searchParams.get("category") || undefined,
      market: searchParams.get("market") || undefined,
      mall: searchParams.get("mall") || undefined,
      pincode: searchParams.get("pincode") || undefined,
      area: searchParams.get("area") || undefined,
      landmark: searchParams.get("landmark") || undefined,
    },
    limit,
    offset
  );

  return NextResponse.json({ shops, hasMore });
}
