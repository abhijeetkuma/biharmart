import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import AdminSidebar from "@/components/AdminSidebar";
import MarketForm from "@/components/MarketForm";
import connectionPool from "../../../../../../db";

export default async function EditMarketPage({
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

  const result = await connectionPool.query("select * from markets where id = $1", [id]);
  const market = result.rows[0];
  if (!market) notFound();

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950">
      <AdminSidebar />
      <main className="flex-1 p-8">
        <div className="max-w-2xl mx-auto">
          <Link href="/admin/markets" className="text-sm text-violet-600 hover:underline">
            &larr; Back to Markets List
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-2 mb-6">Edit Market</h1>
          {error && (
            <p className="rounded-md bg-red-50 dark:bg-red-950 px-3 py-2 text-sm text-red-600 dark:text-red-400 mb-4">
              {error}
            </p>
          )}
          {market.banner_image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={market.banner_image}
              alt={market.name}
              className="h-40 w-full max-w-md object-cover rounded-lg border border-gray-200 dark:border-gray-700 mb-6"
            />
          )}
          <MarketForm
            action={`/api/admin/markets/${market.id}`}
            submitLabel="Update Market"
            values={{
              name: market.name,
              about_us: market.about_us,
              status: market.status,
              address: market.address,
              city: market.city,
              state: market.state,
              pincode: market.pincode,
              mobile_number: market.mobile_number,
              meta_title: market.meta_title,
              meta_description: market.meta_description,
              meta_keywords: market.meta_keywords,
            }}
          />
        </div>
      </main>
    </div>
  );
}
