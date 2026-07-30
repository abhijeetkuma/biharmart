import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import AdminSidebar from "@/components/AdminSidebar";
import { cardClass, primaryButtonClass } from "@/lib/adminUi";
import { CITY_JOIN_SQL, CITY_SELECT_SQL } from "@/lib/shops";
import connectionPool from "../../../../db";

type Shop = {
  id: number;
  name: string;
  city: string | null;
  phone: string | null;
  status: string;
  views_count: number;
  category_names: string | null;
  primary_image: string | null;
  owner_name: string | null;
  owner_email: string | null;
};

export default async function ShopsListPage() {
  const session = await getSession();
  if (!session) redirect("/admin/login");

  const result = await connectionPool.query(`
    select s.id, s.name, ${CITY_SELECT_SQL}, s.phone, s.status, s.views_count,
      (select string_agg(c.name, ', ' order by c.name)
       from shop_categories sc join categories c on c.id = sc.category_id
       where sc.shop_id = s.id) as category_names,
      (select image_url from shop_images si where si.shop_id = s.id order by is_primary desc, id asc limit 1) as primary_image,
      u.name as owner_name, u.email as owner_email
    from shops s
    ${CITY_JOIN_SQL}
    left join users u on u.id = s.user_id
    order by s.created_at desc
  `);
  const shops: Shop[] = result.rows;

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950">
      <AdminSidebar />
      <main className="flex-1 p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Business Listings</h1>
            <p className="text-sm text-slate-500">
              {shops.length} business listing{shops.length === 1 ? "" : "s"} total
            </p>
          </div>
          <Link href="/admin/shops/new" className={primaryButtonClass}>
            + Add New Business Listing
          </Link>
        </div>

        {shops.length === 0 ? (
          <div className={`${cardClass} p-10 text-center text-slate-500`}>No business listings added yet.</div>
        ) : (
          <div className={`${cardClass} overflow-hidden`}>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/60 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th className="py-3 px-4">Image</th>
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">City</th>
                    <th className="py-3 px-4">Phone</th>
                    <th className="py-3 px-4">Owner</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Views</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {shops.map((shop) => (
                    <tr
                      key={shop.id}
                      className="border-t border-gray-100 dark:border-gray-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3 px-4">
                        {shop.primary_image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={shop.primary_image}
                            alt={shop.name}
                            className="h-11 w-11 object-cover rounded-lg border border-gray-200 dark:border-gray-700"
                          />
                        ) : (
                          <div className="h-11 w-11 rounded-lg bg-gray-100 dark:bg-gray-800" />
                        )}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">{shop.name}</td>
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center rounded-full bg-violet-50 dark:bg-violet-950 px-2.5 py-0.5 text-xs font-medium text-violet-700 dark:text-violet-300">
                          {shop.category_names ?? "Uncategorized"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{shop.city ?? "-"}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{shop.phone ?? "-"}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                        {shop.owner_name ? (
                          <span title={shop.owner_email ?? undefined}>{shop.owner_name}</span>
                        ) : (
                          "Admin"
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            shop.status === "A"
                              ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400"
                              : shop.status === "P"
                              ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400"
                              : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                          }`}
                        >
                          {shop.status === "A" ? "Active" : shop.status === "P" ? "Pending Approval" : "Inactive"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{shop.views_count}</td>
                      <td className="py-3 px-4 text-right">
                        <Link
                          href={`/admin/shops/${shop.id}/edit`}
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
          </div>
        )}
      </main>
    </div>
  );
}
