import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import AdminSidebar from "@/components/AdminSidebar";
import { cardClass, primaryButtonClass } from "@/lib/adminUi";
import connectionPool from "../../../../db";

type Market = {
  id: number;
  name: string;
  city: string | null;
  state: string | null;
  mobile_number: string | null;
  status: string;
};

export default async function MarketsListPage() {
  const session = await getSession();
  if (!session) redirect("/admin/login");

  const result = await connectionPool.query(
    "select id, name, city, state, mobile_number, status from markets order by created_at desc"
  );
  const markets: Market[] = result.rows;

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950">
      <AdminSidebar />
      <main className="flex-1 p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Markets List</h1>
            <p className="text-sm text-slate-500">
              {markets.length} market{markets.length === 1 ? "" : "s"} total
            </p>
          </div>
          <Link href="/admin/markets/new" className={primaryButtonClass}>
            + Add New Market
          </Link>
        </div>

        {markets.length === 0 ? (
          <div className={`${cardClass} p-10 text-center text-slate-500`}>No markets added yet.</div>
        ) : (
          <div className={`${cardClass} overflow-hidden`}>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/60 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">City</th>
                    <th className="py-3 px-4">State</th>
                    <th className="py-3 px-4">Mobile Number</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {markets.map((market) => (
                    <tr
                      key={market.id}
                      className="border-t border-gray-100 dark:border-gray-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">{market.name}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{market.city ?? "-"}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{market.state ?? "-"}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{market.mobile_number ?? "-"}</td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            market.status === "A"
                              ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400"
                              : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                          }`}
                        >
                          {market.status === "A" ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Link
                          href={`/admin/markets/${market.id}/edit`}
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
