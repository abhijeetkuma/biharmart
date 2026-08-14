import { unlink } from "fs/promises";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import connectionPool from "../../../../../../db";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) {
    return NextResponse.redirect(new URL("/admin/login", request.url), 303);
  }

  const { id } = await params;

  const imageResult = await connectionPool.query(
    "select listing_id, image_url, is_primary from listing_images where id = $1",
    [id]
  );
  const image = imageResult.rows[0];
  if (!image) {
    return NextResponse.redirect(new URL("/admin/listings", request.url), 303);
  }

  await connectionPool.query("delete from listing_images where id = $1", [id]);

  if (image.is_primary) {
    await connectionPool.query(
      `update listing_images set is_primary = true
       where id = (select id from listing_images where listing_id = $1 order by id asc limit 1)`,
      [image.listing_id]
    );
  }

  try {
    await unlink(path.join(process.cwd(), "public", image.image_url));
  } catch {
    // file already missing on disk; nothing further to clean up
  }

  return NextResponse.redirect(new URL(`/admin/listings/${image.listing_id}/edit`, request.url), 303);
}
