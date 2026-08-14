import { NextRequest, NextResponse } from "next/server";
import { fetchListings } from "@/lib/listings";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;

  const limit = Math.min(Number(searchParams.get("limit")) || 30, 60);
  const offset = Math.max(Number(searchParams.get("offset")) || 0, 0);

  const { listings, hasMore } = await fetchListings(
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

  return NextResponse.json({ listings, hasMore });
}
