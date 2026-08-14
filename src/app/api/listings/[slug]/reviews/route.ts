import { NextRequest, NextResponse } from "next/server";
import { getUserSession } from "@/lib/userAuth";
import connectionPool from "../../../../../../db";

export async function POST(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const session = await getUserSession();
  if (!session) {
    return NextResponse.json({ ok: false, error: "Please log in to write a review." }, { status: 401 });
  }

  const { slug } = await params;
  const listingResult = await connectionPool.query("select id from listings where slug = $1 and status = 'A'", [slug]);
  const listing = listingResult.rows[0];
  if (!listing) {
    return NextResponse.json({ ok: false, error: "Business listing not found" }, { status: 404 });
  }

  const formData = await request.formData();
  const rating = Number(formData.get("rating"));
  const comment = String(formData.get("comment") || "").trim();

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return NextResponse.json({ ok: false, error: "Please select a rating between 1 and 5." }, { status: 400 });
  }

  await connectionPool.query(
    `insert into reviews (listing_id, user_id, rating, comment, status)
     values ($1, $2, $3, $4, 'P')
     on conflict (listing_id, user_id)
     do update set rating = excluded.rating, comment = excluded.comment, status = 'P'`,
    [listing.id, session.userId, rating, comment || null]
  );

  return NextResponse.json({ ok: true });
}
