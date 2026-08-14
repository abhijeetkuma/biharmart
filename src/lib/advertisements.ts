import { mkdir, writeFile } from "fs/promises";
import path from "path";
import connectionPool from "../../db";

export const ADVERTISEMENT_POSITIONS = [
  { value: "homepage_top", label: "Homepage Top Banner" },
  { value: "homepage_sidebar", label: "Homepage Sidebar Banner" },
  { value: "listings_page", label: "Business Listings Page Banner" },
] as const;

export type AdvertisementPosition = (typeof ADVERTISEMENT_POSITIONS)[number]["value"];

export function isAdvertisementPosition(value: string): value is AdvertisementPosition {
  return ADVERTISEMENT_POSITIONS.some((position) => position.value === value);
}

export async function saveAdvertisementBanner(adId: number, formData: FormData) {
  const file = formData.get("banner_image");
  if (!(file instanceof File) || file.size === 0 || !file.type.startsWith("image/")) {
    return;
  }

  const uploadDir = path.join(process.cwd(), "public", "uploads", "advertisements", String(adId));
  await mkdir(uploadDir, { recursive: true });

  const extMatch = file.name.match(/\.[a-zA-Z0-9]+$/);
  const ext = extMatch ? extMatch[0].toLowerCase() : "";
  const filename = `${Date.now()}${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(uploadDir, filename), buffer);

  const publicUrl = `/uploads/advertisements/${adId}/${filename}`;
  await connectionPool.query("update advertisements set banner_image = $1 where id = $2", [publicUrl, adId]);
}

export type ActiveAdvertisement = {
  id: number;
  title: string;
  banner_image: string;
  link_url: string | null;
};

export async function getActiveAdvertisement(position: AdvertisementPosition): Promise<ActiveAdvertisement | null> {
  const result = await connectionPool.query(
    `select id, title, banner_image, link_url from advertisements
     where display_position = $1
       and status = 'A'
       and banner_image is not null
       and start_date <= current_date
       and end_date >= current_date
     order by created_at desc
     limit 1`,
    [position]
  );
  return result.rows[0] ?? null;
}
