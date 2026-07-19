import { mkdir, writeFile } from "fs/promises";
import path from "path";
import connectionPool from "../../db";

export function fieldOrNull(formData: FormData, key: string) {
  const value = String(formData.get(key) || "").trim();
  return value ? value : null;
}

function truncate(text: string, max: number) {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).trimEnd()}…`;
}

export function buildShopMeta({
  name,
  description,
  address,
  pincode,
  phone,
}: {
  name: string;
  description?: string | null;
  address?: string | null;
  pincode?: string | null;
  phone?: string | null;
}) {
  const location = [address, pincode].filter(Boolean).join(" - ");
  const metaTitle = truncate(location ? `${name} - ${location}` : name, 60);

  const summary = description?.trim() || `${name} shop details`;
  const contact = [address, pincode, phone].filter(Boolean).join(", ");
  const metaDescription = truncate(contact ? `${summary} Located at ${contact}.` : summary, 160);

  const metaKeywords = truncate(
    [name, description, address, pincode, phone]
      .filter((value): value is string => Boolean(value && value.trim()))
      .join(", "),
    255
  );

  return { metaTitle, metaDescription, metaKeywords };
}

export async function saveShopImages(shopId: number, formData: FormData, shopName: string) {
  const images = formData
    .getAll("images")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0 && entry.type.startsWith("image/"));

  if (images.length === 0) return;

  const existingCount = await connectionPool.query(
    "select count(*)::int as count from shop_images where shop_id = $1",
    [shopId]
  );
  const isFirstUpload = existingCount.rows[0].count === 0;

  const uploadDir = path.join(process.cwd(), "public", "uploads", "shops", String(shopId));
  await mkdir(uploadDir, { recursive: true });

  for (let i = 0; i < images.length; i++) {
    const file = images[i];
    const extMatch = file.name.match(/\.[a-zA-Z0-9]+$/);
    const ext = extMatch ? extMatch[0].toLowerCase() : "";
    const filename = `${Date.now()}-${i}${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(uploadDir, filename), buffer);

    const publicUrl = `/uploads/shops/${shopId}/${filename}`;
    await connectionPool.query(
      "insert into shop_images (shop_id, image_url, alt_text, is_primary) values ($1, $2, $3, $4)",
      [shopId, publicUrl, shopName, isFirstUpload && i === 0]
    );
  }
}
