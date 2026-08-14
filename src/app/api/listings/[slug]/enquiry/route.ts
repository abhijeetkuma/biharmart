import { NextRequest, NextResponse } from "next/server";
import connectionPool from "../../../../../../db";

export async function POST(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const listingResult = await connectionPool.query(
    "select id from listings where slug = $1 and status = 'A'",
    [slug]
  );
  const listing = listingResult.rows[0];
  if (!listing) {
    return NextResponse.json({ ok: false, error: "Business listing not found" }, { status: 404 });
  }

  const formData = await request.formData();
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const mobile = String(formData.get("mobile") || "").trim();
  const city = String(formData.get("city") || "").trim();
  const comment = String(formData.get("comment") || "").trim();

  if (!name || !email || !mobile) {
    return NextResponse.json({ ok: false, error: "Name, email and mobile number are required" }, { status: 400 });
  }

  await connectionPool.query(
    `insert into enquiries (listing_id, name, email, mobile, city, comment)
     values ($1, $2, $3, $4, $5, $6)`,
    [listing.id, name, email, mobile, city || null, comment || null]
  );

  return NextResponse.json({ ok: true });
}
