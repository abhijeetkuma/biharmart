import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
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
import { slugify, uniqueSlug } from "@/lib/slug";
import connectionPool from "../../../../../db";

export async function POST(request: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.redirect(new URL("/admin/login", request.url), 303);
  }

  const formData = await request.formData();
  const name = String(formData.get("name") || "").trim();
  if (!name) {
    return NextResponse.redirect(new URL("/admin/listings/new?error=Listing+name+is+required", request.url), 303);
  }

  const status = String(formData.get("status") || "A") === "D" ? "D" : "A";

  const slug = await uniqueSlug(slugify(name), async (candidate) => {
    const existing = await connectionPool.query("select id from listings where slug = $1", [candidate]);
    return existing.rows.length > 0;
  });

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
    `insert into listings
      (name, slug, description, brif_description, sevices, contactperson, status, address, area, landmark, city, state, pincode, phone, email, website, meta_title, meta_description, meta_keywords)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19)
     returning id`,
    [
      name,
      slug,
      description,
      briefDescription,
      services,
      contactPerson,
      status,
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
    ]
  );
  const listingId = result.rows[0].id as number;

  await saveListingImages(listingId, formData, name);
  await saveListingHours(listingId, parseListingHours(formData));
  await saveListingBrands(listingId, parseListingBrandIds(formData));
  await saveListingCategories(listingId, parseListingCategoryIds(formData));
  await saveListingMarkets(listingId, parseListingMarketIds(formData));
  await saveListingMalls(listingId, parseListingMallIds(formData));

  return NextResponse.redirect(new URL("/admin/listings", request.url), 303);
}
