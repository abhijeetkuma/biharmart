import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import AdminSidebar from "@/components/AdminSidebar";
import { cardClass, inputClass, labelClass, primaryButtonClass } from "@/lib/adminUi";

export default async function NewCategoryPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/admin/login");

  const { error } = await searchParams;

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950">
      <AdminSidebar />
      <main className="flex-1 p-8">
        <div className="max-w-md mx-auto">
          <Link href="/admin/categories" className="text-sm text-violet-600 hover:underline">
            &larr; Back to Categories List
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-2 mb-6">Add New Category</h1>
          {error && (
            <p className="rounded-md bg-red-50 dark:bg-red-950 px-3 py-2 text-sm text-red-600 dark:text-red-400 mb-4">
              {error}
            </p>
          )}
          <form
            action="/api/admin/categories"
            method="POST"
            className={`${cardClass} p-6 flex flex-col gap-4`}
          >
            <label className={labelClass}>
              Category Name
              <input name="name" required className={inputClass} />
            </label>
            <button type="submit" className={`${primaryButtonClass} self-start`}>
              Save Category
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}
