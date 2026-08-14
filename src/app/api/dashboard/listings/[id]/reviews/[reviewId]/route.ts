import { NextRequest, NextResponse } from "next/server";
import { getUserSession } from "@/lib/userAuth";
import connectionPool from "../../../../../../../../db";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; reviewId: string }> }
) {
  const session = await getUserSession();
  if (!session) {
    return NextResponse.redirect(new URL("/login", request.url), 303);
  }

  const { id, reviewId } = await params;
  const formData = await request.formData();
  const status = String(formData.get("status") || "");
  if (!["A", "D"].includes(status)) {
    return NextResponse.redirect(new URL(`/dashboard/listings/${id}/reviews?error=Invalid+status`, request.url), 303);
  }

  const listingResult = await connectionPool.query("select user_id from listings where id = $1", [id]);
  const listing = listingResult.rows[0];
  if (!listing || listing.user_id !== session.userId) {
    return NextResponse.redirect(new URL("/dashboard", request.url), 303);
  }

  await connectionPool.query("update reviews set status = $1 where id = $2 and listing_id = $3", [
    status,
    reviewId,
    id,
  ]);

  return NextResponse.redirect(new URL(`/dashboard/listings/${id}/reviews`, request.url), 303);
}
