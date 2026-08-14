import { NextRequest, NextResponse } from "next/server";
import connectionPool from "../../../../../../db";

export async function POST(request: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  await connectionPool.query("update listings set views_count = views_count + 1 where slug = $1", [slug]);
  return NextResponse.json({ ok: true });
}
