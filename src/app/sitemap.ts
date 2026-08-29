import type { MetadataRoute } from "next";
import connectionPool from "@/lib/db";
import { absoluteUrl } from "@/lib/site";

export const revalidate = 3600;

type Row = { slug: string; updated_at?: string | Date | null };

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [listings, categories, markets, malls, brands, jobs] = await Promise.all([
    connectionPool.query("select slug, updated_at from listings where status = 'A' and slug is not null"),
    connectionPool.query("select slug from categories where status = 'A' and slug is not null"),
    connectionPool.query("select slug, updated_at from markets where status = 'A' and slug is not null"),
    connectionPool.query("select slug, updated_at from malls where status = 'A' and slug is not null"),
    connectionPool.query("select slug, updated_at from brands where status = 'A' and slug is not null"),
    connectionPool.query("select slug, updated_at from jobs where status = 'A' and slug is not null"),
  ]);

  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: absoluteUrl("/listings"), lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: absoluteUrl("/categories"), lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: absoluteUrl("/markets"), lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: absoluteUrl("/malls"), lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: absoluteUrl("/brands"), lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: absoluteUrl("/jobs"), lastModified: now, changeFrequency: "daily", priority: 0.7 },
    { url: absoluteUrl("/advertise-with-us"), changeFrequency: "yearly", priority: 0.3 },
  ];

  const build = (
    rows: Row[],
    prefix: string,
    changeFrequency: "weekly" | "monthly",
    priority: number
  ): MetadataRoute.Sitemap =>
    rows.map((row) => ({
      url: absoluteUrl(`${prefix}/${row.slug}`),
      lastModified: row.updated_at ? new Date(row.updated_at) : now,
      changeFrequency,
      priority,
    }));

  return [
    ...staticEntries,
    ...build(listings.rows as Row[], "/listings", "weekly", 0.7),
    ...build(categories.rows as Row[], "/categories", "weekly", 0.6),
    ...build(markets.rows as Row[], "/markets", "weekly", 0.6),
    ...build(malls.rows as Row[], "/malls", "weekly", 0.6),
    ...build(brands.rows as Row[], "/brands", "monthly", 0.5),
    ...build(jobs.rows as Row[], "/jobs", "weekly", 0.5),
  ];
}
