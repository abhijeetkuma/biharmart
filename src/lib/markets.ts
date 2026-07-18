import { mkdir, unlink, writeFile } from "fs/promises";
import path from "path";
import connectionPool from "../../db";

export async function saveBannerImage(marketId: number, formData: FormData, existingUrl?: string | null) {
  const file = formData.get("banner_image");
  if (!(file instanceof File) || file.size === 0 || !file.type.startsWith("image/")) {
    return;
  }

  const uploadDir = path.join(process.cwd(), "public", "uploads", "markets", String(marketId));
  await mkdir(uploadDir, { recursive: true });

  const extMatch = file.name.match(/\.[a-zA-Z0-9]+$/);
  const ext = extMatch ? extMatch[0].toLowerCase() : "";
  const filename = `${Date.now()}${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(uploadDir, filename), buffer);

  const publicUrl = `/uploads/markets/${marketId}/${filename}`;
  await connectionPool.query("update markets set banner_image = $1 where id = $2", [publicUrl, marketId]);

  if (existingUrl) {
    try {
      await unlink(path.join(process.cwd(), "public", existingUrl));
    } catch {
      // old file already missing on disk; nothing further to clean up
    }
  }
}
