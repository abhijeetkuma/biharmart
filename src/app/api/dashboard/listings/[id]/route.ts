import { NextRequest, NextResponse } from "next/server";
import { getUserSession } from "@/lib/userAuth";
import {
  buildListingMeta,
  fieldOrNull,
  parseListingBrandIds,
  parseListingCategoryIds,
  parseListingHours,
  parseListingMallIds,
  parseListingMarketIds,
  saveListingBrands,
  saveListingCategories,
  saveListingHours,
  saveListingImages,
  saveListingMalls,
  saveListingMarkets,
  sanitizeDescriptionHtml,
  stripHtml,
} from "@/lib/listings";
import connectionPool from "../../../../../../db";

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await getUserSession();
  if (!session) {
    return NextResponse.redirect(new URL("/login", request.url), 303);
  }

  const { id } = await params;
  const formData = await request.formData();
  const name = String(formData.get("name") || "").trim();
  if (!name) {
    return NextResponse.redirect(
      new URL(`/dashboard/listings/${id}/edit?error=Listing+name+is+required`, request.url),
      303
    );
  }

  const description = sanitizeDescriptionHtml(fieldOrNull(formData, "description"));
  const briefDescription = fieldOrNull(formData, "brief_description");
  const services = fieldOrNull(formData, "services");
  const contactPerson = fieldOrNull(formData, "contact_person");
  const address = fieldOrNull(formData, "address");
  const pincode = fieldOrNull(formData, "pincode");
  const phone = fieldOrNull(formData, "phone");
  const autoMeta = buildListingMeta({
    name,
    description: briefDescription ?? stripHtml(description),
    address,
    pincode,
    phone,
  });

  const result = await connectionPool.query(
    `update listings set
      name = $1, description = $2, brif_description = $3, sevices = $4, contactperson = $5,
      address = $6, area = $7, landmark = $8, city = $9, state = $10,
      pincode = $11, phone = $12, email = $13, website = $14, meta_title = $15, meta_description = $16, meta_keywords = $17,
      updated_at = now()
     where id = $18 and user_id = $19
     returning id`,
    [
      name,
      description,
      briefDescription,
      services,
      contactPerson,
      address,
      fieldOrNull(formData, "area"),
      fieldOrNull(formData, "landmark"),
      fieldOrNull(formData, "city"),
      fieldOrNull(formData, "state"),
      pincode,
      phone,
      fieldOrNull(formData, "email"),
      fieldOrNull(formData, "website"),
      fieldOrNull(formData, "meta_title") ?? autoMeta.metaTitle,
      fieldOrNull(formData, "meta_description") ?? autoMeta.metaDescription,
      fieldOrNull(formData, "meta_keywords") ?? autoMeta.metaKeywords,
      id,
      session.userId,
    ]
  );

  if (result.rows.length === 0) {
    return NextResponse.redirect(new URL("/dashboard?error=Listing+not+found", request.url), 303);
  }

  await saveListingImages(Number(id), formData, name);
  await saveListingHours(Number(id), parseListingHours(formData));
  await saveListingBrands(Number(id), parseListingBrandIds(formData));
  await saveListingCategories(Number(id), parseListingCategoryIds(formData));
  await saveListingMarkets(Number(id), parseListingMarketIds(formData));
  await saveListingMalls(Number(id), parseListingMallIds(formData));

  return NextResponse.redirect(new URL("/dashboard", request.url), 303);
}
