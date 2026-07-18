import { mkdir, writeFile } from "fs/promises";
import path from "path";
import connectionPool from "../../db";

export function fieldOrNull(formData: FormData, key: string) {
  const value = String(formData.get(key) || "").trim();
  return value ? value : null;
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
