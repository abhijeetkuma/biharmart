import { NextRequest, NextResponse } from "next/server";
import { isAdvertisementPosition, saveAdvertisementBanner } from "@/lib/advertisements";
import connectionPool from "../../../../db";

export async function POST(request: NextRequest) {
  const formData = await request.formData();

  const title = String(formData.get("title") || "").trim();
  const linkUrl = String(formData.get("link_url") || "").trim();
  const displayPosition = String(formData.get("display_position") || "").trim();
  const startDate = String(formData.get("start_date") || "").trim();
  const endDate = String(formData.get("end_date") || "").trim();
  const contactName = String(formData.get("contact_name") || "").trim();
  const contactEmail = String(formData.get("contact_email") || "").trim();
  const contactPhone = String(formData.get("contact_phone") || "").trim();
  const banner = formData.get("banner_image");

  if (!title || !displayPosition || !startDate || !endDate || !contactName || !contactEmail) {
    return NextResponse.redirect(
      new URL("/advertise-with-us?error=All+required+fields+must+be+filled", request.url),
      303
    );
  }
  if (!isAdvertisementPosition(displayPosition)) {
    return NextResponse.redirect(new URL("/advertise-with-us?error=Invalid+display+position", request.url), 303);
  }
  if (linkUrl && !/^https?:\/\//i.test(linkUrl)) {
    return NextResponse.redirect(
      new URL("/advertise-with-us?error=Link+URL+must+start+with+http%3A%2F%2F+or+https%3A%2F%2F", request.url),
      303
    );
  }
  if (endDate < startDate) {
    return NextResponse.redirect(
      new URL("/advertise-with-us?error=End+date+must+be+on+or+after+the+start+date", request.url),
      303
    );
  }
  if (!(banner instanceof File) || banner.size === 0 || !banner.type.startsWith("image/")) {
    return NextResponse.redirect(new URL("/advertise-with-us?error=A+banner+image+is+required", request.url), 303);
  }

  const result = await connectionPool.query(
    `insert into advertisements
      (title, link_url, display_position, start_date, end_date, contact_name, contact_email, contact_phone)
     values ($1, $2, $3, $4, $5, $6, $7, $8)
     returning id`,
    [title, linkUrl || null, displayPosition, startDate, endDate, contactName, contactEmail, contactPhone || null]
  );
  const adId = result.rows[0].id as number;

  await saveAdvertisementBanner(adId, formData);

  return NextResponse.redirect(new URL("/advertise-with-us?success=1", request.url), 303);
}
