import Link from "next/link";
import { cardClass, inputClass, labelClass, primaryButtonClass, pageHeadingClass } from "@/lib/adminUi";

export default async function NewCategoryPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="max-w-md mx-auto">
      <Link href="/admin/categories" className="text-sm text-admin-accent hover:underline">
        &larr; Back to Categories List
      </Link>
      <h1 className={`${pageHeadingClass} mt-2 mb-6`}>Add New Category</h1>
      {error && (
        <p className="rounded-md bg-[#d03b3b]/10 px-3 py-2 text-sm text-[#d03b3b] mb-4">{error}</p>
      )}
      <form action="/api/admin/categories" method="POST" className={`${cardClass} p-6 flex flex-col gap-4`}>
        <label className={labelClass}>
          Category Name
          <input name="name" required className={inputClass} />
        </label>
        <label className={labelClass}>
          Status
          <select name="status" defaultValue="A" className={inputClass}>
            <option value="A">Active</option>
            <option value="D">Inactive</option>
          </select>
        </label>
        <label className={labelClass}>
          Meta Title
          <input name="meta_title" className={inputClass} />
        </label>
        <label className={labelClass}>
          Meta Description
          <textarea name="meta_description" rows={2} className={inputClass} />
        </label>
        <label className={labelClass}>
          Meta Keywords
          <input name="meta_keywords" placeholder="comma, separated" className={inputClass} />
        </label>
        <button type="submit" className={`${primaryButtonClass} self-start`}>
          Save Category
        </button>
      </form>
    </div>
  );
}
