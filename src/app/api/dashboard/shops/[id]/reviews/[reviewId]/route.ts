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
    return NextResponse.redirect(new URL(`/dashboard/shops/${id}/reviews?error=Invalid+status`, request.url), 303);
  }

  const shopResult = await connectionPool.query("select user_id from shops where id = $1", [id]);
  const shop = shopResult.rows[0];
  if (!shop || shop.user_id !== session.userId) {
    return NextResponse.redirect(new URL("/dashboard", request.url), 303);
  }

  await connectionPool.query("update reviews set status = $1 where id = $2 and shop_id = $3", [
    status,
    reviewId,
    id,
  ]);

  return NextResponse.redirect(new URL(`/dashboard/shops/${id}/reviews`, request.url), 303);
}
