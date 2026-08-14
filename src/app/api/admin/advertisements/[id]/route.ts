import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { isAdvertisementPosition, saveAdvertisementBanner } from "@/lib/advertisements";
import connectionPool from "../../../../../../db";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session) {
    return NextResponse.redirect(new URL("/admin/login", request.url), 303);
  }

  const { id } = await params;
  const formData = await request.formData();

  // The list page's Approve/Reject buttons post only `status`; the edit page
  // posts the full form (always includes `title`). Route to the right update.
  if (!formData.has("title")) {
    const status = String(formData.get("status") || "");
    if (!["A", "D"].includes(status)) {
      return NextResponse.redirect(new URL("/admin/advertisements?error=Invalid+status", request.url), 303);
    }
    await connectionPool.query("update advertisements set status = $1, updated_at = now() where id = $2", [
      status,
      id,
    ]);
    return NextResponse.redirect(new URL("/admin/advertisements", request.url), 303);
  }

  const title = String(formData.get("title") || "").trim();
  const linkUrl = String(formData.get("link_url") || "").trim();
  const displayPosition = String(formData.get("display_position") || "").trim();
  const startDate = String(formData.get("start_date") || "").trim();
  const endDate = String(formData.get("end_date") || "").trim();
  const status = ["A", "P", "D"].includes(String(formData.get("status"))) ? String(formData.get("status")) : "A";

  if (!title || !displayPosition || !startDate || !endDate) {
    return NextResponse.redirect(
      new URL(`/admin/advertisements/${id}/edit?error=All+required+fields+must+be+filled`, request.url),
      303
    );
  }
  if (!isAdvertisementPosition(displayPosition)) {
    return NextResponse.redirect(
      new URL(`/admin/advertisements/${id}/edit?error=Invalid+display+position`, request.url),
      303
    );
  }
  if (endDate < startDate) {
    return NextResponse.redirect(
      new URL(`/admin/advertisements/${id}/edit?error=End+date+must+be+on+or+after+the+start+date`, request.url),
      303
    );
  }

  const existing = await connectionPool.query("select id from advertisements where id = $1", [id]);
  if (existing.rows.length === 0) {
    return NextResponse.redirect(new URL("/admin/advertisements?error=Advertisement+not+found", request.url), 303);
  }

  await connectionPool.query(
    `update advertisements set
      title = $1, link_url = $2, display_position = $3, start_date = $4, end_date = $5, status = $6, updated_at = now()
     where id = $7`,
    [title, linkUrl || null, displayPosition, startDate, endDate, status, id]
  );

  await saveAdvertisementBanner(Number(id), formData);

  return NextResponse.redirect(new URL("/admin/advertisements", request.url), 303);
}
