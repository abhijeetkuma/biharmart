import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import AdminSidebar from "@/components/AdminSidebar";
import { cardClass, primaryButtonClass } from "@/lib/adminUi";
import connectionPool from "../../../../db";

type Category = {
  id: number;
  name: string;
};

export default async function CategoriesListPage() {
  const session = await getSession();
  if (!session) redirect("/admin/login");

  const result = await connectionPool.query("select id, name from categories order by name");
  const categories: Category[] = result.rows;

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950">
      <AdminSidebar />
      <main className="flex-1 p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Categories List</h1>
            <p className="text-sm text-slate-500">
              {categories.length} categor{categories.length === 1 ? "y" : "ies"} total
            </p>
          </div>
          <Link href="/admin/categories/new" className={primaryButtonClass}>
            + Add New Category
          </Link>
        </div>

        {categories.length === 0 ? (
          <div className={`${cardClass} p-10 text-center text-slate-500`}>No categories added yet.</div>
        ) : (
          <div className={`${cardClass} overflow-hidden`}>
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => (
                  <tr
                    key={category.id}
                    className="border-t border-gray-100 dark:border-gray-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-4 text-slate-500">{category.id}</td>
                    <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">{category.name}</td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        href={`/admin/categories/${category.id}/edit`}
                        className="font-medium text-violet-600 hover:text-violet-500 hover:underline"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
