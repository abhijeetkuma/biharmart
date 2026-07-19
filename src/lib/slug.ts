export function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function uniqueSlug(base: string, isTaken: (slug: string) => Promise<boolean>) {
  const root = base || "item";
  let slug = root;
  let suffix = 1;
  while (await isTaken(slug)) {
    suffix += 1;
    slug = `${root}-${suffix}`;
  }
  return slug;
}
