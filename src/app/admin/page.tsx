import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import AdminSidebar from "@/components/AdminSidebar";
import { cardClass } from "@/lib/adminUi";
import connectionPool from "../../../db";

export default async function AdminDashboard() {
  const session = await getSession();
  if (!session) redirect("/admin/login");

  const [shopsResult, categoriesResult, marketsResult] = await Promise.all([
    connectionPool.query("select count(*)::int as count from shops"),
    connectionPool.query("select count(*)::int as count from categories"),
    connectionPool.query("select count(*)::int as count from markets"),
  ]);

  const totalShops = shopsResult.rows[0].count;
  const totalCategories = categoriesResult.rows[0].count;
  const totalMarkets = marketsResult.rows[0].count;

  const stats = [
    { label: "Total Business Listings", value: totalShops },
    { label: "Total Categories", value: totalCategories },
    { label: "Total Markets", value: totalMarkets },
  ];

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950">
      <AdminSidebar />
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">Dashboard</h1>

        <div className="grid gap-4 sm:grid-cols-3 max-w-3xl">
          {stats.map((stat) => (
            <div key={stat.label} className={`${cardClass} p-6`}>
              <p className="text-sm font-medium text-slate-500">{stat.label}</p>
              <p className="mt-2 text-4xl font-bold text-violet-600">{stat.value}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
