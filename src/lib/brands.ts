import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import connectionPool from "../../db";

export async function saveBrandImage(brandId: number, formData: FormData, existingUrl?: string | null) {
  const file = formData.get("image");
  if (!(file instanceof File) || file.size === 0 || !file.type.startsWith("image/")) {
    return;
  }

  const uploadDir = path.join(process.cwd(), "public", "uploads", "brands", String(brandId));
  await mkdir(uploadDir, { recursive: true });

  const extMatch = file.name.match(/\.[a-zA-Z0-9]+$/);
  const ext = extMatch ? extMatch[0].toLowerCase() : "";
  const filename = `${Date.now()}${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(uploadDir, filename), buffer);

  const publicUrl = `/uploads/brands/${brandId}/${filename}`;
  await connectionPool.query("update brands set image = $1 where id = $2", [publicUrl, brandId]);

  if (existingUrl) {
    try {
      await unlink(path.join(process.cwd(), "public", existingUrl));
    } catch {
      // old file already missing on disk; nothing further to clean up
    }
  }
}
