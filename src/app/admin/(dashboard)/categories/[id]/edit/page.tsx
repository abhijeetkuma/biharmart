import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import AdminSidebar from "@/components/AdminSidebar";
import { cardClass, inputClass, labelClass, primaryButtonClass } from "@/lib/adminUi";
import connectionPool from "../../../../../../db";

export default async function EditCategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/admin/login");

  const { id } = await params;
  const { error } = await searchParams;

  const result = await connectionPool.query(
    "select id, name, status, meta_title, meta_description, meta_keywords from categories where id = $1",
    [id]
  );
  const category = result.rows[0];
  if (!category) notFound();

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950">
      <AdminSidebar />
      <main className="flex-1 p-8">
        <div className="max-w-md mx-auto">
          <Link href="/admin/categories" className="text-sm text-violet-600 hover:underline">
            &larr; Back to Categories List
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-2 mb-6">Edit Category</h1>
          {error && (
            <p className="rounded-md bg-red-50 dark:bg-red-950 px-3 py-2 text-sm text-red-600 dark:text-red-400 mb-4">
              {error}
            </p>
          )}
          <form
            action={`/api/admin/categories/${category.id}`}
            method="POST"
            className={`${cardClass} p-6 flex flex-col gap-4`}
          >
            <label className={labelClass}>
              Category Name
              <input name="name" required defaultValue={category.name} className={inputClass} />
            </label>
            <label className={labelClass}>
              Status
              <select name="status" defaultValue={category.status ?? "A"} className={inputClass}>
                <option value="A">Active</option>
                <option value="D">Inactive</option>
              </select>
            </label>
            <label className={labelClass}>
              Meta Title
              <input name="meta_title" defaultValue={category.meta_title} className={inputClass} />
            </label>
            <label className={labelClass}>
              Meta Description
              <textarea
                name="meta_description"
                rows={2}
                defaultValue={category.meta_description}
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              Meta Keywords
              <input
                name="meta_keywords"
                placeholder="comma, separated"
                defaultValue={category.meta_keywords}
                className={inputClass}
              />
            </label>
            <button type="submit" className={`${primaryButtonClass} self-start`}>
              Update Category
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
