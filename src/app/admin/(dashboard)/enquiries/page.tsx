import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import AdminSidebar from "@/components/AdminSidebar";
import { cardClass } from "@/lib/adminUi";
import connectionPool from "../../../../db";

type Enquiry = {
  id: number;
  name: string;
  email: string;
  mobile: string;
  city: string | null;
  comment: string | null;
  status: string;
  created_at: string;
  shop_name: string;
};

export default async function AdminEnquiriesPage() {
  const session = await getSession();
  if (!session) redirect("/admin/login");

  const result = await connectionPool.query(`
    select e.id, e.name, e.email, e.mobile, e.city, e.comment, e.status, e.created_at, s.name as shop_name
    from enquiries e
    join shops s on s.id = e.shop_id
    order by e.created_at desc
  `);
  const enquiries: Enquiry[] = result.rows;

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950">
      <AdminSidebar />
      <main className="flex-1 p-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Enquiries</h1>
          <p className="text-sm text-slate-500">
            {enquiries.length} enquir{enquiries.length === 1 ? "y" : "ies"} total
          </p>
        </div>

        {enquiries.length === 0 ? (
          <div className={`${cardClass} p-10 text-center text-slate-500`}>No enquiries submitted yet.</div>
        ) : (
          <div className={`${cardClass} overflow-hidden`}>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-800/60 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th className="py-3 px-4">Business Listing</th>
                    <th className="py-3 px-4">Name</th>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Mobile</th>
                    <th className="py-3 px-4">City</th>
                    <th className="py-3 px-4">Comment</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {enquiries.map((enquiry) => (
                    <tr
                      key={enquiry.id}
                      className="border-t border-gray-100 dark:border-gray-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors align-top"
                    >
                      <td className="py-3 px-4 font-medium text-slate-900 dark:text-white">{enquiry.shop_name}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{enquiry.name}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{enquiry.email}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{enquiry.mobile}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">{enquiry.city ?? "-"}</td>
                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300 max-w-xs">
                        {enquiry.comment ?? "-"}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            enquiry.status === "A"
                              ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400"
                              : enquiry.status === "P"
                              ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400"
                              : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400"
                          }`}
                        >
                          {enquiry.status === "A" ? "Approved" : enquiry.status === "P" ? "Pending" : "Rejected"}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex justify-end gap-3">
                          {enquiry.status !== "A" && (
                            <form action={`/api/admin/enquiries/${enquiry.id}`} method="POST">
                              <input type="hidden" name="status" value="A" />
                              <button type="submit" className="font-medium text-green-600 hover:text-green-500 hover:underline">
                                Approve
                              </button>
                            </form>
                          )}
                          {enquiry.status !== "D" && (
                            <form action={`/api/admin/enquiries/${enquiry.id}`} method="POST">
                              <input type="hidden" name="status" value="D" />
                              <button type="submit" className="font-medium text-red-600 hover:text-red-500 hover:underline">
                                Reject
                              </button>
                            </form>
                          )}
                        </div>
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
